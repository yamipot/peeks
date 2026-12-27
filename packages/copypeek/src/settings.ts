import { mountSettingsMenu, readGmJson, writeGmJson } from "@peeks/shared";
import {
  clearLocalComicHistory,
  countLocalComicHistory,
  exportLocalComicHistory,
} from "./history";
import { getBrowseHistoryPath } from "./site/protocol";

const SETTINGS_STORAGE_KEY = "copypeek:site-settings";

export const DEFAULT_READER_DOMAINS = [
  "www.mangacopy.com",
  "www.2026copy.com",
] as const;

export const DEFAULT_READER_DOMAINS_TEXT = DEFAULT_READER_DOMAINS.join(", ");

export type CopyPeekSettings = {
  readerEnabled: boolean;
  h5OpenInOtherDomain: boolean;
  hideH5Notice: boolean;
  readerDomains: string;
};

const DEFAULT_SETTINGS: CopyPeekSettings = {
  readerEnabled: true,
  h5OpenInOtherDomain: true,
  hideH5Notice: true,
  readerDomains: "",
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
  onHistoryCleared?: () => void,
): void {
  mountSettingsMenu({
    id: "copypeek",
    title: "CopyPeek",
    initial,
    items: [
      { key: "readerEnabled", label: "阅读器" },
      { key: "h5OpenInOtherDomain", label: "H5 下用其他域名阅读" },
      { key: "hideH5Notice", label: "隐藏公告" },
      {
        type: "text",
        key: "readerDomains",
        label: "阅读器域名列表（逗号分隔）",
        placeholder: DEFAULT_READER_DOMAINS_TEXT,
      },
    ],
    sections: [
      {
        title: "本地历史",
        getSubtitle: async () => `${await countLocalComicHistory()} 条`,
        actions: [
          {
            label: "手动拉取云端（打开后翻页）",
            fullWidth: true,
            onClick: () => {
              window.open(getBrowseHistoryPath(window.location.pathname), "_blank", "noopener");
            },
          },
          {
            label: "导出",
            onClick: async () => {
              const data = await exportLocalComicHistory();
              const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
              downloadJsonFile(`copypeek-history-${stamp}.json`, data);
            },
          },
          {
            label: "清空",
            danger: true,
            onClick: async ({ refresh }) => {
              const count = await countLocalComicHistory();
              if (count === 0) return;
              if (!window.confirm(`确定清空全部 ${count} 条本地历史记录吗？`)) return;
              await clearLocalComicHistory();
              await refresh();
              onHistoryCleared?.();
            },
          },
        ],
      },
    ],
    onChange: (next, prev) => {
      void saveCopyPeekSettings(next);
      onChange(next, prev);
    },
  });
}

function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
