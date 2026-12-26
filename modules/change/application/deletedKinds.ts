export const DELETED_KINDS = {
  brand: { api: "brands", list: "/admin/brands", listLabel: "Thương hiệu", noun: "thương hiệu" },
  attribute_definition: { api: "attribute-definitions", list: "/admin/attribute-definitions", listLabel: "Thuộc tính", noun: "thuộc tính" },
  product_line: { api: "product-lines", list: "/admin/product-lines", listLabel: "Dòng sản phẩm", noun: "dòng sản phẩm" },
  page: { api: "pages", list: "/admin/pages", listLabel: "Trang tĩnh", noun: "trang tĩnh" },
  service: { api: "services", list: "/admin/services", listLabel: "Dịch vụ", noun: "dịch vụ" },
  hp_page: { api: "hp-pages", list: "/admin/hp-pages", listLabel: "Trang công suất", noun: "trang công suất" },
  news: { api: "news", list: "/admin/news", listLabel: "Tin tức", noun: "bài tin tức" },
  project: { api: "projects", list: "/admin/projects", listLabel: "Dự án", noun: "dự án" },
};

export type DeletedKind = keyof typeof DELETED_KINDS;

export type DeletedRow = { id: string; name: string; deletedAt: string };
