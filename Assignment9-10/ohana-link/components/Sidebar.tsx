import Link from "next/link";
import type { Folder } from "@/lib/bookmarks";
import SidebarFolderItem from "./SidebarFolderItem";

type SidebarProps = {
  folders: Array<Folder & { count: number }>;
  totalCount: number;
  activeFolderId?: number;
  onRequestRenameFolder: (folder: Folder) => void;
  onRequestDeleteFolder: (folder: Folder) => void;
};

export default function Sidebar({
  folders,
  totalCount,
  activeFolderId,
  onRequestRenameFolder,
  onRequestDeleteFolder,
}: SidebarProps) {
  const isAllActive = activeFolderId === undefined;

  return (
    <aside className="w-full shrink-0 lg:sticky lg:top-20 lg:w-64 lg:self-start">
      <nav aria-label="Bookmark folders" className="flex flex-col">
        <Link
          href="/"
          aria-current={isAllActive ? "page" : undefined}
          className={`nav-item ${isAllActive ? "nav-item-active" : ""}`}
        >
          <span>All</span>
          <span className="nav-count">{totalCount}</span>
        </Link>

        <p className="px-2 pb-2 pt-4 text-sm font-semibold text-[var(--text-sub)]">
          Folders
        </p>

        {folders.map((folder) => (
          <SidebarFolderItem
            key={folder.id}
            folder={folder}
            isActive={folder.id === activeFolderId}
            onRequestRename={onRequestRenameFolder}
            onRequestDelete={onRequestDeleteFolder}
          />
        ))}
      </nav>
    </aside>
  );
}
