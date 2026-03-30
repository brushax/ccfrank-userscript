export function debounce<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  waitMs: number,
): (...args: TArgs) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: TArgs) => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      callback(...args);
    }, waitMs);
  };
}

export function normalizeText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function parseYear(input: string): number | null {
  const match = input.match(/\b(19|20)\d{2}\b/);
  if (!match) {
    return null;
  }
  return Number(match[0]);
}

export function extractAuthorToken(input: string): string {
  const cleaned = normalizeText(input.replace(/[,...]/g, " "));
  const tokens = cleaned.split(" ").filter((token) => token.length > 0);
  if (tokens.length <= 1) {
    return cleaned;
  }
  return tokens[1] ?? cleaned;
}

export function hasRankBadgeAfter(anchor: Element): boolean {
  return anchor.nextElementSibling?.classList.contains("ccf-rank") ?? false;
}
