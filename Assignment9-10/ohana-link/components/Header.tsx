"use client";

import Link from "next/link";

type HeaderProps = {
  onNewFolder: () => void;
};

export default function Header({ onNewFolder }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center py-2.5 text-base font-semibold text-[var(--text)]"
        >
          Ohana Link
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNewFolder}
            aria-label="New Folder"
            className="btn btn-secondary min-w-11 shrink-0"
          >
            <span aria-hidden="true">+</span>
            <span className="hidden sm:inline">New Folder</span>
          </button>

          <Link
            href="/new"
            aria-label="Add Link"
            className="btn btn-primary min-w-11 shrink-0"
          >
            <span aria-hidden="true">+</span>
            <span className="hidden sm:inline">Add Link</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
