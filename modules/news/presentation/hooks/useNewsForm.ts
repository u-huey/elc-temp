import { ImageAsset,TitleAlign } from "../../domain";

export type NewsFormValues = {
  title: string;
  shortTitle?: string;
  titleAlign: TitleAlign;
  slug: string;
  images: ImageAsset[];
  content: unknown;
  excerpt: string;
  categoryId: string;
  topicLabels: string[];
  isPublished: boolean;
  metaTitle: string;
  metaDescription: string;
  orderIndex: number;
};
