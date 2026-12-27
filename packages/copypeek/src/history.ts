import { deleteGmValue, listGmKeys, readGmJson, writeGmJson } from "@peeks/shared";
import type { CloudBrowseItem } from "./site/cloudSync";

const HISTORY_KEY_PREFIX = "copypeek:history:";
const MAX_HISTORY_COMICS = 5000;

const cp1252Chars = new TextDecoder("windows-1252").decode(
  Uint8Array.from({ length: 32 }, (_, i) => 0x80 + i),
);
const CP1252_TO_BYTE = new Map<number, number>(
  [...cp1252Chars].map((ch, i) => [ch.charCodeAt(0), 0x80 + i]),
);
const utf8Decoder = new TextDecoder("utf-8", { fatal: true });

/** Repairs UTF-8 strings that CopyManga stored/served as Latin-1/Windows-1252 mojibake. */
function normalizeTitle(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  const bytes = new Uint8Array(trimmed.length);
  let hasHighByte = false;
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    const byte = code <= 0xff ? code : CP1252_TO_BYTE.get(code);
    if (byte === undefined) return trimmed;
    if (byte >= 0x80) hasHighByte = true;
    bytes[i] = byte;
  }
  if (!hasHighByte) return trimmed;
  try {
    return utf8Decoder.decode(bytes).trim();
  } catch {
    return trimmed;
  }
}

function normalizeRecord(record: ComicReadRecord): ComicReadRecord {
  return {
    ...record,
    comicTitle: normalizeTitle(record.comicTitle),
    chapterTitle: normalizeTitle(record.chapterTitle),
  };
}

export type ComicReadRecord = {
  comicTitle: string;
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

async function listHistoryKeys(): Promise<string[]> {
  return (await listGmKeys()).filter((key) => key.startsWith(HISTORY_KEY_PREFIX));
}

export async function countLocalComicHistory(): Promise<number> {
  return (await listHistoryKeys()).length;
}

export async function exportLocalComicHistory(): Promise<Record<string, ComicReadRecord>> {
  const keys = await listHistoryKeys();
  const pairs = await Promise.all(
    keys.map(async (key) => {
      const record = await readGmJson<ComicReadRecord | null>(key, null);
      return record ? ([key.slice(HISTORY_KEY_PREFIX.length), normalizeRecord(record)] as const) : null;
    }),
  );
  const entries = pairs
    .filter((pair): pair is readonly [string, ComicReadRecord] => pair !== null)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt);
  return Object.fromEntries(entries);
}

export async function clearLocalComicHistory(): Promise<void> {
  const keys = await listHistoryKeys();
  await Promise.all(keys.map((key) => deleteGmValue(key)));
  knownComics.clear();
}

export async function getLocalComicHistory(
  comicPath: string,
): Promise<ComicReadRecord | null> {
  const record = await readGmJson<ComicReadRecord | null>(historyKey(comicPath), null);
  if (!record) return null;
  knownComics.add(comicPath);
  return normalizeRecord(record);
}

export async function saveLocalComicHistory(
  comicPath: string,
  record: Omit<ComicReadRecord, "updatedAt"> & { updatedAt?: number },
): Promise<void> {
  const key = historyKey(comicPath);
  const isNewComic = !knownComics.has(comicPath) && (await readGmJson(key, null)) === null;
  await writeGmJson(
    key,
    normalizeRecord({ ...record, updatedAt: record.updatedAt ?? Date.now() }),
  );
  knownComics.add(comicPath);
  if (isNewComic) {
    await pruneExcessHistory();
  }
}

/**
 * Merges cloud chapter records: matching chapters keep local page progress,
 * mismatched chapters take the cloud chapter and clear stale page numbers.
 * Returns comicPaths whose local record changed.
 */
export async function syncCloudHistory(
  items: readonly CloudBrowseItem[],
): Promise<string[]> {
  const updated: string[] = [];
  for (const item of items) {
    const local = await getLocalComicHistory(item.comicPath);
    if (!local || local.chapterUuid !== item.chapterUuid) {
      await saveLocalComicHistory(item.comicPath, {
        comicTitle: item.comicTitle || local?.comicTitle || "",
        chapterUuid: item.chapterUuid,
        chapterTitle: item.chapterTitle,
        pageNum: null,
        totalPages: null,
      });
      updated.push(item.comicPath);
    } else if (
      (item.chapterTitle && !local.chapterTitle) ||
      (item.comicTitle && !local.comicTitle)
    ) {
      await saveLocalComicHistory(item.comicPath, {
        ...local,
        comicTitle: local.comicTitle || item.comicTitle,
        chapterTitle: local.chapterTitle || item.chapterTitle,
      });
      updated.push(item.comicPath);
    }
  }
  return updated;
}

async function pruneExcessHistory(): Promise<void> {
  const keys = await listHistoryKeys();
  const excess = keys.length - MAX_HISTORY_COMICS;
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
