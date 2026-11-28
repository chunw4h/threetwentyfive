import type { LinkPreview } from "./bookmarks";

const PREVIEW_TIMEOUT_MS = 10000;

export type PreviewResult =
  | { status: "ok"; preview: LinkPreview }
  | { status: "invalid" }
  | { status: "unavailable" };

export async function requestLinkPreview(
  url: string,
): Promise<PreviewResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PREVIEW_TIMEOUT_MS);

  try {
    const response = await fetch("/api/link-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });

    if (response.status === 400) {
      return { status: "invalid" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    const preview = (await response.json()) as LinkPreview;
    return { status: "ok", preview };
  } catch {
    return { status: "unavailable" };
  } finally {
    clearTimeout(timeoutId);
  }
}
