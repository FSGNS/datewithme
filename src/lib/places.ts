export type PlaceId = "kalinka" | "lipa" | "gorod" | "theater" | "custom";

export const PLACES: {
  id: PlaceId;
  label: string;
  tag: string;
  emoji: string;
}[] = [
  { id: "kalinka", label: "Калинка", tag: "бар", emoji: "🍸" },
  { id: "lipa", label: "Липа", tag: "бар", emoji: "🌿" },
  { id: "gorod", label: "Город", tag: "антикафе", emoji: "☕" },
  { id: "theater", label: "Театр", tag: "культура", emoji: "🎭" },
  { id: "custom", label: "Свой вариант", tag: "пиши сама", emoji: "✨" },
];

export function placeLabel(id: PlaceId, customText?: string): string {
  if (id === "custom") {
    return customText?.trim() ? customText.trim() : "Свой вариант";
  }
  const p = PLACES.find((x) => x.id === id);
  return p ? `${p.label} (${p.tag})` : id;
}