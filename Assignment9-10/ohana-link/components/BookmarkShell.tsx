"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DeleteFolderModal from "./DeleteFolderModal";
import FolderNameModal from "./FolderNameModal";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { getBookmarksWithFolders, type Folder } from "@/lib/bookmarks";
import { addFolder, deleteFolder, renameFolder } from "@/lib/folder-store";
import { useFolders, useLinks } from "@/lib/hooks";

type BookmarkShellProps = {
  children: ReactNode;
  activeFolderId?: number;
};

type FolderDialog =
  | { mode: "new" }
  | { mode: "rename"; folder: Folder }
  | { mode: "delete"; folder: Folder }
  | null;

export default function BookmarkShell({
  children,
  activeFolderId,
}: BookmarkShellProps) {
  const router = useRouter();
  const folders = useFolders();
  const links = useLinks();
  const [folderDialog, setFolderDialog] = useState<FolderDialog>(null);
  const linksWithFolders = getBookmarksWithFolders(links, folders);
  const foldersWithCounts = folders.map((folder) => ({
    ...folder,
    count: linksWithFolders.filter((link) => link.folderId === folder.id)
      .length,
  }));

  const openNewFolder = useCallback(() => {
    setFolderDialog({ mode: "new" });
  }, []);

  const openRenameFolder = useCallback((folder: Folder) => {
    setFolderDialog({ mode: "rename", folder });
  }, []);

  const openDeleteFolder = useCallback((folder: Folder) => {
    setFolderDialog({ mode: "delete", folder });
  }, []);

  const closeDialog = useCallback(() => {
    setFolderDialog(null);
  }, []);

  const handleSaveNewFolder = useCallback((name: string) => {
    addFolder(name);
    setFolderDialog(null);
  }, []);

  const handleRenameFolder = useCallback(
    (name: string) => {
      if (folderDialog?.mode !== "rename") {
        return;
      }
      renameFolder(folderDialog.folder.id, name);
      setFolderDialog(null);
    },
    [folderDialog],
  );

  const handleConfirmDelete = useCallback(() => {
    if (folderDialog?.mode !== "delete") {
      return;
    }

    const deletedFolderId = folderDialog.folder.id;
    setFolderDialog(null);
    deleteFolder(deletedFolderId);

    if (activeFolderId === deletedFolderId) {
      router.replace("/");
    }
  }, [activeFolderId, folderDialog, router]);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--background)]">
      <Header onNewFolder={openNewFolder} />
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:gap-8">
        <Sidebar
          folders={foldersWithCounts}
          totalCount={linksWithFolders.length}
          activeFolderId={activeFolderId}
          onRequestRenameFolder={openRenameFolder}
          onRequestDeleteFolder={openDeleteFolder}
        />
        <main className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          {children}
        </main>
      </div>

      {folderDialog?.mode === "new" && (
        <FolderNameModal
          title="New Folder"
          onCancel={closeDialog}
          onSave={handleSaveNewFolder}
        />
      )}

      {folderDialog?.mode === "rename" && (
        <FolderNameModal
          title="Rename Folder"
          initialName={folderDialog.folder.name}
          onCancel={closeDialog}
          onSave={handleRenameFolder}
        />
      )}

      {folderDialog?.mode === "delete" && (
        <DeleteFolderModal
          folderName={folderDialog.folder.name}
          onCancel={closeDialog}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
