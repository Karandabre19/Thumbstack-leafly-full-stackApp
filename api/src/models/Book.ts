import {
  model,
  Schema,
  Types,
  type HydratedDocument,
  type Model,
} from "mongoose";

export const BOOK_STATUSES = [
  "want-to-read",
  "reading",
  "completed",
] as const;

export type BookStatus = (typeof BOOK_STATUSES)[number];

export const MAX_TAGS_PER_BOOK = 8;

export interface BookAttrs {
  userId: Types.ObjectId;
  title: string;
  author: string;
  coverUrl?: string;
  tags: string[];
  status: BookStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type BookDocument = HydratedDocument<BookAttrs>;

const bookSchema = new Schema<BookAttrs, Model<BookAttrs>>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
    author: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    coverUrl: { type: String, trim: true },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags: string[]) => tags.length <= MAX_TAGS_PER_BOOK,
        message: `A book can have at most ${MAX_TAGS_PER_BOOK} tags`,
      },
    },
    status: {
      type: String,
      enum: BOOK_STATUSES,
      default: "want-to-read",
      required: true,
    },
  },
  { timestamps: true },
);

/**
 * Every index leads with `userId`, because every query does. There is no
 * access path to a book that is not already scoped to its owner, so a
 * standalone index on any other field would never be selected.
 */
bookSchema.index({ userId: 1, createdAt: -1 }); // default listing order
bookSchema.index({ userId: 1, status: 1 }); // status filter + stats grouping
bookSchema.index({ userId: 1, tags: 1 }); // tag facet and distinct()

export const Book = model<BookAttrs, Model<BookAttrs>>("Book", bookSchema);
