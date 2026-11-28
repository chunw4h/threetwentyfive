import { lookup } from "node:dns/promises";
import type { LinkPreview } from "./bookmarks";
import { isPrivateHostname, isPrivateIpAddress } from "./url";

const FETCH_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 3;
const MAX_HTML_BYTES = 512 * 1024;
const MAX_TITLE_LENGTH = 300;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_THUMBNAIL_LENGTH = 2000;

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export type UrlSafety = "public" | "private" | "unknown";

export async function checkUrlSafety(url: URL): Promise<UrlSafety> {
  const hostname = url.hostname.replace(/^\[|\]$/g, "");

  if (isPrivateHostname(hostname)) {
    return "private";
  }

  try {
    const addresses = await lookup(hostname, { all: true });
    if (addresses.length === 0) {
      return "unknown";
    }
    return addresses.every((entry) => !isPrivateIpAddress(entry.address))
      ? "public"
      : "private";
  } catch {
    return "unknown";
  }
}

export async function fetchLinkPreview(
  initialUrl: URL,
): Promise<LinkPreview> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    let currentUrl = initialUrl;

    for (
      let redirectCount = 0;
      redirectCount <= MAX_REDIRECTS;
      redirectCount++
    ) {
      const safety = await checkUrlSafety(currentUrl);
      if (safety !== "public") {
        return emptyPreview();
      }

      const response = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        cache: "no-store",
        headers: {
          "User-Agent": USER_AGENT,
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (location === null) {
          return emptyPreview();
        }

        const nextUrl = new URL(location, currentUrl);
        if (nextUrl.protocol !== "http:" && nextUrl.protocol !== "https:") {
          return emptyPreview();
        }
        currentUrl = nextUrl;
        continue;
      }

      if (!response.ok) {
        return emptyPreview();
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (
        !contentType.includes("text/html") &&
        !contentType.includes("application/xhtml+xml")
      ) {
        return emptyPreview();
      }

      const html = (await response.text()).slice(0, MAX_HTML_BYTES);
      return parseOpenGraph(html, currentUrl);
    }

    return emptyPreview();
  } catch {
    return emptyPreview();
  } finally {
    clearTimeout(timeoutId);
  }
}

function emptyPreview(): LinkPreview {
  return { title: null, description: null, thumbnail: null };
}

function parseOpenGraph(html: string, baseUrl: URL): LinkPreview {
  const meta = parseMetaTags(html);

  const title = firstNonEmpty(
    meta.get("og:title"),
    meta.get("twitter:title"),
    extractTitle(html),
  );
  const description = firstNonEmpty(
    meta.get("og:description"),
    meta.get("twitter:description"),
    meta.get("description"),
  );
  const image = firstNonEmpty(
    meta.get("og:image"),
    meta.get("og:image:url"),
    meta.get("twitter:image"),
    meta.get("twitter:image:src"),
  );

  return {
    title: title === null ? null : truncate(title, MAX_TITLE_LENGTH),
    description:
      description === null
        ? null
        : truncate(description, MAX_DESCRIPTION_LENGTH),
    thumbnail: resolveThumbnail(image, baseUrl),
  };
}

function parseMetaTags(html: string): Map<string, string> {
  const map = new Map<string, string>();
  const tagRegex = /<meta\b[^>]*>/gi;
  let tagMatch: RegExpExecArray | null;

  while ((tagMatch = tagRegex.exec(html)) !== null) {
    const attrs = parseAttributes(tagMatch[0]);
    const key = attrs.property || attrs.name;
    const content = attrs.content;

    if (key !== undefined && content !== undefined) {
      const normalizedKey = key.toLowerCase();
      if (!map.has(normalizedKey)) {
        map.set(normalizedKey, decodeHtmlEntities(content).trim());
      }
    }
  }

  return map;
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(tag)) !== null) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }

  return attrs;
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (match === null) {
    return null;
  }
  return decodeHtmlEntities(match[1]).trim();
}

function resolveThumbnail(
  value: string | null,
  baseUrl: URL,
): string | null {
  if (value === null) {
    return null;
  }

  try {
    const url = new URL(value, baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return truncate(url.toString(), MAX_THUMBNAIL_LENGTH);
  } catch {
    return null;
  }
}

function firstNonEmpty(
  ...values: Array<string | null | undefined>
): string | null {
  for (const value of values) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        return trimmed;
      }
    }
  }
  return null;
}

function truncate(value: string, maxLength: number): string {
  return value.length > maxLength
    ? value.slice(0, maxLength).trimEnd()
    : value;
}

function decodeHtmlEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };

  return value.replace(
    /&(#x?[0-9a-f]+|[a-z]+);/gi,
    (match, entity: string) => {
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        return decodeCodePoint(Number.parseInt(entity.slice(2), 16));
      }
      if (entity.startsWith("#")) {
        return decodeCodePoint(Number.parseInt(entity.slice(1), 10));
      }
      return named[entity.toLowerCase()] ?? match;
    },
  );
}

function decodeCodePoint(code: number): string {
  if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) {
    return "";
  }
  try {
    return String.fromCodePoint(code);
  } catch {
    return "";
  }
}
