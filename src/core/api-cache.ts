import { createStorage } from "../env/storage";

export const EXPIRES_AFTER = 86_400_000;

const KEY_PREFIX = "CCFrank4dblp_";

const storage = createStorage();

export interface CacheRecord<T> {
  value: T;
  expires: number;
}

export interface CacheBackend {
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  remove(key: string): Promise<void>;
}

function isCacheRecord<T>(input: unknown): input is CacheRecord<T> {
  if (!input || typeof input !== "object") {
    return false;
  }

  const candidate = input as Partial<CacheRecord<T>>;
  return "value" in candidate && typeof candidate.expires === "number";
}

export function createApiCache(backend: CacheBackend = storage) {
  return {
    async getItem<T>(key: string): Promise<T | null> {
      const cacheKey = `${KEY_PREFIX}${key}`;
      const record = await backend.get<unknown>(cacheKey);
      if (!isCacheRecord<T>(record)) {
        return null;
      }
      if (record.expires <= Date.now()) {
        await backend.remove(cacheKey);
        return null;
      }
      return record.value;
    },

    async setItem<T>(key: string, value: T): Promise<void> {
      await backend.set(`${KEY_PREFIX}${key}`, {
        value,
        expires: Date.now() + EXPIRES_AFTER,
      } satisfies CacheRecord<T>);
    },
  };
}

export const apiCache = createApiCache();
