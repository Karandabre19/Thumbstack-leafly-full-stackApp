export const BOOK_STATUSES = ["want-to-read", "reading", "completed"] as const;

export type BookStatus = (typeof BOOK_STATUSES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  pdfUrl?: string;
  notes?: string;
  tags: string[];
  status: BookStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookFilters {
  status?: BookStatus;
  tag?: string;
  q?: string;
}

export interface BookListResponse {
  items: Book[];
  total: number;
}

export interface BookStats {
  total: number;
  reading: number;
  completed: number;
  wantToRead: number;
}
