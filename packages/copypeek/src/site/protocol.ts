const CHAPTER_PATH_RE = /^\/comic\/([^/]+)\/chapter\/([^/?#]+)/;
const COMIC_PATH_RE = /^\/comic\/([^/?#]+)\/?$/;
const H5_COMIC_PATH_RE = /^\/h5\/details\/(?:comic|1)\/([^/?#]+)\/?$/;
const H5_CHAPTER_PATH_RE = /^\/h5\/comicContent\/[^/]+\/[^/?#]+\/?$/;

export type SiteMode = "pc" | "h5";

export type ParsedComicUrl = {
  mode: SiteMode;
  origin: string;
  comicPath: string;
  href: string;
};

export type ParsedChapterUrl = {
  origin: string;
  comicPath: string;
  chapterUuid: string;
  href: string;
};

export function isH5Path(pathname: string): boolean {
  return pathname === "/h5" || pathname.startsWith("/h5/");
}

export function isH5ChapterPath(pathname: string): boolean {
  return H5_CHAPTER_PATH_RE.test(pathname);
}

export function isH5BrowseHistoryPath(pathname: string): boolean {
  return pathname === "/h5/personal/personalRecord" || pathname === "/h5/personal/personalRecord/";
}

export function getBrowseHistoryPath(pathname: string): string {
  return isH5Path(pathname) ? "/h5/personal/personalRecord" : "/web/person/liulan";
}

export function parseComicUrl(rawUrl: string): ParsedComicUrl | null {
  const parsed = new URL(rawUrl, window.location.href);
  const pc = parsed.pathname.match(COMIC_PATH_RE);
  if (pc?.[1]) {
    return { mode: "pc", origin: parsed.origin, comicPath: decodeURIComponent(pc[1]), href: parsed.href };
  }
  const h5 = parsed.pathname.match(H5_COMIC_PATH_RE);
  if (h5?.[1]) {
    return { mode: "h5", origin: parsed.origin, comicPath: decodeURIComponent(h5[1]), href: parsed.href };
  }
  return null;
}

export function parseChapterUrl(rawUrl: string): ParsedChapterUrl | null {
  const parsed = new URL(rawUrl, window.location.href);
  const match = parsed.pathname.match(CHAPTER_PATH_RE);
  if (!match?.[1] || !match[2]) return null;
  return {
    origin: parsed.origin,
    comicPath: decodeURIComponent(match[1]),
    chapterUuid: decodeURIComponent(match[2]),
    href: parsed.href,
  };
}

export function buildPcChapterUrl(
  targetDomain: string,
  comicPath: string,
  chapterUuid: string,
): string {
  return `https://${targetDomain}/comic/${encodeURIComponent(comicPath)}/chapter/${encodeURIComponent(chapterUuid)}`;
}

export function resolveAdjacentChapterUrl(
  anchor: HTMLAnchorElement | null,
  baseUrl: string,
): string | null {
  if (!anchor || anchor.classList.contains("prev-null") || anchor.classList.contains("next-null")) {
    return null;
  }
  const rawHref = anchor.getAttribute("href")?.trim();
  return rawHref ? parseChapterUrl(new URL(rawHref, baseUrl).href)?.href ?? null : null;
}

export async function decryptChapterImagesFromDocument(doc: Document): Promise<string[]> {
  const { cct, contentKey } = extractChapterPayload(doc);
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(cct),
    { name: "AES-CBC" },
    false,
    ["decrypt"],
  );
  const plainBuffer = await crypto.subtle.decrypt(
    { name: "AES-CBC", iv: encoder.encode(contentKey.slice(0, 16)) },
    cryptoKey,
    hexToBytes(contentKey.slice(16)),
  );
  const parsed = JSON.parse(new TextDecoder().decode(plainBuffer)) as Array<{ url?: string }>;
  return parsed.map((entry) => entry.url).filter((url): url is string => Boolean(url));
}

function extractChapterPayload(doc: Document): { cct: string; contentKey: string } {
  let cct = "";
  let contentKey = "";
  for (const script of doc.scripts) {
    if (script.src || !script.textContent) continue;
    cct ||= script.textContent.match(/\bcct\s*=\s*(['"])([^'"]+)\1/)?.[2] ?? "";
    contentKey ||= script.textContent.match(/\bcontentKey\s*=\s*(['"])([^'"]+)\1/)?.[2] ?? "";
    if (cct && contentKey) return { cct, contentKey };
  }
  throw new Error("Could not find chapter image payload on this page.");
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
