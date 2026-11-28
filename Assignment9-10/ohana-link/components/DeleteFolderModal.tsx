"use client";

import Modal from "./Modal";

type DeleteFolderModalProps = {
  folderName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteFolderModal({
  folderName,
  onCancel,
  onConfirm,
}: DeleteFolderModalProps) {
  return (
    <Modal
      title="Delete folder?"
      description={`Are you sure you want to delete “${folderName}”? This action cannot be undone.`}
      onClose={onCancel}
    >
      <div className="mt-6 flex items-center justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className="btn btn-danger">
          Delete folder
        </button>
      </div>
    </Modal>
  );
}
