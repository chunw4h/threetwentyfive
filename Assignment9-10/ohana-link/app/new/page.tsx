import BookmarkShell from "@/components/BookmarkShell";
import NewLinkForm from "@/components/NewLinkForm";

export default function NewLinkPage() {
  return (
    <BookmarkShell>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8">
        <div>
          <h1>Add a new link</h1>
          <p className="mt-2 text-base text-[var(--text-sub)]">
            Save a page to one of your folders.
          </p>
        </div>
        <NewLinkForm />
      </div>
    </BookmarkShell>
  );
}
