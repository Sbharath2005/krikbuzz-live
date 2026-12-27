import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db.js";
const router = Router();
const signupSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    password: z.string().min(8).max(72)
});
const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72)
});
function createToken(user) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is missing");
    }
    return jwt.sign({
        sub: user.id,
        role: user.role
    }, secret, { expiresIn: "1h" });
}
// SIGNUP
router.post("/signup", async (req, res) => {
    try {
        const parsed = signupSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                message: "Invalid signup details",
                errors: parsed.error.issues
            });
        }
        const { name, email, password } = parsed.data;
        const normalizedEmail = email.toLowerCase();
        const passwordHash = await bcrypt.hash(password, 12);
        const result = await pool.query(`INSERT INTO app_users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role`, [name, normalizedEmail, passwordHash]);
        const user = result.rows[0];
        const token = createToken(user);
        return res.status(201).json({
            message: "Signup successful",
            token,
            user
        });
    }
    catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }
        console.error("Signup error:", error);
        return res.status(500).json({
            message: "Signup failed"
        });
    }
});
// LOGIN
router.post("/login", async (req, res) => {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                message: "Invalid login details"
            });
        }
        const { email, password } = parsed.data;
        const result = await pool.query(`SELECT id, name, email, password_hash, role
       FROM app_users
       WHERE email = $1`, [email.toLowerCase()]);
        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const token = createToken(user);
        return res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    }
    catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            message: "Login failed"
        });
    }
});
export default router;
