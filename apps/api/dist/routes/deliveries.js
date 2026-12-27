import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { authenticateToken, requireRole } from "../middleware/auth.middleware.js";
import { calculateDelivery } from "../utils/scoring.js";
const router = Router();
const deliverySchema = z.object({
    inningsNumber: z.number().int().min(1).max(2),
    batterRuns: z.number().int().min(0).max(6),
    extraType: z.enum(["wide", "no_ball", "bye", "leg_bye"]).nullable().default(null),
    extraRuns: z.number().int().min(0).max(7).default(0),
    wicket: z.boolean().default(false)
}).superRefine((data, ctx) => {
    if (["wide", "bye", "leg_bye"].includes(data.extraType ?? "") &&
        data.batterRuns > 0) {
        ctx.addIssue({
            code: "custom",
            message: "Batter runs must be zero for wides, byes and leg-byes.",
            path: ["batterRuns"]
        });
    }
    if (["wide", "no_ball", "bye", "leg_bye"].includes(data.extraType ?? "") &&
        data.extraRuns < 1) {
        ctx.addIssue({
            code: "custom",
            message: "The selected extra type requires at least one extra run.",
            path: ["extraRuns"]
        });
    }
    if (!data.extraType && data.extraRuns > 0) {
        ctx.addIssue({
            code: "custom",
            message: "Select an extra type when extra runs are recorded.",
            path: ["extraType"]
        });
    }
});
// POST /api/matches/:id/deliveries
router.post("/:id/deliveries", authenticateToken, requireRole("admin"), async (req, res) => {
    const matchId = String(req.params.id);
    const validation = deliverySchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            message: "Invalid delivery data",
            errors: validation.error.flatten()
        });
    }
    const input = validation.data;
    let client;
    try {
        client = await pool.connect();
        let transactionStarted = false;
        try {
            await client.query("BEGIN");
            transactionStarted = true;
            // Lock the match to serialize delivery sequence numbers.
            const matchResult = await client.query(`SELECT id, status
           FROM public.matches
           WHERE id = $1
           FOR UPDATE`, [matchId]);
            if (matchResult.rowCount === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(404).json({
                    message: "Match not found"
                });
            }
            if (matchResult.rows[0].status !== "live") {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(409).json({
                    message: "Deliveries can only be added to live matches"
                });
            }
            // Lock the selected innings.
            const inningsResult = await client.query(`SELECT id, total_runs, wickets, legal_balls
           FROM public.innings
           WHERE match_id = $1
           AND innings_number = $2
           FOR UPDATE`, [matchId, input.inningsNumber]);
            if (inningsResult.rowCount === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(404).json({
                    message: "Innings not found"
                });
            }
            const innings = inningsResult.rows[0];
            const currentRuns = Number(innings.total_runs);
            const currentWickets = Number(innings.wickets);
            const currentLegalBalls = Number(innings.legal_balls);
            if (currentWickets >= 10) {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(409).json({
                    message: "All wickets have fallen"
                });
            }
            // Calculate delivery result.
            const result = calculateDelivery(input);
            if (result.wicket && currentWickets >= 10) {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(409).json({
                    message: "No more wickets can be recorded"
                });
            }
            const newRuns = currentRuns + result.totalRuns;
            const newWickets = currentWickets + (result.wicket ? 1 : 0);
            const newLegalBalls = currentLegalBalls + (result.legalBall ? 1 : 0);
            // Generate the next match-wide sequence number.
            const sequenceResult = await client.query(`SELECT COALESCE(MAX(seq), 0) + 1 AS next_seq
           FROM public.balls
           WHERE match_id = $1`, [matchId]);
            const seq = Number(sequenceResult.rows[0].next_seq);
            const overNumber = Math.floor(currentLegalBalls / 6) + 1;
            const ballNumber = (currentLegalBalls % 6) + 1;
            // Insert delivery.
            const ballResult = await client.query(`INSERT INTO public.balls (
             match_id,
             innings_number,
             seq,
             over_number,
             ball_number,
             batter_runs,
             extra_runs,
             total_runs,
             wicket,
             extra_type
           )
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
           RETURNING *`, [
                matchId,
                input.inningsNumber,
                seq,
                overNumber,
                ballNumber,
                result.batterRuns,
                result.extraRuns,
                result.totalRuns,
                result.wicket,
                input.extraType
            ]);
            // Update innings score.
            await client.query(`UPDATE public.innings
           SET total_runs = $1,
               wickets = $2,
               legal_balls = $3
           WHERE match_id = $4
           AND innings_number = $5`, [
                newRuns,
                newWickets,
                newLegalBalls,
                matchId,
                input.inningsNumber
            ]);
            await client.query("COMMIT");
            transactionStarted = false;
            return res.status(201).json({
                message: "Delivery recorded successfully",
                ball: ballResult.rows[0],
                score: {
                    runs: newRuns,
                    wickets: newWickets,
                    overs: `${Math.floor(newLegalBalls / 6)}.${newLegalBalls % 6}`,
                    runRate: newLegalBalls === 0
                        ? 0
                        : Number((newRuns / (newLegalBalls / 6)).toFixed(2))
                }
            });
        }
        catch (error) {
            if (transactionStarted) {
                await client.query("ROLLBACK");
                transactionStarted = false;
            }
            throw error;
        }
    }
    catch (error) {
        console.error("Delivery API error:", error);
        return res.status(500).json({
            message: "Unable to record delivery"
        });
    }
    finally {
        client?.release();
    }
});
export default router;
