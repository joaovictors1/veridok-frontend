import { describe, expect, it } from "vitest";
import { normalize, searchCommands } from "../command-search";
import type { CommandItem } from "../command-search";

const items: CommandItem[] = [
  { id: "page-cases", label: "Casos", group: "Páginas", href: "/admin/cases" },
  { id: "page-users", label: "Usuários", group: "Páginas", href: "/admin/users" },
  { id: "page-reports", label: "Laudos emitidos", group: "Páginas", href: "/admin/reports" },
  {
    id: "case-VD-1042",
    label: "Laudo pericial grafotécnico",
    group: "Casos",
    href: "/admin/cases/VD-1042",
    keywords: ["VD-1042", "Marina Duarte"],
  },
  {
    id: "case-VD-1043",
    label: "Elaboração de quesitos",
    group: "Casos",
    href: "/admin/cases/VD-1043",
    keywords: ["VD-1043", "Marina Duarte"],
  },
];

describe("normalize", () => {
  it("lowercases and strips accents", () => {
    expect(normalize("Perícia Grafotécnica")).toBe("pericia grafotecnica");
  });
});

describe("searchCommands", () => {
  it("matches accent-insensitively on the label", () => {
    expect(searchCommands("pericia", items)[0].label).toBe("Laudo pericial grafotécnico");
  });

  it("ranks an exact keyword first", () => {
    expect(searchCommands("vd-1042", items)[0].id).toBe("case-VD-1042");
  });

  it("returns only pages for an empty query, in the given order", () => {
    const result = searchCommands("", items);
    expect(result.every((i) => i.group === "Páginas")).toBe(true);
    expect(result.map((i) => i.id)).toEqual(["page-cases", "page-users", "page-reports"]);
  });

  it("lists every page for an empty query, even past the default limit", () => {
    const many: CommandItem[] = Array.from({ length: 11 }, (_, i) => ({
      id: `p${i}`,
      label: `Página ${i}`,
      group: "Páginas",
      href: `/p${i}`,
    }));
    expect(searchCommands("", many)).toHaveLength(11);
  });

  it("ranks word starts above substrings and keeps order within a level", () => {
    const list: CommandItem[] = [
      { id: "a", label: "Descasos", group: "Páginas", href: "/a" },
      { id: "b", label: "Meus casos", group: "Páginas", href: "/b" },
      { id: "c", label: "Casos", group: "Páginas", href: "/c" },
    ];
    expect(searchCommands("casos", list).map((i) => i.id)).toEqual(["b", "c", "a"]);
  });

  it("finds by keyword substring (client name) and respects the limit", () => {
    expect(searchCommands("marina", items).map((i) => i.id)).toEqual(["case-VD-1042", "case-VD-1043"]);
    expect(searchCommands("marina", items, 1)).toHaveLength(1);
  });

  it("returns nothing when there is no match", () => {
    expect(searchCommands("zzz", items)).toEqual([]);
  });
});

describe("several words", () => {
  it("needs every word to match, in any order", () => {
    const items = [
      { id: "a", label: "Designar Ana · VD-1041", group: "Ações" as const, href: "/a", keywords: ["VD-1041"] },
      { id: "b", label: "Designar Ana · VD-1048", group: "Ações" as const, href: "/b", keywords: ["VD-1048"] },
    ];
    expect(searchCommands("designar 1041", items).map((i) => i.id)).toEqual(["a"]);
    expect(searchCommands("1048 designar", items).map((i) => i.id)).toEqual(["b"]);
    expect(searchCommands("designar 9999", items)).toEqual([]);
  });
});
