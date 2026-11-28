"use client";

import { useFolders } from "@/lib/hooks";

type PageSummaryProps = {
  linkCount: number;
};

export default function PageSummary({ linkCount }: PageSummaryProps) {
  const folders = useFolders();

  return (
    <p className="mt-2 text-sm text-[var(--text-sub)]">
      {linkCount} saved {linkCount === 1 ? "link" : "links"} across{" "}
      {folders.length} {folders.length === 1 ? "folder" : "folders"}
    </p>
  );
}
