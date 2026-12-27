import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";

export interface AuthUser {
  id: string;
  role: "fan" | "admin";
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export const authenticateToken: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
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

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      (decoded.role !== "fan" && decoded.role !== "admin")
    ) {
      res.status(401).json({
        message: "Invalid authentication token"
      });
      return;
    }

    (req as AuthenticatedRequest).user = {
      id: decoded.sub,
      role: decoded.role
    };

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired authentication token"
    });
  }
};

export const requireRole = (...roles: AuthUser["role"][]): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthenticatedRequest).user;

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