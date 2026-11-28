"use client";

import Link from "next/link";
import LinkGrid from "./LinkGrid";
import { getBookmarksWithFolders } from "@/lib/bookmarks";
import { useFolders, useLinks } from "@/lib/hooks";

type FolderPageContentProps = {
  folderId: number;
};

export default function FolderPageContent({
  folderId,
}: FolderPageContentProps) {
  const folders = useFolders();
  const allLinks = useLinks();
  const folder = folders.find((item) => item.id === folderId);

  if (!folder) {
    return (
      <div className="flex flex-col gap-4">
        <h1>Folder not found</h1>
        <p className="text-base text-[var(--text-sub)]">
          This folder does not exist.{" "}
          <Link href="/" className="body-link">
            Back to all links
          </Link>
        </p>
      </div>
    );
  }

  const links = getBookmarksWithFolders(allLinks, folders).filter(
    (link) => link.folderId === folder.id,
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1>{folder.name}</h1>
        <p className="mt-2 text-sm text-[var(--text-sub)]">
          {links.length} saved {links.length === 1 ? "link" : "links"}
        </p>
      </div>
      {links.length > 0 ? (
        <LinkGrid links={links} />
      ) : (
        <p className="text-base text-[var(--text-sub)]">
          No links in this folder yet.
        </p>
      )}
    </div>
  );
}
