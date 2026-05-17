import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import { getUserProfile, loginUser, registerUser } from "../services/auth.service";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { ApiError } from "../utils/apiError";

export const registerController = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  sendSuccess(res, 201, "User registered successfully", result);
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  sendSuccess(res, 200, "Login successful", result);
});

export const profileController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user?.userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const user = await getUserProfile(req.user.userId);
  sendSuccess(res, 200, "Profile fetched successfully", user);
});
