const CHAPTER_PATH_RE = /^\/comic\/([^/]+)\/chapter\/([^/?#]+)/;

export type ParsedChapterUrl = {
  origin: string;
  comicPath: string;
  chapterUuid: string;
  href: string;
};

export function parseChapterUrl(rawUrl: string): ParsedChapterUrl | null {
  try {
    const parsed = new URL(rawUrl, window.location.href);
    const match = parsed.pathname.match(CHAPTER_PATH_RE);
    if (!match?.[1] || !match[2]) return null;
    return {
      origin: parsed.origin,
      comicPath: decodeURIComponent(match[1]),
      chapterUuid: decodeURIComponent(match[2]),
      href: parsed.href,
    };
  } catch {
    return null;
  }
}

export function resolveAdjacentChapterUrl(
  anchor: HTMLAnchorElement | null,
  baseUrl: string,
): string | null {
  if (!anchor || anchor.classList.contains("prev-null") || anchor.classList.contains("next-null")) {
    return null;
  }
  const rawHref = anchor.getAttribute("href")?.trim();
  if (!rawHref) return null;
  return parseChapterUrl(new URL(rawHref, baseUrl).href)?.href ?? null;
}

export async function decryptChapterImagesFromDocument(doc: Document): Promise<string[]> {
  const { cct, contentKey } = extractChapterPayload(doc);
  if (contentKey.length <= 16) {
    throw new Error("Invalid chapter image payload.");
  }
  const encoder = new TextEncoder();
  const keyBytes = encoder.encode(cct);
  const ivBytes = encoder.encode(contentKey.slice(0, 16));
  const cipherBytes = hexToBytes(contentKey.slice(16));
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-CBC" },
    false,
    ["decrypt"],
  );
  const plainBuffer = await crypto.subtle.decrypt(
    { name: "AES-CBC", iv: ivBytes },
    cryptoKey,
    cipherBytes,
  );
  const parsed: unknown = JSON.parse(new TextDecoder().decode(plainBuffer));
  if (!Array.isArray(parsed)) {
    throw new Error("Unexpected chapter image list format.");
  }
  return parsed.flatMap((entry) =>
    entry &&
    typeof entry === "object" &&
    "url" in entry &&
    typeof entry.url === "string" &&
    entry.url
      ? [entry.url]
      : [],
  );
}

function extractChapterPayload(doc: Document): { cct: string; contentKey: string } {
  let cct: string | null = null;
  let contentKey: string | null = null;
  for (const script of doc.scripts) {
    if (script.src || !script.textContent) continue;
    if (!cct) {
      const match = script.textContent.match(/\bcct\s*=\s*(['"])([^'"]+)\1/);
      if (match?.[2]) cct = match[2];
    }
    if (!contentKey) {
      const match = script.textContent.match(/\bcontentKey\s*=\s*(['"])([^'"]+)\1/);
      if (match?.[2]) contentKey = match[2];
    }
    if (cct && contentKey) return { cct, contentKey };
  }
  throw new Error("Could not find chapter image payload on this page.");
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  if (hex.length % 2 !== 0) {
    throw new Error("Malformed hex ciphertext.");
  }
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < bytes.length; i += 1) {
    const value = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(value)) {
      throw new Error("Malformed hex ciphertext.");
    }
    bytes[i] = value;
  }
  return bytes;
}
