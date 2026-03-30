import { monkeyWindow } from "vite-plugin-monkey/dist/client";

type GMValueGetter = typeof monkeyWindow.GM_getValue;
type GMValueSetter = typeof monkeyWindow.GM_setValue;
type GMValueDeleter = typeof monkeyWindow.GM_deleteValue;

export type StorageValue =
  | string
  | number
  | boolean
  | Record<string, unknown>
  | Array<unknown>
  | null;

const serializeValue = (value: StorageValue): string => JSON.stringify(value);

const deserializeValue = <T>(entry: string | null): T | null => {
  if (entry === null) {
    return null;
  }

  try {
    return JSON.parse(entry) as T;
  } catch {
    return entry as unknown as T;
  }
};

export function createStorage(
  getValue: GMValueGetter | undefined = monkeyWindow.GM_getValue,
  setValue: GMValueSetter | undefined = monkeyWindow.GM_setValue,
  deleteValue: GMValueDeleter | undefined = monkeyWindow.GM_deleteValue,
) {
  const hasGMGet = typeof getValue === "function";
  const hasGMSet = typeof setValue === "function";
  const hasGMDelete = typeof deleteValue === "function";

  return {
    async get<T = string>(key: string): Promise<T | null> {
      if (hasGMGet) {
        const value = await getValue!(key, null);
        return value === undefined ? null : (value as T);
      }

      return deserializeValue<T>(globalThis.localStorage.getItem(key));
    },

    async set(key: string, value: StorageValue): Promise<void> {
      if (hasGMSet) {
        await setValue!(key, value);
        return;
      }

      globalThis.localStorage.setItem(key, serializeValue(value));
    },

    async remove(key: string): Promise<void> {
      if (hasGMDelete) {
        await deleteValue!(key);
        return;
      }

      globalThis.localStorage.removeItem(key);
    },
  };
}
