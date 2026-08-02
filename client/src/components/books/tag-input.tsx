"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useBookTags } from "@/hooks/use-books";
import { MAX_TAGS_PER_BOOK } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Tag entry with dedupe, the max-8 cap, and autocomplete from the user's
 * existing tags.
 *
 * It does NOT lowercase or otherwise normalise input — tags are stored as
 * typed so `Self Help` renders as `Self Help`. Case drift is prevented at the
 * input instead: the suggestion list is the user's own tags, so reaching for
 * an existing one is easier than retyping it differently.
 */
export function TagInput({
  value,
  onChange,
  id,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  id?: string;
}) {
  const [draft, setDraft] = React.useState("");
  const { data: existingTags = [] } = useBookTags();

  const atLimit = value.length >= MAX_TAGS_PER_BOOK;

  const suggestions = React.useMemo(() => {
    const chosen = new Set(value.map((tag) => tag.toLowerCase()));
    const needle = draft.trim().toLowerCase();

    return existingTags
      .filter((tag) => !chosen.has(tag.toLowerCase()))
      .filter((tag) => (needle ? tag.toLowerCase().includes(needle) : true))
      .slice(0, 6);
  }, [existingTags, value, draft]);

  function addTag(raw: string) {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (!tag || atLimit) return;

    // Case-insensitive dedupe within this book, matching the API's rule.
    if (
      value.some((existing) => existing.toLowerCase() === tag.toLowerCase())
    ) {
      setDraft("");
      return;
    }

    onChange([...value, tag]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        id={id}
        value={draft}
        disabled={atLimit}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            // Enter must not submit the surrounding form while the user is
            // still building a tag list.
            event.preventDefault();
            addTag(draft);
          }
          if (event.key === "Backspace" && !draft && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => addTag(draft)}
        placeholder={
          atLimit
            ? `Maximum ${MAX_TAGS_PER_BOOK} tags`
            : "Add a tag and press Enter"
        }
        className="h-11 rounded-xl bg-white/3"
      />

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 font-normal">
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(value.filter((item) => item !== tag))}
                className="focus-ring -mr-0.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {suggestions.length > 0 && !atLimit && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Your tags:</span>
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addTag(tag)}
              className={cn(
                "focus-ring rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors",
                "hover:border-primary/30 hover:bg-primary/10 hover:text-primary",
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
