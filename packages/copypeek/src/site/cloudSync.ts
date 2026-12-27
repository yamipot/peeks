import { getPageWindow } from "./vue";

const BROWSE_API_RE = /\/api\/(?:kb\/web\/browses|v3\/member\/browse\/comics)(?:\?|$)/;
const COLLECT_API_RE = /\/api\/v3\/member\/(?:collect\/comics|collects\/comic\/list)(?:\?|$)/;
const COMIC_QUERY_API_RE = /\/api\/v3\/comic2\/([^/?#]+)\/query(?:\?|$)/;

export type CloudBrowseItem = {
  comicPath: string;
  comicTitle: string;
  chapterUuid: string;
  chapterTitle: string;
};

export function isPersonPath(pathname: string): boolean {
  return pathname.startsWith("/web/person/");
}

/**
 * Passively reads CopyManga's own browse, bookshelf, and comic-query responses
 * without issuing any extra requests.
 */
export function watchCloudBrowseResponses(
  onItems: (items: CloudBrowseItem[]) => void,
): void {
  const pageWin = getPageWindow();
  hookXhr(pageWin, onItems);
  hookFetch(pageWin, onItems);
}

function hookXhr(
  pageWin: Window & typeof globalThis,
  onItems: (items: CloudBrowseItem[]) => void,
): void {
  const proto = pageWin.XMLHttpRequest.prototype;
  const origOpen = proto.open;
  const origSend = proto.send;
  const urls = new WeakMap<XMLHttpRequest, string>();

  proto.open = function open(
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) {
    urls.set(this, String(url));
    return (origOpen as (...args: unknown[]) => unknown).call(this, method, url, ...rest);
  };

  proto.send = function send(
    this: XMLHttpRequest,
    body?: Document | XMLHttpRequestBodyInit | null,
  ) {
    const url = urls.get(this) ?? "";
    if (isWatchedUrl(url)) {
      this.addEventListener("load", () => {
        if (this.status === 200) ingest(url, this.responseText, onItems);
      });
    }
    return origSend.call(this, body);
  };
}

function hookFetch(
  pageWin: Window & typeof globalThis,
  onItems: (items: CloudBrowseItem[]) => void,
): void {
  const origFetch = pageWin.fetch.bind(pageWin);
  pageWin.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const response = await origFetch(input, init);
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (response.ok && isWatchedUrl(url)) {
      void response.clone().text().then((text) => ingest(url, text, onItems));
    }
    return response;
  };
}

function isWatchedUrl(url: string): boolean {
  return BROWSE_API_RE.test(url) || COLLECT_API_RE.test(url) || COMIC_QUERY_API_RE.test(url);
}

function ingest(
  url: string,
  text: string,
  onItems: (items: CloudBrowseItem[]) => void,
): void {
  let results: Record<string, unknown> | undefined;
  try {
    results = (JSON.parse(text) as { results?: Record<string, unknown> }).results;
  } catch {
    return;
  }
  if (!results) return;

  const queryMatch = url.match(COMIC_QUERY_API_RE);
  if (queryMatch) {
    const browse = results.browse as
      | {
          path_word?: string;
          comic_name?: string;
          chapter_uuid?: string;
          chapter_id?: string;
          chapter_name?: string;
        }
      | null
      | undefined;
    const comic = results.comic as { name?: string } | undefined;
    const comicPath = browse?.path_word || decodeURIComponent(queryMatch[1] ?? "");
    const chapterUuid = browse?.chapter_uuid || browse?.chapter_id || "";
    if (comicPath && chapterUuid) {
      onItems([
        {
          comicPath,
          comicTitle: (comic?.name || browse?.comic_name || "").trim(),
          chapterUuid,
          chapterTitle: browse?.chapter_name?.trim() ?? "",
        },
      ]);
    }
    return;
  }

  const list = results.list;
  if (!Array.isArray(list)) return;

  const isCollect = COLLECT_API_RE.test(url);
  const items: CloudBrowseItem[] = [];
  for (const row of list as Array<Record<string, unknown>>) {
    const comic = row.comic as { path_word?: string; name?: string } | undefined;
    const comicPath = comic?.path_word;
    if (!comicPath) continue;
    const comicTitle = (comic?.name || "").trim();

    if (isCollect) {
      const last = row.last_browse as
        | {
            last_browse_id?: string;
            last_browse_name?: string;
            chapter_uuid?: string;
            chapter_id?: string;
            chapter_name?: string;
          }
        | null
        | undefined;
      const chapterUuid = last?.last_browse_id || last?.chapter_uuid || last?.chapter_id || "";
      if (!chapterUuid) continue;
      items.push({
        comicPath,
        comicTitle,
        chapterUuid,
        chapterTitle: (last?.last_browse_name || last?.chapter_name || "").trim(),
      });
    } else {
      const chapterUuid = String(row.last_chapter_id || row.last_chapter_uuid || "");
      if (!chapterUuid) continue;
      items.push({
        comicPath,
        comicTitle,
        chapterUuid,
        chapterTitle: String(row.last_chapter_name || "").trim(),
      });
    }
  }

  if (items.length > 0) onItems(items);
}
