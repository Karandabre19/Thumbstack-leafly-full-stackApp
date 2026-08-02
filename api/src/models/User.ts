import bcrypt from "bcrypt";
import {
  model,
  Schema,
  type HydratedDocument,
  type Model,
} from "mongoose";

/** Cost 12 — the project's stated factor. */
const BCRYPT_COST = 12;

export interface UserAttrs {
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

interface UserMethods {
  verifyPassword(candidate: string): Promise<boolean>;
}

type UserModel = Model<UserAttrs, Record<string, never>, UserMethods>;

export type UserDocument = HydratedDocument<UserAttrs, UserMethods>;

const userSchema = new Schema<UserAttrs, UserModel, UserMethods>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: true,
      // `unique` already builds the index; adding `index: true` as well makes
      // Mongoose warn about a duplicate index on the same path.
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Never selected by default, so an accidental `findOne()` somewhere else
    // cannot return the hash even if the result is serialised straight out.
    passwordHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        // Defence in depth. The API shape is built explicitly by
        // toPublicUser(); this makes a stray res.json(user) safe too.
        delete (ret as { passwordHash?: string }).passwordHash;
        return ret;
      },
    },
  },
);

/**
 * Hashing lives in a pre-save hook rather than in the service so there is no
 * code path — now or later — that can persist a plaintext password by
 * forgetting to hash first. Callers assign the plaintext to `passwordHash`
 * and it is replaced in place before it reaches Mongo.
 */
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("passwordHash")) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, BCRYPT_COST);
});

userSchema.methods.verifyPassword = function verifyPassword(
  this: UserDocument,
  candidate: string,
): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

export const User = model<UserAttrs, UserModel>("User", userSchema);
