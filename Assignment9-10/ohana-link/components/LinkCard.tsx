import type { BookmarkWithFolder } from "@/lib/bookmarks";
import { getDomain } from "@/lib/url";

type LinkCardProps = {
  link: BookmarkWithFolder;
};

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export default function LinkCard({ link }: LinkCardProps) {
  const domain = getDomain(link.url);
  const initial = link.title.charAt(0).toUpperCase();

  return (
    <article className="card card-hover flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[var(--background)] text-base font-semibold text-[var(--text)]">
            {initial}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold leading-snug">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="body-link"
              >
                {link.title}
              </a>
            </h2>
            <p className="truncate text-sm text-[var(--text-sub)]">{domain}</p>
          </div>
        </div>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${link.title} in a new tab`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] text-[var(--text-sub)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--link)]"
        >
          <ExternalLinkIcon />
        </a>
      </div>

      <p className="text-base leading-[1.6] text-[var(--text-sub)]">
        {link.description}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-2">
        <span className="badge badge-accent">
          {link.folder?.name ?? "No folder"}
        </span>
        {link.tags.map((tag) => (
          <span key={tag} className="badge">
            #{tag}
          </span>
        ))}
      </div>
    </article>
  );
}
