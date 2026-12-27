import { TitleAlign } from "../../domain";

export type PageFormValues = {
  title: string;
  shortTitle?: string;
  titleAlign: TitleAlign;
  slug: string;
  content: unknown;
  isPublished: boolean;
  orderIndex: number;
  metaTitle: string;
  metaDescription: string;
};
