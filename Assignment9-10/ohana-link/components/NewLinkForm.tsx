"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFolders } from "@/lib/hooks";
import { requestLinkPreview } from "@/lib/link-preview-client";
import { addLink } from "@/lib/link-store";
import { getDomain, isPrivateHostname, parseHttpUrl } from "@/lib/url";

export default function NewLinkForm() {
  const router = useRouter();
  const folders = useFolders();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    setError(null);

    const formData = new FormData(event.currentTarget);
    const rawUrl = String(formData.get("url") ?? "").trim();
    const folderValue = String(formData.get("folder") ?? "");
    const parsedFolderId = folderValue === "" ? null : Number(folderValue);
    const folderId =
      parsedFolderId !== null && Number.isInteger(parsedFolderId)
        ? parsedFolderId
        : null;

    const parsedUrl = parseHttpUrl(rawUrl);
    if (
      parsedUrl === null ||
      isPrivateHostname(parsedUrl.hostname.replace(/^\[|\]$/g, ""))
    ) {
      setError("Enter a public HTTP or HTTPS URL.");
      return;
    }

    setIsSaving(true);

    const result = await requestLinkPreview(parsedUrl.toString());
    if (result.status === "invalid") {
      setError("Enter a public HTTP or HTTPS URL.");
      setIsSaving(false);
      return;
    }

    const preview = result.status === "ok" ? result.preview : null;
    const saved = await addLink({
      url: parsedUrl.toString(),
      folderId,
      title: preview?.title?.trim() || getDomain(parsedUrl.toString()),
      description: preview?.description?.trim() || "",
      thumbnail: preview?.thumbnail?.trim() || null,
    });

    if (saved === null) {
      setError("Could not save the link. Please try again.");
      setIsSaving(false);
      return;
    }

    router.push(folderId === null ? "/" : `/folder/${folderId}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isSaving}
      className="card flex w-full flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="link-url" className="label">
          Link
        </label>
        <input
          id="link-url"
          name="url"
          type="url"
          autoComplete="url"
          required
          disabled={isSaving}
          aria-invalid={error !== null}
          aria-describedby={
            error === null ? "link-url-help" : "link-url-help link-url-error"
          }
          placeholder="https://example.com"
          className="field"
          onChange={() => setError(null)}
        />
        <p id="link-url-help" className="text-base text-[var(--text-sub)]">
          Paste the URL you want to save.
        </p>
        {error !== null && (
          <p
            id="link-url-error"
            role="alert"
            className="text-base text-[var(--error)]"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="link-folder" className="label">
          Folder
        </label>
        <div className="relative">
          <select
            id="link-folder"
            name="folder"
            disabled={isSaving}
            defaultValue={folders[0]?.id ?? ""}
            className="field appearance-none pr-10"
          >
            <option value="">No folder</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-sub)]"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end border-t border-[var(--border)] pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="btn btn-primary w-full sm:w-auto"
        >
          {isSaving ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
