import BookmarkShell from "@/components/BookmarkShell";
import FolderPageContent from "@/components/FolderPageContent";

export const instant = false;

type FolderPageProps = {
  params: Promise<{ folderId: string }>;
};

export default async function FolderPage({ params }: FolderPageProps) {
  const { folderId } = await params;
  const numericFolderId = Number(folderId);

  return (
    <BookmarkShell
      activeFolderId={
        Number.isInteger(numericFolderId) ? numericFolderId : undefined
      }
    >
      <FolderPageContent folderId={numericFolderId} />
    </BookmarkShell>
  );
}
