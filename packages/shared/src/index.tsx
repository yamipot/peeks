import { render } from "solid-js/web";
import { ReadingView } from "@ehpeek/reader";
import { readerLocales } from "@ehpeek/reader/kit/i18n";
import type {
  ReaderCustomization,
  ReaderSettings,
  ReadingViewOptions,
  UiScale,
} from "@ehpeek/reader/interfaces";
import { createOverlayHost, OverlayHostProvider } from "@ehpeek/reader/kit/Widgets";
export {
  mountSettingsMenu,
  type SettingsMenuAction,
  type SettingsMenuItem,
  type SettingsMenuOptions,
  type SettingsMenuSection,
  type SettingsValue,
} from "./settingsMenu";

const TOP_Z_INDEX = 2147483640;

interface GmDownloadDetails {
  url: string;
  name?: string;
  onerror?: (error: unknown) => void;
}

declare const GM: {
  getValue: <T = unknown>(key: string, defaultValue?: T) => Promise<T>;
  setValue: (key: string, value: unknown) => Promise<void>;
  deleteValue: (key: string) => Promise<void>;
  listValues: () => Promise<string[]>;
  registerMenuCommand?: (name: string, fn: () => void) => Promise<void> | void;
  download?: (details: GmDownloadDetails) => Promise<void> | void;
};

declare const GM_download:
  | ((details: GmDownloadDetails) => Promise<void> | void)
  | undefined;

export type GmSettingsBinding = Pick<ReadingViewOptions, "settings" | "onSettingsChange">;

export async function readGmJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await GM.getValue<unknown>(key, null);
  if (raw === null || raw === undefined || raw === "") return fallback;
  if (typeof raw !== "string") return raw as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeGmJson(key: string, value: unknown): Promise<void> {
  return GM.setValue(key, JSON.stringify(value));
}

export function deleteGmValue(key: string): Promise<void> {
  return GM.deleteValue(key);
}

export function listGmKeys(): Promise<string[]> {
  return GM.listValues();
}

export async function loadGmReaderSettings(storageKey: string): Promise<GmSettingsBinding> {
  const settings = await readGmJson<Partial<ReaderSettings>>(storageKey, {});
  const onSettingsChange = (snapshot: ReaderSettings): void => {
    void writeGmJson(storageKey, snapshot);
  };
  return { settings, onSettingsChange };
}

export function createGmCustomization(
  onDownloadError?: (error: unknown) => void,
): ReaderCustomization {
  return {
    download: (url, name) => {
      const onerror = (error: unknown) => {
        console.error("[peeks] Download failed", error);
        onDownloadError?.(error);
      };
      if (typeof GM.download === "function") {
        void Promise.resolve(GM.download({ url, name, onerror })).catch(onerror);
        return true;
      }
      if (typeof GM_download === "function") {
        void Promise.resolve(GM_download({ url, name, onerror })).catch(onerror);
        return true;
      }
      return false;
    },
  };
}

function defaultUiScale(): UiScale {
  return window.matchMedia("(pointer: coarse)").matches ? "xlarge" : "small";
}

export async function mountUserscriptReadingView(
  id: string,
  options: ReadingViewOptions,
): Promise<void> {
  const gmSettings = await loadGmReaderSettings(`${id}:reader-settings`);
  const texts = options.texts ?? readerLocales["zh-CN"];
  const host = options.host ?? createOverlayHost(document.body, options.uiScale ?? defaultUiScale(), texts, {
    zIndex: TOP_Z_INDEX,
  });

  const reportError = options.onError ?? ((error: unknown) => {
    console.error(`[${id}]`, error);
    window.alert(error instanceof Error ? error.message : texts.errors.loadFailed);
  });

  const mountNode = document.createElement("div");
  document.body.append(mountNode);

  const gmCustomization = createGmCustomization(() =>
    reportError(new Error(texts.errors.downloadFailed)),
  );
  const mergedOptions: ReadingViewOptions = {
    ...options,
    host,
    texts,
    settings: { ...gmSettings.settings, ...options.settings },
    onSettingsChange: (snapshot) => {
      gmSettings.onSettingsChange?.(snapshot);
      options.onSettingsChange?.(snapshot);
    },
    customization: { ...gmCustomization, ...options.customization },
    onError: reportError,
  };

  render(
    () => (
      <OverlayHostProvider host={host}>
        <ReadingView options={mergedOptions} />
      </OverlayHostProvider>
    ),
    mountNode,
  );
}
