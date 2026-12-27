import type { ParsedComicUrl } from "./protocol";
import { getPageWindow, getVueInstance } from "./vue";

const STYLE_ID = "copypeek-comic-page-style";
const CONTINUE_ATTR = "data-copypeek-continue";
const CURRENT_CHAPTER_ATTR = "data-copypeek-current-chapter";
const CHAPTERS_PER_PAGE = 50;

const COMIC_PAGE_CSS = `
a[${CONTINUE_ATTR}="true"] {
  background: #2f7d4b !important;
  border-color: #2f7d4b !important;
  color: #fff !important;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
a[${CONTINUE_ATTR}="true"]:hover {
  background: #25663c !important;
  border-color: #25663c !important;
}
a[${CURRENT_CHAPTER_ATTR}="true"] li {
  border-color: #2f7d4b !important;
  background: rgba(47, 125, 75, 0.14) !important;
  color: #1f5c35 !important;
  font-weight: 700 !important;
}
`;

export type ComicPageProgress = {
  chapterUuid: string;
  chapterTitle: string;
  pageNum: number | null;
  totalPages: number | null;
};

export type ComicPageOptions = {
  onH5OpenChapter?: (chapterUuid: string) => boolean;
};

export type ComicPageHandle = {
  setProgress: (progress: ComicPageProgress | null) => void;
  dispose: () => void;
};

export function mountComicPage(
  comic: ParsedComicUrl,
  options: ComicPageOptions = {},
): ComicPageHandle {
  return comic.mode === "h5"
    ? mountH5ComicPage(comic.comicPath, options)
    : mountPcComicPage();
}

// ---------------------------------------------------------------------------
// PC comic detail page (/comic/:slug)
// ---------------------------------------------------------------------------

function mountPcComicPage(): ComicPageHandle {
  injectComicPageStyle();

  let activeProgress: ComicPageProgress | null = null;
  const pagedByPane = new WeakMap<Element, string>();

  const readBtn = document.querySelector<HTMLAnchorElement>("a.comicParticulars-botton");
  readBtn?.addEventListener("click", (event) => {
    if (!activeProgress || readBtn.getAttribute(CONTINUE_ATTR) !== "true") return;
    const targetLink = findChapterLinkInDom(activeProgress.chapterUuid);
    if (!targetLink) return;
    event.preventDefault();
    targetLink.click();
  });

  const observer = new MutationObserver(() => renderProgress());
  const renderProgress = () => {
    if (!activeProgress) return;
    const { chapterUuid } = activeProgress;
    const matchedLink = highlightCurrentChapter(chapterUuid);
    if (readBtn && matchedLink) {
      updateReadButton(readBtn, activeProgress, matchedLink);
    }
    revealChapterInActivePanes(chapterUuid, pagedByPane);
    observer.takeRecords();
  };

  // Chapter lists render asynchronously via CopyManga scripts.
  observer.observe(document.querySelector(".table-default") ?? document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });

  return {
    setProgress: (progress) => {
      activeProgress = progress;
      renderProgress();
    },
    dispose: () => {
      observer.disconnect();
    },
  };
}

function injectComicPageStyle(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = COMIC_PAGE_CSS;
  document.head.append(style);
}

function findChapterLinkInDom(chapterUuid: string): HTMLAnchorElement | null {
  const suffix = `/chapter/${CSS.escape(chapterUuid)}`;
  return (
    document.querySelector<HTMLAnchorElement>(`.tab-pane.active a[href*="${suffix}"]`) ??
    document.querySelector<HTMLAnchorElement>(`.tab-content a[href*="${suffix}"]`)
  );
}

function updateReadButton(
  readBtn: HTMLAnchorElement,
  progress: ComicPageProgress,
  matchedLink: HTMLAnchorElement,
): void {
  if (readBtn.getAttribute(CONTINUE_ATTR) !== "true") {
    readBtn.setAttribute(CONTINUE_ATTR, "true");
  }
  const matchedHref = matchedLink.getAttribute("href");
  if (matchedHref && readBtn.getAttribute("href") !== matchedHref) {
    readBtn.setAttribute("href", matchedHref);
  }

  const pageSuffix = progress.pageNum
    ? progress.totalPages
      ? ` (${progress.pageNum}/${progress.totalPages})`
      : ` (P.${progress.pageNum})`
    : "";
  const chapterLabel = progress.chapterTitle || matchedLink.textContent?.trim() || "";
  const nextTitle = chapterLabel ? `${chapterLabel}${pageSuffix}` : "";
  if (readBtn.textContent !== "繼續閱讀") readBtn.textContent = "繼續閱讀";
  if (readBtn.title !== nextTitle) readBtn.title = nextTitle;
}

function highlightCurrentChapter(chapterUuid: string): HTMLAnchorElement | null {
  for (const marked of document.querySelectorAll<HTMLAnchorElement>(`a[${CURRENT_CHAPTER_ATTR}]`)) {
    if (!marked.getAttribute("href")?.includes(`/chapter/${chapterUuid}`)) {
      marked.removeAttribute(CURRENT_CHAPTER_ATTR);
    }
  }
  const links = document.querySelectorAll<HTMLAnchorElement>(
    `.tab-content a[href*="/chapter/${CSS.escape(chapterUuid)}"]`,
  );
  for (const link of links) {
    link.setAttribute(CURRENT_CHAPTER_ATTR, "true");
  }
  return findChapterLinkInDom(chapterUuid);
}

function revealChapterInActivePanes(
  chapterUuid: string,
  pagedByPane: WeakMap<Element, string>,
): void {
  const needle = `/chapter/${chapterUuid}`;
  for (const pane of document.querySelectorAll<HTMLElement>(".tab-pane.active")) {
    if (pagedByPane.get(pane) === chapterUuid) continue;
    const links = Array.from(pane.querySelectorAll<HTMLAnchorElement>('ul a[href*="/chapter/"]'));
    const index = links.findIndex((link) => link.getAttribute("href")?.includes(needle));
    if (index === -1) continue;

    const targetPage = Math.floor(index / CHAPTERS_PER_PAGE) + 1;
    const pageAll = pane.querySelector<HTMLElement>(":scope > .page-all");
    if (!pageAll) {
      pagedByPane.set(pane, chapterUuid);
      continue;
    }

    const activeItem = pageAll.querySelector<HTMLElement>(".page-all-item.active");
    // CopyManga's page() adds `pageDisabled` once its onclick handlers are bound.
    if (!activeItem?.classList.contains("pageDisabled")) continue;
    const currentPage = Number.parseInt(activeItem.textContent?.trim() ?? "1", 10);
    if (currentPage === targetPage || jumpPaginatorToPage(pageAll, targetPage)) {
      pagedByPane.set(pane, chapterUuid);
    }
  }
}

function jumpPaginatorToPage(pageAll: HTMLElement, targetPage: number): boolean {
  const targetText = String(targetPage);
  for (const item of pageAll.querySelectorAll<HTMLElement>(".page-all-item")) {
    if (item.style.display !== "none" && item.textContent?.trim() === targetText) {
      item.click();
      return true;
    }
  }

  const input = pageAll.querySelector<HTMLInputElement>(".page-skip input");
  const goBtn = pageAll.querySelector<HTMLElement>("a.go");
  if (input && goBtn) {
    input.value = targetText;
    goBtn.click();
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// H5 comic detail page (/h5/details/comic/:slug)
// ---------------------------------------------------------------------------

type VueChapterEntry = {
  uuid?: string;
  size?: number;
  name?: string;
};

type VueLastBrowse = {
  hasLastRead?: boolean;
  path_word?: string;
  chapter_uuid?: string;
  comic_uuid?: string;
  chapter_name?: string;
};

type H5ComicVue = {
  paramsPathWord?: string;
  lastBrowse?: VueLastBrowse;
  details?: { comic?: { uuid?: string } };
  list?: { list?: VueChapterEntry[] };
  pageData?: { list?: VueChapterEntry[] };
};

function mountH5ComicPage(comicPath: string, options: ComicPageOptions): ComicPageHandle {
  let activeProgress: ComicPageProgress | null = null;

  const observer = new MutationObserver(() => renderProgress());
  const renderProgress = () => {
    if (!activeProgress) return;
    const detailsVm = getDetailsVue();
    const targets: H5ComicVue[] = [];
    if (detailsVm?.paramsPathWord === comicPath) {
      targets.push(detailsVm);
    }
    for (const listEl of getPageWindow().document.querySelectorAll("main.details .chapterList")) {
      const listVm = getChapterListVue(listEl);
      if (listVm) targets.push(listVm);
    }
    for (const vm of targets) {
      if (
        !vm.lastBrowse ||
        (vm.lastBrowse.hasLastRead && vm.lastBrowse.chapter_uuid === activeProgress.chapterUuid)
      ) {
        continue;
      }
      vm.lastBrowse = {
        hasLastRead: true,
        path_word: comicPath,
        chapter_uuid: activeProgress.chapterUuid,
        comic_uuid: vm.details?.comic?.uuid ?? vm.lastBrowse.comic_uuid ?? "",
        chapter_name: activeProgress.chapterTitle || vm.lastBrowse.chapter_name || "",
      };
    }
    observer.takeRecords();
  };

  const onClick = (event: MouseEvent) => {
    if (!options.onH5OpenChapter || !(event.target instanceof Element)) return;

    const chapterItem = event.target.closest(".chapterList .chapterItem");
    if (chapterItem) {
      if (chapterItem.id === "disabled") return;
      const uuid = resolveClickedChapterUuid(chapterItem);
      if (uuid && options.onH5OpenChapter(uuid)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }

    const readButton = event.target.closest<HTMLButtonElement>(
      ".detailsTextContentItem button.publicBackgroundColor",
    );
    if (readButton && !readButton.disabled) {
      const uuid = resolveDetailReadButtonUuid(readButton, activeProgress);
      if (uuid && options.onH5OpenChapter(uuid)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
  };
  document.addEventListener("click", onClick, true);

  observer.observe(document.getElementById("app") ?? document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
    characterData: true,
  });

  return {
    setProgress: (progress) => {
      activeProgress = progress;
      renderProgress();
    },
    dispose: () => {
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
    },
  };
}

function getDetailsVue(): H5ComicVue | null {
  return getVueInstance<H5ComicVue>(getPageWindow().document.querySelector("main.details"));
}

function getChapterListVue(listEl: Element): H5ComicVue | null {
  const vm = getVueInstance<H5ComicVue>(listEl.closest("main:not(.details)"));
  return vm?.pageData ? vm : null;
}

function resolveClickedChapterUuid(chapterItem: Element): string | null {
  const listEl = chapterItem.closest(".chapterList");
  if (!listEl) return null;
  const index = Array.from(listEl.querySelectorAll(".chapterItem")).indexOf(chapterItem);
  const entry = getChapterListVue(listEl)?.pageData?.list?.[index];
  return entry?.uuid && entry.size !== 0 ? entry.uuid : null;
}

function resolveDetailReadButtonUuid(
  readButton: Element,
  progress: ComicPageProgress | null,
): string | null {
  if (progress?.chapterUuid) return progress.chapterUuid;
  const vm = getVueInstance<H5ComicVue>(readButton.closest("main.details")) ?? getDetailsVue();
  return vm?.lastBrowse?.chapter_uuid || vm?.list?.list?.[0]?.uuid || null;
}
