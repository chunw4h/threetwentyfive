import { NextResponse } from "next/server";
import { checkUrlSafety, fetchLinkPreview } from "@/lib/link-preview";
import { isPrivateHostname, parseHttpUrl } from "@/lib/url";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid-request" }, { status: 400 });
  }

  const urlValue =
    typeof body === "object" && body !== null && "url" in body
      ? (body as { url?: unknown }).url
      : undefined;

  if (typeof urlValue !== "string") {
    return NextResponse.json({ error: "invalid-request" }, { status: 400 });
  }

  const parsedUrl = parseHttpUrl(urlValue);
  if (
    parsedUrl === null ||
    isPrivateHostname(parsedUrl.hostname.replace(/^\[|\]$/g, ""))
  ) {
    return NextResponse.json({ error: "invalid-url" }, { status: 400 });
  }

  const safety = await checkUrlSafety(parsedUrl);
  if (safety === "private") {
    return NextResponse.json({ error: "invalid-url" }, { status: 400 });
  }

  const preview = await fetchLinkPreview(parsedUrl);
  return NextResponse.json(preview);
}
