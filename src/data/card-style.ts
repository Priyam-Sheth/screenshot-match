import type { Story } from "./scenarios";

export const cardStyles = ["Black", "Desert Gold", "Pearl"] as const;
export type CardStyle = (typeof cardStyles)[number];
export const defaultCardStyle = (story: Story): CardStyle =>
  story === "farah" ? "Desert Gold" : "Black";
