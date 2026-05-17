import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthPayload } from "../types";

export const signToken = (payload: AuthPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] });

export const verifyToken = (token: string): AuthPayload => jwt.verify(token, env.JWT_SECRET) as AuthPayload;
