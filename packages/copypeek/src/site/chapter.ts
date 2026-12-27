import {
  decryptChapterImagesFromDocument,
  parseChapterUrl,
  resolveAdjacentChapterUrl,
} from "./protocol";

export type CopyChapter = {
  url: string;
  comicPath: string;
  chapterUuid: string;
  comicTitle: string;
  chapterTitle: string;
  documentTitle: string;
  prevUrl: string | null;
  nextUrl: string | null;
  images: string[];
};

export async function parseChapterDocument(
  doc: Document,
  pageUrl: string,
): Promise<CopyChapter> {
  const identity = parseChapterUrl(pageUrl);
  if (!identity) {
    throw new Error("Not a CopyManga chapter page.");
  }
  const images = await decryptChapterImagesFromDocument(doc);
  if (images.length === 0) {
    throw new Error("Chapter contains no images.");
  }

  const headerText = doc.querySelector("h4.header")?.textContent?.trim() ?? "";
  const slashIndex = headerText.indexOf("/");
  const comicTitle = slashIndex > 0 ? headerText.slice(0, slashIndex).trim() : headerText;
  const chapterTitle = slashIndex > 0
    ? headerText.slice(slashIndex + 1).trim()
    : headerText || identity.chapterUuid;

  return {
    url: identity.href,
    comicPath: identity.comicPath,
    chapterUuid: identity.chapterUuid,
    comicTitle,
    chapterTitle,
    documentTitle: doc.title?.trim() || `${comicTitle} - ${chapterTitle}`,
    prevUrl: resolveAdjacentChapterUrl(
      doc.querySelector<HTMLAnchorElement>(".comicContent-prev:not(.index):not(.list) a"),
      identity.href,
    ),
    nextUrl: resolveAdjacentChapterUrl(
      doc.querySelector<HTMLAnchorElement>(".comicContent-next a"),
      identity.href,
    ),
    images,
  };
}

export async function fetchChapter(
  chapterUrl: string,
  signal?: AbortSignal,
): Promise<CopyChapter> {
  const response = await fetch(chapterUrl, {
    credentials: "include",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to load chapter (${response.status}).`);
  }
  const html = await response.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  return parseChapterDocument(doc, response.url || chapterUrl);
}
