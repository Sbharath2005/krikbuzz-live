import jwt from "jsonwebtoken";
export const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authentication token required"
            });
            return;
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            res.status(401).json({
                message: "Invalid authentication token"
            });
            return;
        }
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            res.status(500).json({
                message: "Authentication configuration error"
            });
            return;
        }
        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"]
        });
        if (typeof decoded === "string" ||
            typeof decoded.sub !== "string" ||
            (decoded.role !== "fan" && decoded.role !== "admin")) {
            res.status(401).json({
                message: "Invalid authentication token"
            });
            return;
        }
        req.user = {
            id: decoded.sub,
            role: decoded.role
        };
        next();
    }
    catch {
        res.status(401).json({
            message: "Invalid or expired authentication token"
        });
    }
};
export const requireRole = (...roles) => {
    return (req, res, next) => {
        const user = req.user;
        if (!user) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }
        if (!roles.includes(user.role)) {
            res.status(403).json({
                message: "Access denied"
            });
            return;
        }
        next();
    };
};
