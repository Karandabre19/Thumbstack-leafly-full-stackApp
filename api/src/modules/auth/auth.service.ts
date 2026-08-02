import { User, type UserDocument } from "../../models/User";
import type { LoginInput, RegisterInput } from "../../schemas/auth.schema";
import { AppError } from "../../utils/AppError";

/** Exactly what leaves the API. `passwordHash` has no way to appear here. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export function toPublicUser(user: UserDocument): PublicUser {
  return {
    // Mongoose's built-in `id` virtual — a string, so the client never deals
    // with `_id` or ObjectId serialisation.
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

/**
 * The plaintext is assigned to `passwordHash` and the model's pre-save hook
 * replaces it before it touches Mongo. Uniqueness is enforced by the index;
 * a duplicate surfaces as E11000 and the error handler turns it into a 409.
 */
export async function registerUser(input: RegisterInput): Promise<UserDocument> {
  const user = new User({
    name: input.name,
    email: input.email,
    passwordHash: input.password,
  });

  await user.save();
  return user;
}

/**
 * Both failure modes return the same message and the same status. Saying
 * "no account with that email" would turn the login form into a tool for
 * discovering which addresses are registered.
 */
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

/**
 * 401 rather than 404: the token was valid but its subject no longer exists
 * (deleted account, or a token signed against a different database). From the
 * caller's side that is a dead session, not a missing page.
 */
export async function getUserById(userId: string): Promise<UserDocument> {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(401, "Your session is no longer valid. Please sign in again.");
  }

  return user;
}
