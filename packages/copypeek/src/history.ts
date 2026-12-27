import { deleteGmValue, listGmKeys, readGmJson, writeGmJson } from "@peeks/shared";
import { DEFAULT_MAX_HISTORY_COMICS } from "./settings";
import type { CloudBrowseItem } from "./site/cloudSync";

const HISTORY_KEY_PREFIX = "copypeek:history:";

export type ComicReadRecord = {
  chapterUuid: string;
  chapterTitle: string;
  pageNum: number | null;
  totalPages: number | null;
  updatedAt: number;
};

const knownComics = new Set<string>();

function historyKey(comicPath: string): string {
  return `${HISTORY_KEY_PREFIX}${comicPath}`;
}

export async function getLocalComicHistory(
  comicPath: string,
): Promise<ComicReadRecord | null> {
  const record = await readGmJson<ComicReadRecord | null>(historyKey(comicPath), null);
  if (record) knownComics.add(comicPath);
  return record;
}

export async function saveLocalComicHistory(
  comicPath: string,
  record: Omit<ComicReadRecord, "updatedAt"> & { updatedAt?: number },
  maxComics: number = DEFAULT_MAX_HISTORY_COMICS,
): Promise<void> {
  const key = historyKey(comicPath);
  const isNewComic = !knownComics.has(comicPath) && (await readGmJson(key, null)) === null;
  await writeGmJson(key, { ...record, updatedAt: record.updatedAt ?? Date.now() });
  knownComics.add(comicPath);
  if (isNewComic) {
    await pruneExcessHistory(maxComics);
  }
}

/**
 * Merges cloud chapter records: matching chapters keep local page progress,
 * mismatched chapters take the cloud chapter and clear stale page numbers.
 * Returns comicPaths whose local record changed.
 */
export async function syncCloudHistory(
  items: readonly CloudBrowseItem[],
  maxComics: number = DEFAULT_MAX_HISTORY_COMICS,
): Promise<string[]> {
  const updated: string[] = [];
  for (const item of items) {
    const local = await getLocalComicHistory(item.comicPath);
    if (!local || local.chapterUuid !== item.chapterUuid) {
      await saveLocalComicHistory(
        item.comicPath,
        {
          chapterUuid: item.chapterUuid,
          chapterTitle: item.chapterTitle,
          pageNum: null,
          totalPages: null,
        },
        maxComics,
      );
      updated.push(item.comicPath);
    } else if (item.chapterTitle && !local.chapterTitle) {
      await saveLocalComicHistory(
        item.comicPath,
        { ...local, chapterTitle: item.chapterTitle },
        maxComics,
      );
      updated.push(item.comicPath);
    }
  }
  return updated;
}

async function pruneExcessHistory(maxComics: number): Promise<void> {
  const keys = (await listGmKeys()).filter((key) => key.startsWith(HISTORY_KEY_PREFIX));
  const excess = keys.length - maxComics;
  if (excess <= 0) return;

  const entries = await Promise.all(
    keys.map(async (key) => ({
      key,
      updatedAt: (await readGmJson<ComicReadRecord | null>(key, null))?.updatedAt ?? 0,
    })),
  );
  entries.sort((a, b) => a.updatedAt - b.updatedAt);

  for (const { key } of entries.slice(0, excess)) {
    await deleteGmValue(key);
    knownComics.delete(key.slice(HISTORY_KEY_PREFIX.length));
  }
}
