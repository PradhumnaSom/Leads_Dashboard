import { ApiError } from "../utils/apiError";
import { signToken } from "../utils/jwt";
import { IUser, User } from "../models/User";
import { UserRole } from "../types";
import { normalizeEmail, normalizeName } from "../utils/string";
import { env } from "../config/env";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const toPublicUser = (
  user: Pick<IUser, "name" | "email" | "role" | "createdAt" | "updatedAt"> & { _id: unknown }
): PublicUser => ({
  _id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

export const registerUser = async (input: RegisterInput): Promise<{ token: string; user: PublicUser }> => {
  const normalizedEmail = normalizeEmail(input.email);
  const normalizedName = normalizeName(input.name);
  const desiredRole: UserRole = input.role ?? "sales";

  if (desiredRole === "admin" && !env.ALLOW_PUBLIC_ADMIN_REGISTRATION) {
    throw new ApiError(403, "Public admin registration is disabled");
  }

  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw new ApiError(409, "Email already in use");
  }

  const userDoc = await User.create({
    name: normalizedName,
    email: normalizedEmail,
    password: input.password,
    role: desiredRole
  });

  const token = signToken({ userId: userDoc.id, role: userDoc.role });

  return {
    token,
    user: toPublicUser(userDoc.toObject())
  };
};

export const loginUser = async (input: LoginInput): Promise<{ token: string; user: PublicUser }> => {
  const userDoc = await User.findOne({ email: normalizeEmail(input.email) });

  if (!userDoc) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isValid = await userDoc.comparePassword(input.password);

  if (!isValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  const token = signToken({ userId: userDoc.id, role: userDoc.role });

  return {
    token,
    user: toPublicUser(userDoc.toObject())
  };
};

export const getUserProfile = async (userId: string): Promise<PublicUser> => {
  const userDoc = await User.findById(userId).select("-password").lean();

  if (!userDoc) {
    throw new ApiError(404, "User not found");
  }

  return toPublicUser(userDoc);
};
