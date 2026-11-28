import { folders as staticFolders, type Folder } from "./bookmarks";

const STORAGE_KEY = "ohana-link-folders";
const CHANGE_EVENT = "ohana-link-folders-change";

type FolderState = {
  folders: Folder[];
  nextId: number;
};

type StoredFolderState = {
  version: 2;
  folders: Folder[];
  nextId: number;
};

let cachedState: FolderState | null = null;

function isFolder(value: unknown): value is Folder {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as { id?: unknown; name?: unknown };

  return (
    typeof candidate.id === "number" &&
    Number.isInteger(candidate.id) &&
    candidate.id > 0 &&
    typeof candidate.name === "string" &&
    candidate.name.trim().length > 0
  );
}

function getStaticNextId(): number {
  return Math.max(...staticFolders.map((folder) => folder.id), 0) + 1;
}

function readLegacyDeletedIds(): Set<number> {
  try {
    const raw = window.localStorage.getItem("ohana-link-deleted-folder-ids");
    if (raw === null) {
      return new Set();
    }
    const parsed: unknown = JSON.parse(raw);
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter(
            (id): id is number =>
              typeof id === "number" && Number.isInteger(id) && id > 0,
          )
        : [],
    );
  } catch {
    return new Set();
  }
}

function readLegacyNames(): Map<number, string> {
  try {
    const raw = window.localStorage.getItem("ohana-link-folder-names");
    if (raw === null) {
      return new Map();
    }
    const parsed: unknown = JSON.parse(raw);
    return new Map(
      Array.isArray(parsed)
        ? parsed
            .filter(isFolder)
            .map((folder) => [folder.id, folder.name] as const)
        : [],
    );
  } catch {
    return new Map();
  }
}

function readLegacyNextId(): number | null {
  try {
    const raw = window.localStorage.getItem("ohana-link-next-folder-id");
    if (raw === null) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function readStoredState(): FolderState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    // Legacy format: an array of folders added by the user, plus separate
    // keys for deleted IDs, renamed static folders, and the next ID.
    if (Array.isArray(parsed)) {
      const legacyFolders = parsed.filter(isFolder);
      const staticIds = new Set(staticFolders.map((folder) => folder.id));
      const deletedIds = readLegacyDeletedIds();
      const names = readLegacyNames();
      const folders = [
        ...staticFolders,
        ...legacyFolders.filter((folder) => !staticIds.has(folder.id)),
      ]
        .filter((folder) => !deletedIds.has(folder.id))
        .map((folder) => {
          const name = names.get(folder.id);
          return name === undefined ? folder : { ...folder, name };
        });
      const legacyNextId = readLegacyNextId();
      const maxId = Math.max(...folders.map((folder) => folder.id), 0);
      return {
        folders,
        nextId: Math.max(legacyNextId ?? 0, maxId + 1),
      };
    }

    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    const candidate = parsed as {
      version?: unknown;
      folders?: unknown;
      nextId?: unknown;
    };

    if (candidate.version !== 2 || !Array.isArray(candidate.folders)) {
      return null;
    }

    const folders = candidate.folders.filter(isFolder);
    const maxId = Math.max(...folders.map((folder) => folder.id), 0);
    const nextId =
      typeof candidate.nextId === "number" &&
      Number.isInteger(candidate.nextId) &&
      candidate.nextId > maxId
        ? candidate.nextId
        : maxId + 1;

    return { folders, nextId };
  } catch {
    return null;
  }
}

function getState(): FolderState {
  if (typeof window === "undefined") {
    return { folders: staticFolders, nextId: getStaticNextId() };
  }

  if (cachedState === null) {
    cachedState = readStoredState() ?? {
      folders: staticFolders,
      nextId: getStaticNextId(),
    };
  }

  return cachedState;
}

function persist(state: FolderState): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const stored: StoredFolderState = {
      version: 2,
      folders: state.folders,
      nextId: state.nextId,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage can be unavailable; the in-memory state still updates.
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeFolders(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedState = null;
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
}

export function getFoldersSnapshot(): Folder[] {
  return getState().folders;
}

export function getServerFoldersSnapshot(): Folder[] {
  return staticFolders;
}

export function addFolder(name: string): Folder | null {
  const trimmedName = name.trim();
  if (trimmedName.length === 0) {
    return null;
  }

  const state = getState();
  const folder: Folder = { id: state.nextId, name: trimmedName };
  const nextState: FolderState = {
    folders: [...state.folders, folder],
    nextId: state.nextId + 1,
  };

  cachedState = nextState;
  persist(nextState);

  return folder;
}

export function renameFolder(folderId: number, name: string): Folder | null {
  const trimmedName = name.trim();
  if (trimmedName.length === 0) {
    return null;
  }

  const state = getState();
  const existingFolder = state.folders.find(
    (folder) => folder.id === folderId,
  );
  if (existingFolder === undefined) {
    return null;
  }

  const renamedFolder: Folder = { ...existingFolder, name: trimmedName };
  const nextState: FolderState = {
    ...state,
    folders: state.folders.map((folder) =>
      folder.id === folderId ? renamedFolder : folder,
    ),
  };

  cachedState = nextState;
  persist(nextState);

  return renamedFolder;
}

export function deleteFolder(folderId: number): void {
  const state = getState();
  if (!state.folders.some((folder) => folder.id === folderId)) {
    return;
  }

  const nextState: FolderState = {
    ...state,
    folders: state.folders.filter((folder) => folder.id !== folderId),
  };

  cachedState = nextState;
  persist(nextState);
}
