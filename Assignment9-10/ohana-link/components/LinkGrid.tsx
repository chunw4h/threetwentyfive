import type { BookmarkWithFolder } from "@/lib/bookmarks";
import LinkCard from "./LinkCard";

type LinkGridProps = {
  links: BookmarkWithFolder[];
};

export default function LinkGrid({ links }: LinkGridProps) {
  return (
    <ul
      aria-label="Saved links"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard link={link} />
        </li>
      ))}
    </ul>
  );
}
