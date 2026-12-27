import type { ChapterInfo } from "@ehpeek/reader/interfaces";
import { createImageListSource } from "@ehpeek/reader/kit/helpers";
import { mountUserscriptReadingView } from "@peeks/shared";
import { fetchChapter, parseChapterDocument, type CopyChapter } from "./site/chapter";
import { parseChapterUrl } from "./site/protocol";

function sanitizeFilePart(value: string): string {
  return value.replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "") || "chapter";
}

function chapterInfo(chapter: CopyChapter): ChapterInfo {
  return {
    title: chapter.chapterTitle || chapter.comicTitle,
    hasPrev: chapter.prevUrl !== null,
    hasNext: chapter.nextUrl !== null,
  };
}

function chapterSource(chapter: CopyChapter) {
  const safeComic = sanitizeFilePart(chapter.comicPath);
  const safeChapter = sanitizeFilePart(chapter.chapterTitle || chapter.chapterUuid);
  return createImageListSource({
    images: chapter.images,
    pageUrl: chapter.url,
    fileName: (pageNum, _url, ext) => `${safeComic}-${safeChapter}-p${pageNum}.${ext}`,
  });
}

async function bootstrap(): Promise<void> {
  if (!parseChapterUrl(window.location.href)) return;

  let current = await parseChapterDocument(document, window.location.href);
  let pending: CopyChapter | null = null;

  await mountUserscriptReadingView("copypeek", {
    source: chapterSource(current),
    preview: false,
    autoOpen: true,
    chapters: {
      initial: chapterInfo(current),
      loadChapter: async (direction, signal) => {
        const targetUrl = direction === "prev" ? current.prevUrl : current.nextUrl;
        if (!targetUrl) return null;
        const loaded = await fetchChapter(targetUrl, signal);
        if (signal?.aborted) return null;
        pending = loaded;
        return { source: chapterSource(loaded), chapter: chapterInfo(loaded) };
      },
      onChapterChanged: () => {
        if (!pending) return;
        current = pending;
        pending = null;
        window.history.replaceState(window.history.state, "", current.url);
        if (current.documentTitle) document.title = current.documentTitle;
      },
    },
  });
}

void bootstrap().catch((error) => {
  console.error("[copypeek] Failed to initialize reader", error);
});
