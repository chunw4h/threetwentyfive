# Ohana Link

Ohana Link is a small bookmark manager for keeping the links you return to in
one calm, organized place. Save a URL, file it under a folder (or leave it
unfiled), and browse everything from a single dashboard.

This project was built for the Assignment 9–10 course work and follows the
default Next.js visual style: a clean, light, black-and-white interface.

## Purpose

The app answers a simple question: where do I keep the links I actually use?
Instead of scattering bookmarks across browsers, Ohana Link gives each link a
title, description, folder, and optional preview metadata, then presents them
in a clean grid.

## Features

- Browse every saved link on **All Links**, or filter by folder in the sidebar.
- Add a link with the URL, an optional folder, and an automatic Open Graph
  preview (title, description, and thumbnail).
- Save links without a folder using the **No folder** option.
- Create, rename, and delete folders from the sidebar.
- Keep folder IDs stable when renaming, so links stay associated with the
  correct folder.
- Persist folders in the browser with `localStorage` and saved links in
  Supabase.
- Fall back gracefully when a preview cannot be fetched: the URL is still
  saved with the site domain as the title, an empty description, and no
  thumbnail.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, Route Handlers)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)

## Getting started

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Run the production build |
| `pnpm lint` | Run ESLint |

## Project structure

```text
app/
  api/link-preview/route.ts   Server-side Open Graph preview endpoint
  folder/[folderId]/page.tsx  Folder view
  new/page.tsx                Add-link page
  page.tsx                    All Links page
  globals.css                 Design tokens and shared component styles
components/
  BookmarkShell.tsx           Shared header, sidebar, and folder dialogs
  FolderNameModal.tsx         Create/rename folder dialog
  DeleteFolderModal.tsx       Delete confirmation dialog
  Modal.tsx                   Shared accessible dialog shell
  NewLinkForm.tsx             Add-link form and save flow
  LinkCard.tsx                Link card presentation
  ...
lib/
  bookmarks.ts                Types and sample link data
  folder-store.ts             Folder state and localStorage persistence
  link-store.ts               Saved-link state and localStorage persistence
  link-preview.ts             Server-side fetch and Open Graph parsing
  link-preview-client.ts      Client-side preview request helper
  url.ts                      URL validation and SSRF helpers
  hooks.ts                    Shared store subscription hooks
```

## Data storage

Folders live in the browser's `localStorage`; saved links live in a Supabase
`link` table (id, url, title, description, thumbnail_url, folder_id,
created_at). There is no account system yet. The sample links in
`lib/bookmarks.ts` are always available and are merged with the links loaded
from Supabase.

## Link preview API

`POST /api/link-preview` accepts a JSON body:

```json
{ "url": "https://example.com" }
```

It validates that the URL is a public HTTP or HTTPS address, fetches the page
with a timeout, and returns any available Open Graph metadata:

```json
{
  "title": "Example Domain",
  "description": "A short description",
  "thumbnail": "https://example.com/preview.png"
}
```

Missing fields are returned as `null`. Invalid or private URLs receive a
`400` response. If the page cannot be fetched (for example, a `403` or a
timeout), the endpoint returns `null` fields and the client saves the link
with sensible defaults.
