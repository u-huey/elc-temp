// Kiểu dữ liệu menu của khung public mới (giao diện Rex, elc-temp#115). Dữ liệu thật dựng ở shared/lib/rex-menu-data.ts.
type MenuLink = { label: string; href: string }
type MenuColumn = { heading: string; big?: boolean; links: MenuLink[] }
export type MenuGroup = { label: string; href: string; columns?: MenuColumn[] }
