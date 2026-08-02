"use client";

import * as React from "react";
import { FileText, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PDF_UPLOAD, isCloudinaryConfigured } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Produces `pdfUrl: string | undefined` — the same seam as CoverInput, so
 * nothing downstream knows whether the file was uploaded or pasted.
 *
 * Uses Cloudinary's `/auto/upload` endpoint rather than `/image/upload`:
 * `auto` accepts any file type, where the image endpoint would reject or
 * rasterise a PDF.
 */
export function PdfInput({
  value,
  onChange,
}: {
  value?: string;
  onChange: (pdfUrl: string | undefined) => void;
}) {
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (file.type !== "application/pdf") {
      toast.error("That needs to be a PDF");
      return;
    }
    if (file.size > PDF_UPLOAD.maxBytes) {
      toast.error("PDF must be under 20MB");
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

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
        { method: "POST", body },
      );

      const data = (await response.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (!response.ok || !data.secure_url) {
        throw new Error(data.error?.message ?? "Upload failed");
      }

      onChange(data.secure_url);
      toast.success("PDF attached");
    } catch (error) {
      // Cloudinary blocks PDF delivery on new accounts by default, and the
      // message it returns says so — worth surfacing rather than swallowing.
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't upload that file. You can paste a URL instead.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {value && (
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-white/3 px-3.5 py-2.5">
          <FileText className="size-4 shrink-0 text-primary" />
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring min-w-0 flex-1 truncate rounded text-sm text-foreground/85 underline underline-offset-4 hover:text-primary"
          >
            {value.split("/").pop() || value}
          </a>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove PDF"
            onClick={() => onChange("")}
            className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 />
          </Button>
        </div>
      )}

      {isCloudinaryConfigured && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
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
            {uploading ? <Loader2 className="animate-spin" /> : <UploadCloud />}
            {uploading
              ? "Uploading…"
              : value
                ? "Replace PDF"
                : "Upload a PDF"}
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
          onChange={(event) => onChange(event.target.value || undefined)}
          placeholder="Paste a link to a PDF"
          inputMode="url"
          className="h-11 rounded-xl bg-white/3 pl-10"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Optional. Attach one and a <strong className="font-medium">Read</strong>{" "}
        button appears on the book.
      </p>
    </div>
  );
}
