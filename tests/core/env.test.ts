import { beforeEach, describe, expect, it, vi } from "vitest";
import { injectStyle } from "../../src/env/style";
import { requestJson } from "../../src/env/gm";
import { createStorage } from "../../src/env/storage";

describe("env adapters", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("parses JSON from GM_xmlhttpRequest responses", async () => {
    const expected = { ok: true, value: 42 };
    vi.stubGlobal("GM_xmlhttpRequest", (options: {
      method: string;
      url: string;
      onload?(response: { status: number; responseText: string }): void;
      onerror?(error: unknown): void;
    }) => {
      expect(options.method).toBe("GET");
      expect(options.url).toBe("https://example.com/data");
      options.onload?.({
        status: 200,
        responseText: JSON.stringify(expected),
      });
    });

    await expect(requestJson<typeof expected>("https://example.com/data")).resolves.toEqual(expected);
  });

  it("round-trips structured values through localStorage fallback", async () => {
    const storage = createStorage(undefined, undefined);
    const payload = {
      nested: { ok: true, ids: [1, 2, 3] },
      label: "env-test",
    };

    await storage.set("payload", payload);

    const serialized = localStorage.getItem("payload");
    expect(serialized).toBe(JSON.stringify(payload));
    expect(await storage.get<typeof payload>("payload")).toEqual(payload);

    await storage.remove("payload");
    expect(localStorage.getItem("payload")).toBeNull();
  });

  it("honors promise-based GM storage helpers", async () => {
    const values = new Map<string, unknown>();
    vi.stubGlobal("GM_getValue", (key: string, defaultValue: unknown) => {
      return Promise.resolve(
        values.has(key) ? values.get(key) : defaultValue ?? null,
      );
    });
    vi.stubGlobal("GM_setValue", (key: string, value: unknown) => {
      values.set(key, value);
      return Promise.resolve();
    });

    const storage = createStorage();

    await storage.set("user", { name: "ccfrank", active: true });
    expect(values.get("user")).toEqual({ name: "ccfrank", active: true });
    expect(await storage.get("user")).toEqual({ name: "ccfrank", active: true });
  });

  it("uses GM_deleteValue for removals when available", async () => {
    const values = new Map<string, unknown>([["user", { name: "ccfrank" }]]);
    vi.stubGlobal("GM_getValue", (key: string, defaultValue: unknown) => {
      return Promise.resolve(values.has(key) ? values.get(key) : defaultValue ?? null);
    });
    vi.stubGlobal("GM_setValue", (key: string, value: unknown) => {
      values.set(key, value);
      return Promise.resolve();
    });
    vi.stubGlobal("GM_deleteValue", (key: string) => {
      values.delete(key);
      return Promise.resolve();
    });

    const storage = createStorage();
    await storage.remove("user");

    expect(values.has("user")).toBe(false);
  });

  it("injects a style element when GM_addStyle is missing", () => {
    const css = ".ccfrank { color: red; }";

    injectStyle(css);

    const styleElement = document.head.querySelector("style");
    expect(styleElement).toBeTruthy();
    expect(styleElement?.textContent).toContain(css);
  });
});
