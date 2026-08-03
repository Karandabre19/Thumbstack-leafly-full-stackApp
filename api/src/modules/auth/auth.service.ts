import { User, type UserDocument } from "../../models/User";
import type { LoginInput, RegisterInput } from "../../schemas/auth.schema";
import { AppError } from "../../utils/AppError";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function registerUser(input: RegisterInput): Promise<UserDocument> {
  const user = new User({
    name: input.name,
    email: input.email,
    passwordHash: input.password,
  });

  await user.save();
  return user;
}

export async function authenticateUser(
  input: LoginInput,
): Promise<UserDocument> {
  const user = await User.findOne({ email: input.email }).select(
    "+passwordHash",
  );

  if (!user || !(await user.verifyPassword(input.password))) {
    throw new AppError(401, "Incorrect email or password");
  }

  return user;
}

export async function getUserById(userId: string): Promise<UserDocument> {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(401, "Your session is no longer valid. Please sign in again.");
  }

  return user;
}
