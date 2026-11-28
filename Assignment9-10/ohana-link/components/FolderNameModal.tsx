"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";

type FolderNameModalProps = {
  title: string;
  initialName?: string;
  onCancel: () => void;
  onSave: (name: string) => void;
};

export default function FolderNameModal({
  title,
  initialName = "",
  onCancel,
  onSave,
}: FolderNameModalProps) {
  const [name, setName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const trimmedName = name.trim();
  const canSave = trimmedName.length > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    onSave(trimmedName);
  }

  return (
    <Modal title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="folder-name" className="label">
            Folder name
          </label>
          <input
            ref={inputRef}
            id="folder-name"
            name="folderName"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Class Notes"
            className="field"
            autoComplete="off"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="btn btn-primary"
          >
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
