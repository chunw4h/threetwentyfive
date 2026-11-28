"use client";

import LinkGrid from "./LinkGrid";
import PageSummary from "./PageSummary";
import { getBookmarksWithFolders } from "@/lib/bookmarks";
import { useFolders, useLinks } from "@/lib/hooks";

export default function HomeContent() {
  const folders = useFolders();
  const links = useLinks();
  const linksWithFolders = getBookmarksWithFolders(links, folders);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1>All Links</h1>
        <PageSummary linkCount={linksWithFolders.length} />
      </div>
      <LinkGrid links={linksWithFolders} />
    </div>
  );
}
