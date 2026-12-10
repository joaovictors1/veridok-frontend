export type CommandGroup = "Ações" | "Páginas" | "Casos" | "Usuários" | "Laudos";

export interface CommandItem {
  id: string;
  label: string;
  group: CommandGroup;
  href: string;
  keywords?: string[];
  hint?: string;
  /**
   * An action instead of a page: runs after a confirmation step inside the palette and returns the
   * message for the toast. Throws with a readable message when it cannot be done.
   */
  run?: () => string;
  /** The confirmation sentence, e.g. "Designar Ana Souza Prado ao caso VD-1048?". */
  confirm?: string;
}

/** Lowercase, accent-free text, so "Perícia" matches "pericia". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** 0 = exact keyword, 1 = start of a label word, 2 = substring of label or keywords, null = no match. */
function rankWord(label: string, keywords: string[], word: string): number | null {
  if (keywords.includes(word)) return 0;
  if (label.split(/[^a-z0-9]+/).some((w) => w.startsWith(word))) return 1;
  if (label.includes(word) || keywords.some((k) => k.includes(word))) return 2;
  return null;
}

/** Every word of the query must match somewhere ("designar 1041"); the item ranks by its weakest word. */
function rank(item: CommandItem, query: string): number | null {
  const label = normalize(item.label);
  const keywords = (item.keywords ?? []).map(normalize);
  let worst = 0;
  for (const word of query.split(/\s+/)) {
    const level = rankWord(label, keywords, word);
    if (level === null) return null;
    worst = Math.max(worst, level);
  }
  return worst;
}

/**
 * Filters and ranks commands for a query. An empty query lists what waits on the visitor (actions), then
 * every page, in the given order (the list scrolls).
 */
export function searchCommands(query: string, items: CommandItem[], limit = 8): CommandItem[] {
  const q = normalize(query).trim();
  if (!q) return [...items.filter((i) => i.group === "Ações"), ...items.filter((i) => i.group === "Páginas")];

  return items
    .map((item, index) => ({ item, index, level: rank(item, q) }))
    .filter((entry): entry is { item: CommandItem; index: number; level: number } => entry.level !== null)
    .sort((a, b) => a.level - b.level || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.item);
}
