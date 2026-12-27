import { describe, expect, it, vi } from "vitest";
import { ResourceCache } from "../resources";

describe("ResourceCache", () => {
  it("shares one read between components that open together", async () => {
    const read = vi.fn(async () => "a");
    const cache = new ResourceCache(read);
    await Promise.all([cache.load("cases"), cache.load("cases")]);
    expect(read).toHaveBeenCalledTimes(1);
    expect(cache.state("cases")).toEqual({ data: "a" });
  });

  it("after a change, an answer that was already on its way does not win", async () => {
    const answers: ((value: string) => void)[] = [];
    const cache = new ResourceCache(() => new Promise((resolve) => answers.push(resolve)));
    cache.subscribe("cases", () => {});
    const old = cache.load("cases");
    const fresh = cache.refresh("cases");
    answers[1]("novo");
    await fresh;
    answers[0]("velho");
    await old;
    expect(cache.state("cases")).toEqual({ data: "novo" });
  });

  it("keeps what is on screen when a new read fails", async () => {
    const read = vi.fn().mockResolvedValueOnce("a").mockRejectedValueOnce(new Error("offline"));
    const cache = new ResourceCache(read);
    await cache.load("cases");
    await cache.load("cases");
    expect(cache.state("cases")).toMatchObject({ data: "a", error: { message: "offline" } });
  });
});
