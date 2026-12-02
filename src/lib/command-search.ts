export type CommandGroup = "Páginas" | "Casos" | "Usuários" | "Laudos";

export interface CommandItem {
  id: string;
  label: string;
  group: CommandGroup;
  href: string;
  keywords?: string[];
  hint?: string;
}

/** Lowercase, accent-free text, so "Perícia" matches "pericia". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** 0 = exact keyword, 1 = start of a label word, 2 = substring of label or keywords, null = no match. */
function rank(item: CommandItem, query: string): number | null {
  const label = normalize(item.label);
  const keywords = (item.keywords ?? []).map(normalize);
  if (keywords.includes(query)) return 0;
  if (label.split(/[^a-z0-9]+/).some((word) => word.startsWith(query))) return 1;
  if (label.includes(query) || keywords.some((k) => k.includes(query))) return 2;
  return null;
}

/** Filters and ranks commands for a query; an empty query lists every page in the given order (the list scrolls). */
export function searchCommands(query: string, items: CommandItem[], limit = 8): CommandItem[] {
  const q = normalize(query).trim();
  if (!q) return items.filter((i) => i.group === "Páginas");

  return items
    .map((item, index) => ({ item, index, level: rank(item, q) }))
    .filter((entry): entry is { item: CommandItem; index: number; level: number } => entry.level !== null)
    .sort((a, b) => a.level - b.level || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.item);
}
