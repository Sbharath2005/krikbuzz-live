import { Router } from "express";
import { pool } from "../db.js";
const router = Router();
// GET /api/matches
// Retrieve all matches
router.get("/", async (_req, res) => {
    try {
        const result = await pool.query(`
      SELECT
        m.id,
        m.name,
        m.team_a,
        m.team_b,
        m.status,
        m.created_at,
        COALESCE(i.total_runs, 0) AS total_runs,
        COALESCE(i.wickets, 0) AS wickets,
        COALESCE(i.legal_balls, 0) AS legal_balls,
        i.batting_team,
        i.innings_number
      FROM public.matches m
      LEFT JOIN public.innings i
        ON m.id = i.match_id
        AND i.innings_number = 1
      ORDER BY m.created_at DESC
    `);
        res.status(200).json({
            matches: result.rows
        });
    }
    catch (error) {
        console.error("Matches API error:", error);
        res.status(500).json({
            message: "Failed to retrieve matches"
        });
    }
});
// GET /api/matches/:id/balls?since=0
// Retrieve ball-by-ball records
router.get("/:id/balls", async (req, res) => {
    try {
        const { id } = req.params;
        const since = Number(req.query.since ?? 0);
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
            res.status(400).json({
                message: "Invalid match ID"
            });
            return;
        }
        if (!Number.isSafeInteger(since) || since < 0) {
            res.status(400).json({
                message: "Invalid sequence number"
            });
            return;
        }
        const result = await pool.query(`SELECT *
       FROM public.balls
       WHERE match_id = $1 AND seq > $2
       ORDER BY seq ASC`, [id, since]);
        res.status(200).json({
            balls: result.rows
        });
    }
    catch (error) {
        console.error("Balls API error:", error);
        res.status(500).json({
            message: "Failed to retrieve ball records"
        });
    }
});
export default router;
