import { EditBookView } from "./edit-book-view";

export const metadata = { title: "Edit book" };

export default async function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditBookView id={id} />;
}
