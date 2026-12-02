import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { routerPush, setPathname } from "./src/test/next-mocks";

// Test-only, global to every DOM test file: happy-dom rejects `Animation.finished` when motion cancels a WAAPI animation on unmount (an unhandled
// AbortError that real browsers swallow). Without `animate`, motion falls back to its JS timeline.
if (typeof Element !== "undefined") Reflect.deleteProperty(Element.prototype, "animate");

afterEach(() => {
  cleanup();
  routerPush.mockReset();
  setPathname("/");
  if (typeof localStorage !== "undefined") localStorage.clear();
});
