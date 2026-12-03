import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export function requireUser(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Please sigin in",
    });
  }

  try {
    const payload = jwt.verify(token, process.env.ACCESS_SECRET || "") as {
      userId: string;
    };
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
}
