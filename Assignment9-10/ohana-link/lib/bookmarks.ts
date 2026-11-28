export type Folder = {
  id: number;
  name: string;
};

export type Bookmark = {
  id: string;
  title: string;
  url: string;
  description: string;
  thumbnail: string | null;
  folderId: number | null;
  tags: string[];
};

export type BookmarkWithFolder = Bookmark & {
  folder: Folder | null;
};

export type LinkPreview = {
  title: string | null;
  description: string | null;
  thumbnail: string | null;
};

export const folders: Folder[] = [
  { id: 1, name: "Design" },
  { id: 2, name: "Development" },
  { id: 3, name: "AI" },
  { id: 4, name: "Reading" },
  { id: 5, name: "Inspiration" },
];

const staticBookmarks: Array<Omit<Bookmark, "thumbnail">> = [
  {
    id: "figma",
    title: "Figma",
    url: "https://www.figma.com",
    description:
      "A collaborative canvas for designing, prototyping, and shipping interfaces with your team.",
    folderId: 1,
    tags: ["UI", "Prototyping"],
  },
  {
    id: "dribbble",
    title: "Dribbble",
    url: "https://dribbble.com",
    description:
      "Discover a steady stream of visual inspiration from designers around the world.",
    folderId: 1,
    tags: ["Inspiration", "Portfolio"],
  },
  {
    id: "github",
    title: "GitHub",
    url: "https://github.com",
    description:
      "Host repositories, review code, and collaborate on projects of every size.",
    folderId: 2,
    tags: ["Git", "Open Source"],
  },
  {
    id: "mdn",
    title: "MDN Web Docs",
    url: "https://developer.mozilla.org",
    description:
      "The reference library for web standards, APIs, and browser compatibility.",
    folderId: 2,
    tags: ["Docs", "Web"],
  },
  {
    id: "linear",
    title: "Linear",
    url: "https://linear.app",
    description:
      "A purpose-built tool for planning and building products with your team.",
    folderId: 2,
    tags: ["Issues", "Product"],
  },
  {
    id: "openai",
    title: "OpenAI",
    url: "https://openai.com",
    description:
      "Research, models, and tools for building with artificial intelligence.",
    folderId: 3,
    tags: ["LLM", "Research"],
  },
  {
    id: "anthropic",
    title: "Anthropic",
    url: "https://www.anthropic.com",
    description:
      "AI research and products focused on building reliable, interpretable systems.",
    folderId: 3,
    tags: ["Claude", "Safety"],
  },
  {
    id: "smashing",
    title: "Smashing Magazine",
    url: "https://www.smashingmagazine.com",
    description:
      "Practical articles and books for designers and front-end developers.",
    folderId: 4,
    tags: ["Frontend", "Articles"],
  },
  {
    id: "awwwards",
    title: "Awwwards",
    url: "https://www.awwwards.com",
    description:
      "A showcase of the web's most creative and technically ambitious sites.",
    folderId: 5,
    tags: ["Web Design", "Awards"],
  },
];

export const bookmarks: Bookmark[] = staticBookmarks.map((bookmark) => ({
  ...bookmark,
  thumbnail: null,
}));

export function getBookmarksWithFolders(
  linkList: Bookmark[] = bookmarks,
  folderList: Folder[] = folders,
): BookmarkWithFolder[] {
  const folderById = new Map(folderList.map((folder) => [folder.id, folder]));

  return linkList.map((bookmark) => ({
    ...bookmark,
    folder:
      bookmark.folderId === null
        ? null
        : (folderById.get(bookmark.folderId) ?? null),
  }));
}
