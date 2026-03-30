import { monkeyWindow } from "vite-plugin-monkey/dist/client";

export async function requestJson<T>(url: string): Promise<T> {
  const request = monkeyWindow.GM_xmlhttpRequest;

  if (typeof request !== "function") {
    throw new Error("GM_xmlhttpRequest is not available");
  }

  return new Promise<T>((resolve, reject) => {
    request({
      method: "GET",
      url,
      onload(response) {
        if (response.status >= 200 && response.status < 300) {
          try {
            resolve(JSON.parse(response.responseText) as T);
          } catch (error) {
            reject(
              error instanceof Error ? error : new Error("Failed to parse JSON"),
            );
          }
        } else {
          reject(new Error(`Request failed with status ${response.status}`));
        }
      },
      onerror(error) {
        reject(error ?? new Error("GM_xmlhttpRequest error"));
      },
    });
  });
}
