import { GROUPS } from "@/shared/components/rex/home/tile-strip.data";

export const HOME_IMAGES = [
  "/images/home/film-wide-dark.webp",
  "/images/home/o02-start-port-light.webp",
  ...GROUPS.flatMap((group) => group.cards.map(([name]) => `/images/home/o06-tiles/${name}.webp`)),
];
