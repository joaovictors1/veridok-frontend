"use client";

import { useSyncExternalStore } from "react";
import { demoStore, type DemoStore } from "./demo-store";

/**
 * Subscribes the calling component to the demo store and returns it.
 * Read `store.db` / `store.session` during render; every mutation re-renders subscribers.
 */
export function useDemoStore(): DemoStore {
  useSyncExternalStore(demoStore.subscribe, demoStore.getVersion, demoStore.getVersion);
  return demoStore;
}
