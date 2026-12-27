import { Phone } from "lucide-react";
import { SiFacebook, SiGmail, SiMessenger, SiTiktok, SiYoutube, SiZalo } from "@icons-pack/react-simple-icons";

const BRANDS = {
  zalo: SiZalo,
  messenger: SiMessenger,
  facebook: SiFacebook,
  youtube: SiYoutube,
  tiktok: SiTiktok,
  email: SiGmail,
};

export type BrandName = keyof typeof BRANDS;

export const isBrand = (type: string): type is BrandName => Object.hasOwn(BRANDS, type);

export function BrandIcon({ name, colored = false, ...props }: { name: BrandName; colored?: boolean } & Omit<React.ComponentProps<typeof SiZalo>, "color" | "title">) {
  const Logo = BRANDS[name];
  return <Logo aria-hidden title="" color={colored && name !== "tiktok" ? "default" : "currentColor"} {...props} />;
}

export function CallTile({ round = false }: { round?: boolean }) {
  return (
    <span aria-hidden className={round ? "call-tile call-tile--round" : "call-tile"}>
      <Phone strokeWidth={2} />
    </span>
  );
}
