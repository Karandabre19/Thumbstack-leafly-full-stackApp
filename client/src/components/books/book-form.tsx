"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookText, Loader2, PenLine } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { CoverInput } from "@/components/books/cover-input";
import { PdfInput } from "@/components/books/pdf-input";
import { TagInput } from "@/components/books/tag-input";
import { FieldMessage } from "@/components/shared/field-message";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_NOTES_LENGTH, STATUS_META } from "@/lib/constants";
import { applyServerFieldErrors } from "@/lib/form-errors";
import { bookFormSchema, type BookFormValues } from "@/lib/schemas/book";
import { cn } from "@/lib/utils";
import { BOOK_STATUSES } from "@/types/book";

const EMPTY: BookFormValues = {
  title: "",
  author: "",
  coverUrl: undefined,
  pdfUrl: undefined,
  notes: "",
  tags: [],
  status: "want-to-read",
};

/**
 * One schema-validated form serving both Add and Edit.
 *
 * It does not know which it is doing and does not decide where to go on
 * success — it takes `defaultValues` and an `onSubmit`, and the page owns the
 * rest. That is why there is one form component instead of two.
 */
export function BookForm({
  defaultValues,
  submitLabel,
  cancelHref,
  onSubmit,
}: {
  defaultValues?: BookFormValues;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (values: BookFormValues) => Promise<unknown>;
}) {
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: defaultValues ?? EMPTY,
  });

  // useWatch, not watch(): watch() returns a new function each render and
  // makes React Compiler bail out of memoising this whole component.
  const title = useWatch({ control, name: "title" });
  const notes = useWatch({ control, name: "notes" });

  async function submit(values: BookFormValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerFieldErrors(error, setError, [
        "title",
        "author",
        "coverUrl",
        "pdfUrl",
        "notes",
        "tags",
        "status",
      ]);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="surface-sheen flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 sm:p-7"
    >
      <TextField
        label="Book Title"
        icon={BookText}
        placeholder="Enter book title"
        error={errors.title?.message}
        {...register("title")}
      />

      <TextField
        label="Author"
        icon={PenLine}
        placeholder="Enter author name"
        error={errors.author?.message}
        {...register("author")}
      />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-tags" className="text-foreground/85">
          Tags
        </Label>
        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <TagInput
              id="book-tags"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <FieldMessage id="book-tags-message" error={errors.tags?.message} />
      </div>

      <Controller
        control={control}
        name="status"
        render={({ field }) => (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm leading-none font-medium text-foreground/85">
              Status
            </legend>
            {/* Radio semantics, chip appearance — matching the mockup's
                quick-pick row while staying keyboard and screen-reader sane. */}
            <div role="radiogroup" className="flex flex-wrap gap-2">
              {BOOK_STATUSES.map((option) => {
                const meta = STATUS_META[option];
                const selected = field.value === option;

                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => field.onChange(option)}
                    className={cn(
                      "focus-ring inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors",
                      selected
                        ? meta.chip
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className={cn("size-2 rounded-full", meta.dot)} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      />

      <div className="flex flex-col gap-1.5">
        <Label className="text-foreground/85">Book Cover</Label>
        <Controller
          control={control}
          name="coverUrl"
          render={({ field }) => (
            <CoverInput
              value={field.value}
              onChange={field.onChange}
              title={title}
            />
          )}
        />
        <FieldMessage
          id="book-cover-message"
          error={errors.coverUrl?.message}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-foreground/85">
          Book PDF{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Controller
          control={control}
          name="pdfUrl"
          render={({ field }) => (
            <PdfInput value={field.value} onChange={field.onChange} />
          )}
        />
        <FieldMessage id="book-pdf-message" error={errors.pdfUrl?.message} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-notes" className="text-foreground/85">
          Notes{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="book-notes"
          rows={4}
          maxLength={MAX_NOTES_LENGTH}
          placeholder="Why you added it, what you thought, where you left off…"
          aria-invalid={Boolean(errors.notes) || undefined}
          aria-describedby="book-notes-message"
          className="min-h-28 rounded-xl bg-white/3"
          {...register("notes")}
        />
        <div className="flex items-start justify-between gap-3">
          <FieldMessage id="book-notes-message" error={errors.notes?.message} />
          {/* Live count, so the cap is visible before it is hit. */}
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {notes?.length ?? 0}/{MAX_NOTES_LENGTH}
          </span>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <ButtonLink
          href={cancelHref}
          variant="outline"
          className="h-11 rounded-xl"
        >
          Cancel
        </ButtonLink>
        <Button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="h-11 rounded-xl sm:min-w-40"
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
