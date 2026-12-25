export type ProjectTypeFormValues = {
  name: string;
  slug: string;
  image?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isFeatured?: boolean;
  orderIndex?: number;
  content?: unknown;
  categoryIds?: string[];
};
