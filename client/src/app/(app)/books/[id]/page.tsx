import { BookDetailView } from "./book-detail-view";

export const metadata = { title: "Book" };

/** `params` is a Promise in Next 16; the synchronous form is gone. */
export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BookDetailView id={id} />;
}
