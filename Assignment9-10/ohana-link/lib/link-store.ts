import { createClient } from "@/utils/supabase/client";
import { bookmarks, type Bookmark } from "./bookmarks";

type LinkRow = {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  folder_id: number | null;
  created_at: string;
};

let cachedLinks: Bookmark[] = bookmarks;
const listeners = new Set<() => void>();
let loadStarted = false;

function notify() {
  listeners.forEach((listener) => listener());
}

function toBookmark(row: LinkRow): Bookmark {
  return {
    id: String(row.id),
    title: row.title ?? "",
    url: row.url,
    description: row.description ?? "",
    thumbnail: row.thumbnail_url,
    folderId: row.folder_id,
    tags: [],
  };
}

async function loadLinks() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("link")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load links:", error.message);
    loadStarted = false;
    return;
  }

  cachedLinks = [...bookmarks, ...(data ?? []).map(toBookmark)];
  notify();
}

export function subscribeLinks(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  listeners.add(onStoreChange);

  if (!loadStarted) {
    loadStarted = true;
    void loadLinks();
  }

  return () => {
    listeners.delete(onStoreChange);
  };
}

export function getLinksSnapshot(): Bookmark[] {
  return cachedLinks;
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

export async function addLink(input: NewLinkInput): Promise<Bookmark | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("link")
    .insert({
      url: input.url,
      title: input.title,
      description: input.description,
      thumbnail_url: input.thumbnail,
      folder_id: input.folderId,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save link:", error.message);
    return null;
  }

  const bookmark = toBookmark(data);
  cachedLinks = [...cachedLinks, bookmark];
  notify();
  return bookmark;
}
