import "server-only";

/**
 * Wraps `fetch` with retry/backoff for Webflow's Data API v2, which rate
 * limits per-token and responds 429 with a `Retry-After` header when
 * exceeded. Also retries transient 5xx once, since a mid-pagination failure
 * shouldn't abort an entire site sync.
 */
const MAX_RETRIES = 5;
const BASE_DELAY_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class WebflowApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = "WebflowApiError";
  }
}

export async function fetchWithBackoff(url: string, init: RequestInit): Promise<Response> {
  let attempt = 0;
  for (;;) {
    const response = await fetch(url, init);

    if (response.status === 429 || response.status >= 500) {
      if (attempt >= MAX_RETRIES) {
        const body = await response.text().catch(() => undefined);
        throw new WebflowApiError(
          `Webflow API request failed after ${attempt} retries: ${response.status}`,
          response.status,
          body
        );
      }
      const retryAfterHeader = response.headers.get("retry-after");
      const retryAfterMs = retryAfterHeader ? Number(retryAfterHeader) * 1000 : NaN;
      const backoffMs = Number.isFinite(retryAfterMs)
        ? retryAfterMs
        : BASE_DELAY_MS * 2 ** attempt + Math.random() * 250;
      await sleep(backoffMs);
      attempt += 1;
      continue;
    }

    return response;
  }
}
