import type { ChapterInfo } from "@ehpeek/reader/interfaces";
import { createImageListSource } from "@ehpeek/reader/kit/helpers";
import { mountUserscriptReadingView, readGmJson, writeGmJson } from "@peeks/shared";
import { getLocalComicHistory, saveLocalComicHistory, syncCloudHistory } from "./history";
import {
  loadCopyPeekSettings,
  mountCopyPeekSettings,
  resolveOtherReaderDomain,
} from "./settings";
import { fetchChapter, parseChapterDocument, type CopyChapter } from "./site/chapter";
import { isPersonPath, watchCloudBrowseResponses } from "./site/cloudSync";
import { mountComicPage } from "./site/comicPage";
import { watchH5Notice } from "./site/h5Notice";
import { mountH5RecordPage } from "./site/h5RecordPage";
import {
  buildPcChapterUrl,
  isH5BrowseHistoryPath,
  isH5ChapterPath,
  isH5Path,
  parseChapterUrl,
  parseComicUrl,
  type ParsedComicUrl,
} from "./site/protocol";
import { watchRouteChanges } from "./site/vue";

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

function injectChapterReader(): void {
  void (async () => {
    let current = await parseChapterDocument(document, window.location.href);
    let pending: { chapter: CopyChapter; direction: "prev" | "next" } | null = null;
    const saved = await getLocalComicHistory(current.comicPath);
    const resumedPage = saved?.chapterUuid === current.chapterUuid && saved.pageNum ? saved.pageNum : 1;

    const recordProgress = (chapter: CopyChapter, pageNum: number) => {
      void saveLocalComicHistory(chapter.comicPath, {
        comicTitle: chapter.comicTitle,
        chapterUuid: chapter.chapterUuid,
        chapterTitle: chapter.chapterTitle,
        pageNum,
        totalPages: chapter.images.length,
      });
    };
    recordProgress(current, resumedPage);

    await mountUserscriptReadingView("copypeek", {
      source: chapterSource(current),
      preview: false,
      autoOpen: true,
      tapEndToExit: false,
      initialProgress: resumedPage,
      onProgress: (page) => {
        if (page.pageNum) recordProgress(current, page.pageNum);
      },
      onEnd: () => {
        recordProgress(current, current.images.length);
      },
      chapters: {
        initial: chapterInfo(current),
        loadChapter: async (direction, signal) => {
          const targetUrl = direction === "prev" ? current.prevUrl : current.nextUrl;
          if (!targetUrl) return null;
          const loaded = await fetchChapter(targetUrl, signal);
          if (signal?.aborted) return null;
          pending = { chapter: loaded, direction };
          return { source: chapterSource(loaded), chapter: chapterInfo(loaded) };
        },
        onChapterChanged: () => {
          if (!pending) return;
          const { chapter, direction } = pending;
          current = chapter;
          pending = null;
          window.history.replaceState(window.history.state, "", current.url);
          if (current.documentTitle) document.title = current.documentTitle;
          recordProgress(current, direction === "prev" ? current.images.length : 1);
        },
      },
    });
  })().catch((error) => {
    console.error("[copypeek] Failed to initialize chapter reader", error);
  });
}

function injectComicPage(
  comic: ParsedComicUrl,
  onH5OpenChapter?: (chapterUuid: string) => boolean,
): { refresh: () => void; dispose: () => void } {
  const page = mountComicPage(comic, { onH5OpenChapter });
  const refresh = () => {
    void getLocalComicHistory(comic.comicPath).then((progress) => page.setProgress(progress));
  };
  const refreshOnReturn = () => window.setTimeout(refresh, 200);
  const onVisibility = () => {
    if (document.visibilityState === "visible") refreshOnReturn();
  };

  refresh();
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("focus", refreshOnReturn);
  window.addEventListener("pageshow", refreshOnReturn);

  return {
    refresh,
    dispose: () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", refreshOnReturn);
      window.removeEventListener("pageshow", refreshOnReturn);
      page.dispose();
    },
  };
}

function mountH5ChapterTip(): () => void {
  const host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial;
      position: fixed;
      left: 16px;
      right: 66px;
      bottom: 16px;
      z-index: 2147483625;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
    }
    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 12px;
      border: 1px solid rgba(0, 0, 0, 0.1);
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
      color: #1d1d1f;
      font-size: 12px;
      line-height: 1.4;
    }
    button {
      flex: none;
      width: 22px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.08);
      color: #1d1d1f;
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
    }
  `;

  const bar = document.createElement("div");
  bar.className = "bar";

  const text = document.createElement("span");
  text.textContent = "CopyPeek 不支持 H5 阅读，请在浏览器切换为「请求桌面网站」";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", () => host.remove());

  bar.append(text, closeBtn);
  shadow.append(style, bar);
  document.body.append(host);

  return () => host.remove();
}

function whenDomReady(run: () => void): void {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
}

const SEEN_H5_NOTICE_KEY = "copypeek:seen-h5-notice";

let activeComicPath: string | null = null;
let refreshActiveComic: (() => void) | null = null;

// Install passive XHR/fetch sniffing at document-start before /web/person/* or /h5/* fires initial requests.
if (isPersonPath(window.location.pathname) || isH5Path(window.location.pathname)) {
  watchCloudBrowseResponses((items) => {
    void syncCloudHistory(items).then((updated) => {
      if (activeComicPath && updated.includes(activeComicPath)) {
        refreshActiveComic?.();
      }
    });
  });
}

whenDomReady(() => {
  void (async () => {
    let settings = await loadCopyPeekSettings();
    let readerMounted = false;
    let checkH5Notice: (() => void) | null = null;

    const startReader = () => {
      if (readerMounted) return;
      readerMounted = true;
      injectChapterReader();
    };

    mountCopyPeekSettings(
      settings,
      (next, prev) => {
        settings = next;
        if (next.hideH5Notice && !prev.hideH5Notice) {
          checkH5Notice?.();
        }
        if (parseChapterUrl(window.location.href) && next.readerEnabled && !prev.readerEnabled) {
          startReader();
        }
      },
      () => refreshActiveComic?.(),
    );

    if (isH5Path(window.location.pathname)) {
      let seenNotice = await readGmJson<string>(SEEN_H5_NOTICE_KEY, "");
      const noticeController = watchH5Notice({
        shouldAutoDismiss: (text) => settings.hideH5Notice && text === seenNotice,
        onUserDismiss: (text) => {
          seenNotice = text;
          void writeGmJson(SEEN_H5_NOTICE_KEY, text);
        },
      });
      checkH5Notice = noticeController.check;

      let activeKey: string | null = null;
      let disposeActive: (() => void) | null = null;

      const openChapterInOtherDomain = (comicPath: string, chapterUuid: string): boolean => {
        if (!settings.h5OpenInOtherDomain) return false;
        const targetDomain = resolveOtherReaderDomain(settings.readerDomains, window.location.host);
        if (!targetDomain) return false;
        window.open(buildPcChapterUrl(targetDomain, comicPath, chapterUuid), "_blank", "noopener");
        return true;
      };

      const syncH5 = () => {
        if (isH5ChapterPath(window.location.pathname)) {
          if (activeKey === "h5-chapter") return;
          disposeActive?.();
          activeComicPath = null;
          refreshActiveComic = null;
          activeKey = "h5-chapter";
          disposeActive = mountH5ChapterTip();
          return;
        }

        if (isH5BrowseHistoryPath(window.location.pathname)) {
          if (activeKey === "h5-record") return;
          disposeActive?.();
          activeComicPath = null;
          refreshActiveComic = null;
          activeKey = "h5-record";
          disposeActive = mountH5RecordPage();
          return;
        }

        const comic = parseComicUrl(window.location.href);
        const nextKey = comic ? `h5-comic:${comic.comicPath}` : null;
        if (nextKey === activeKey) return;
        disposeActive?.();
        activeKey = nextKey;
        if (comic) {
          const handle = injectComicPage(comic, (chapterUuid) =>
            openChapterInOtherDomain(comic.comicPath, chapterUuid),
          );
          activeComicPath = comic.comicPath;
          refreshActiveComic = handle.refresh;
          disposeActive = handle.dispose;
        } else {
          activeComicPath = null;
          refreshActiveComic = null;
          disposeActive = null;
        }
      };

      syncH5();
      watchRouteChanges(syncH5);
      return;
    }

    if (parseChapterUrl(window.location.href)) {
      if (settings.readerEnabled) startReader();
      return;
    }

    const comic = parseComicUrl(window.location.href);
    if (comic) {
      const handle = injectComicPage(comic);
      activeComicPath = comic.comicPath;
      refreshActiveComic = handle.refresh;
    }
  })().catch((error) => {
    console.error("[copypeek] Failed to initialize", error);
  });
});
