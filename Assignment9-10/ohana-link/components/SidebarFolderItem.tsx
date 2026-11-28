"use client";

import Link from "next/link";
import type { Folder } from "@/lib/bookmarks";

type SidebarFolderItemProps = {
  folder: Folder & { count: number };
  isActive: boolean;
  onRequestRename: (folder: Folder) => void;
  onRequestDelete: (folder: Folder) => void;
};

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

export default function SidebarFolderItem({
  folder,
  isActive,
  onRequestRename,
  onRequestDelete,
}: SidebarFolderItemProps) {
  return (
    <div
      className={`nav-item nav-folder-row ${isActive ? "nav-item-active" : ""}`}
    >
      <Link
        href={`/folder/${folder.id}`}
        aria-current={isActive ? "page" : undefined}
        className="nav-folder-link"
      >
        <span className="truncate">{folder.name}</span>
        <span className="nav-count shrink-0">{folder.count}</span>
      </Link>
      <div className="nav-actions">
        <button
          type="button"
          onClick={() => onRequestRename(folder)}
          aria-label={`Rename ${folder.name} folder`}
          className="nav-action"
        >
          <PencilIcon />
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(folder)}
          aria-label={`Delete ${folder.name} folder`}
          className="nav-action nav-action-delete"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
