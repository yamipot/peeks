import { mountSettingsMenu, readGmJson, writeGmJson } from "@peeks/shared";

const SETTINGS_STORAGE_KEY = "copypeek:site-settings";

export const DEFAULT_READER_DOMAINS = [
  "www.mangacopy.com",
  "www.2026copy.com",
] as const;

export const DEFAULT_READER_DOMAINS_TEXT = DEFAULT_READER_DOMAINS.join(", ");
export const DEFAULT_MAX_HISTORY_COMICS = 5000;

export type CopyPeekSettings = {
  readerEnabled: boolean;
  h5OpenInOtherDomain: boolean;
  readerDomains: string;
  maxHistoryComics: number;
};

const DEFAULT_SETTINGS: CopyPeekSettings = {
  readerEnabled: true,
  h5OpenInOtherDomain: true,
  readerDomains: "",
  maxHistoryComics: DEFAULT_MAX_HISTORY_COMICS,
};

export async function loadCopyPeekSettings(): Promise<CopyPeekSettings> {
  const saved = await readGmJson<Partial<CopyPeekSettings>>(SETTINGS_STORAGE_KEY, {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveCopyPeekSettings(settings: CopyPeekSettings): Promise<void> {
  return writeGmJson(SETTINGS_STORAGE_KEY, settings);
}

export function mountCopyPeekSettings(
  initial: CopyPeekSettings,
  onChange: (next: CopyPeekSettings, prev: CopyPeekSettings) => void,
): void {
  mountSettingsMenu({
    id: "copypeek",
    title: "CopyPeek",
    initial,
    items: [
      { key: "readerEnabled", label: "阅读器" },
      { key: "h5OpenInOtherDomain", label: "H5 下用其他域名阅读" },
      {
        type: "text",
        key: "readerDomains",
        label: "阅读器域名列表（逗号分隔）",
        placeholder: DEFAULT_READER_DOMAINS_TEXT,
      },
      {
        type: "number",
        key: "maxHistoryComics",
        label: "最大历史记录数",
        min: 1,
        placeholder: String(DEFAULT_MAX_HISTORY_COMICS),
      },
    ],
    onChange: (next, prev) => {
      void saveCopyPeekSettings(next);
      onChange(next, prev);
    },
  });
}

export function resolveOtherReaderDomain(
  domainsText: string,
  currentHost: string,
): string | null {
  const parsed = domainsText
    .split(/[,，\s]+/)
    .map(normalizeHost)
    .filter(Boolean);
  const candidates = parsed.length > 0 ? parsed : DEFAULT_READER_DOMAINS;
  const currentBare = stripWww(normalizeHost(currentHost));
  return candidates.find((domain) => stripWww(domain) !== currentBare) ?? null;
}

function normalizeHost(raw: string): string {
  return raw.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0] ?? "";
}

function stripWww(host: string): string {
  return host.startsWith("www.") ? host.slice(4) : host;
}
