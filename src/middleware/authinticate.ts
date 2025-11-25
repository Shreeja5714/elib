import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import { config } from "../config/config.ts";

export interface AuthRequest extends Request {
    userId: string;
}

const authenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization');
        
        if (!token) {
            return next(createHttpError(401, "Authorization token is required"));
        }

        // Extract token from "Bearer <token>"
        const parsedToken = token.replace('Bearer ', '');
        
        // Verify JWT token
        const decodedToken = jwt.verify(parsedToken, config.jwtSecret as string) as { sub: string };
        
        console.log('Decoded Token:', decodedToken);
        
        // Attach userId to request
        const _req = req as AuthRequest;
        _req.userId = decodedToken.sub as string;
        
        next();
        
    } catch (error) {
        console.error("Authentication error:", error);
        return next(createHttpError(401, "Invalid or expired token"));
    }
};

export default authenticate;