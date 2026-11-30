import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { routerPush, setPathname } from "./src/test/next-mocks";

afterEach(() => {
  cleanup();
  routerPush.mockReset();
  setPathname("/");
  if (typeof localStorage !== "undefined") localStorage.clear();
});
