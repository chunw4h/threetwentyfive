import { bookmarks, type Bookmark } from "./bookmarks";
import { getDomain, isPrivateHostname, parseHttpUrl } from "./url";

const STORAGE_KEY = "ohana-link-links";
const CHANGE_EVENT = "ohana-link-links-change";

type LinkState = {
  links: Bookmark[];
};

let cachedState: LinkState | null = null;

function normalizeStoredLink(value: unknown): Bookmark | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const candidate = value as Partial<Bookmark>;

  if (
    typeof candidate.id !== "string" ||
    candidate.id.length === 0 ||
    typeof candidate.title !== "string" ||
    typeof candidate.url !== "string" ||
    typeof candidate.description !== "string" ||
    (candidate.thumbnail !== undefined &&
      candidate.thumbnail !== null &&
      typeof candidate.thumbnail !== "string") ||
    (candidate.folderId !== undefined &&
      candidate.folderId !== null &&
      (typeof candidate.folderId !== "number" ||
        !Number.isInteger(candidate.folderId))) ||
    !Array.isArray(candidate.tags) ||
    !candidate.tags.every((tag) => typeof tag === "string")
  ) {
    return null;
  }

  return {
    id: candidate.id,
    title: candidate.title,
    url: candidate.url,
    description: candidate.description,
    thumbnail: candidate.thumbnail ?? null,
    folderId: candidate.folderId ?? null,
    tags: candidate.tags,
  };
}

function readStoredLinks(): Bookmark[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(normalizeStoredLink)
      .filter((link): link is Bookmark => link !== null);
  } catch {
    return [];
  }
}

function getState(): LinkState {
  if (typeof window === "undefined") {
    return { links: bookmarks };
  }

  if (cachedState === null) {
    const storedLinks = readStoredLinks();
    const staticIds = new Set(bookmarks.map((bookmark) => bookmark.id));
    cachedState = {
      links: [
        ...bookmarks,
        ...storedLinks.filter((link) => !staticIds.has(link.id)),
      ],
    };
  }

  return cachedState;
}

export function subscribeLinks(onStoreChange: () => void): () => void {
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

export function getLinksSnapshot(): Bookmark[] {
  return getState().links;
}

export function getServerLinksSnapshot(): Bookmark[] {
  return bookmarks;
}

export type NewLinkInput = {
  url: string;
  folderId: number | null;
  title: string;
  description: string;
  thumbnail: string | null;
};

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `link-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function addLink(input: NewLinkInput): Bookmark | null {
  const parsedUrl = parseHttpUrl(input.url);
  if (
    parsedUrl === null ||
    isPrivateHostname(parsedUrl.hostname.replace(/^\[|\]$/g, ""))
  ) {
    return null;
  }

  const state = getState();
  const link: Bookmark = {
    id: createId(),
    title: input.title.trim() || getDomain(parsedUrl.toString()),
    url: parsedUrl.toString(),
    description: input.description.trim(),
    thumbnail: input.thumbnail?.trim() || null,
    folderId:
      input.folderId !== null && Number.isInteger(input.folderId)
        ? input.folderId
        : null,
    tags: [],
  };
  const nextState: LinkState = {
    links: [...state.links, link],
  };

  cachedState = nextState;

  if (typeof window !== "undefined") {
    try {
      const staticIds = new Set(bookmarks.map((bookmark) => bookmark.id));
      const storedLinks = nextState.links.filter(
        (item) => !staticIds.has(item.id),
      );
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedLinks));
    } catch {
      // Storage can be unavailable; the in-memory state still updates.
    }

    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return link;
}
