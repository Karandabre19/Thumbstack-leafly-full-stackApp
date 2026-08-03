import { BookDetailView } from "./book-detail-view";

export const metadata = { title: "Book" };

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BookDetailView id={id} />;
}
