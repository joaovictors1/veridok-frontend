"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { ApiError } from "./request";

export interface Resource<T> {
  data?: T;
  error?: ApiError;
}

interface Entry {
  state: Resource<unknown>;
  loading?: Promise<void>;
  listeners: Set<() => void>;
}

const EMPTY: Resource<never> = {};

/** Data read from the API, shared by every component that shows it and read again whenever a screen opens. */
export class ResourceCache {
  private entries = new Map<string, Entry>();

  constructor(private readonly read: (path: string) => Promise<unknown>) {}

  state(path: string): Resource<unknown> {
    return this.entries.get(path)?.state ?? EMPTY;
  }

  subscribe(path: string, listener: () => void): () => void {
    const { listeners } = this.entry(path);
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  load(path: string): Promise<void> {
    const entry = this.entry(path);
    return entry.loading ?? this.start(path, entry);
  }

  /** After a change: reads again what is on screen under these paths and forgets the rest. */
  async refresh(...prefixes: string[]): Promise<void> {
    const affected = [...this.entries].filter(([path]) => prefixes.some((prefix) => path.startsWith(prefix)));
    await Promise.all(
      affected.map(([path, entry]) => {
        if (entry.listeners.size) return this.start(path, entry);
        this.entries.delete(path);
      }),
    );
  }

  private start(path: string, entry: Entry): Promise<void> {
    const settle = (state: Resource<unknown>) => {
      // A newer read started meanwhile: its answer is the one that counts.
      if (entry.loading !== loading) return;
      entry.loading = undefined;
      entry.state = state;
      entry.listeners.forEach((listener) => listener());
    };
    const loading: Promise<void> = this.read(path).then(
      (data) => settle({ data }),
      (error: ApiError) => settle({ data: entry.state.data, error }),
    );
    entry.loading = loading;
    return loading;
  }

  private entry(path: string): Entry {
    let entry = this.entries.get(path);
    if (!entry) this.entries.set(path, (entry = { state: EMPTY, listeners: new Set() }));
    return entry;
  }
}

/** Subscribes to a path of the cache; pass null while there is nothing to read. */
export function useResource<T>(cache: ResourceCache, path: string | null): Resource<T> {
  const subscribe = useCallback(
    (listener: () => void) => (path ? cache.subscribe(path, listener) : () => {}),
    [cache, path],
  );
  const snapshot = () => (path ? cache.state(path) : EMPTY);
  useEffect(() => {
    if (path) void cache.load(path);
  }, [cache, path]);
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY) as Resource<T>;
}
