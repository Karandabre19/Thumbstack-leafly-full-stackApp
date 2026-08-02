"use client";

import * as React from "react";
import { ImageOff, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { BookCover } from "@/components/books/book-cover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COVER_UPLOAD, isCloudinaryConfigured } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Produces `coverUrl: string | undefined`. Nothing outside this component
 * knows how it got there — the model stores a string, the API validates a
 * string, and BookCover renders a string or falls back.
 *
 * Two tiers behind one contract:
 *   1. Cloudinary upload, when both env vars are present.
 *   2. Paste a URL, otherwise.
 *
 * `isCloudinaryConfigured` is the only branch on that config in the codebase,
 * so the app works end to end for someone who never creates a Cloudinary
 * account.
 */
export function CoverInput({
  value,
  onChange,
  title,
}: {
  value?: string;
  onChange: (coverUrl: string | undefined) => void;
  /** Only used to seed the placeholder preview. */
  title: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [broken, setBroken] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function uploadToCloudinary(file: File) {
    if (!COVER_UPLOAD.acceptedTypes.includes(file.type as never)) {
      toast.error("Cover must be a PNG, JPEG, or WebP image");
      return;
    }
    if (file.size > COVER_UPLOAD.maxBytes) {
      toast.error("Cover must be under 5MB");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET as string,
      );

      // Straight to Cloudinary — no image bytes cross our own API.
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body },
      );

      if (!response.ok) throw new Error("Upload failed");

      const data = (await response.json()) as { secure_url?: string };
      if (!data.secure_url) throw new Error("Upload returned no URL");

      setBroken(false);
      onChange(data.secure_url);
    } catch {
      toast.error("Couldn't upload that image. You can paste a URL instead.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex gap-4">
      <div className="relative w-24 shrink-0">
        {value && !broken ? (
          <div className="relative aspect-3/4 overflow-hidden rounded-lg bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt=""
              onError={() => setBroken(true)}
              className="size-full object-cover"
            />
          </div>
        ) : broken ? (
          <div className="flex aspect-3/4 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-destructive/40 bg-destructive/5 text-destructive">
            <ImageOff className="size-5" />
            <span className="text-[0.65rem]">Broken</span>
          </div>
        ) : (
          <BookCover
            title={title || "Untitled"}
            className="aspect-3/4 w-full"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        {/*
          Upload and paste-a-URL are offered together, not as alternatives.
          Upload is the primary path when Cloudinary is configured; the URL
          field stays because it is the only way to use a cover that already
          lives somewhere else, and the only path at all when the upload
          preset is missing.
        */}
        {isCloudinaryConfigured && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept={COVER_UPLOAD.acceptedTypes.join(",")}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadToCloudinary(file);
                // Reset so re-picking the same file still fires onChange.
                event.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className={cn("h-11 justify-start rounded-xl")}
            >
              {uploading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <UploadCloud />
              )}
              {uploading ? "Uploading…" : "Upload an image"}
            </Button>

            <div className="flex items-center gap-3 py-0.5">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <div className="relative">
          <Link2
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={value ?? ""}
            onChange={(event) => {
              setBroken(false);
              onChange(event.target.value || undefined);
            }}
            placeholder="Paste an image URL"
            inputMode="url"
            className="h-11 rounded-xl bg-white/3 pl-10"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          {isCloudinaryConfigured
            ? "PNG, JPEG or WebP, up to 5MB. Optional — books without a cover get a generated one."
            : "Optional — books without a cover get a generated one."}
        </p>

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setBroken(false);
              // Empty string, not undefined: the API reads "" as an explicit
              // instruction to clear an existing cover.
              onChange("");
            }}
            className="w-fit text-muted-foreground hover:text-destructive"
          >
            <Trash2 />
            Remove cover
          </Button>
        )}
      </div>
    </div>
  );
}
