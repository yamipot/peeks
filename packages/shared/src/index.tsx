import { onCleanup } from "solid-js";
import { render } from "solid-js/web";
import { ReadingView } from "@ehpeek/reader";
import { readerLocales, type ReaderTexts } from "@ehpeek/reader/kit/i18n";
import type {
  ReaderCustomization,
  ReaderInstance,
  ReaderSettings,
  ReadingViewOptions,
} from "@ehpeek/reader/interfaces";
import { createOverlayHost, OverlayHostProvider } from "@ehpeek/reader/kit/Widgets";

const TOP_Z_INDEX = 2147483640;

interface GmDownloadDetails {
  url: string;
  name?: string;
  onerror?: (error: unknown) => void;
}

declare const GM: {
  getValue?: <T = unknown>(key: string, defaultValue?: T) => Promise<T>;
  setValue?: (key: string, value: unknown) => Promise<void>;
  registerMenuCommand?: (name: string, fn: () => void) => Promise<void> | void;
  download?: (details: GmDownloadDetails) => Promise<void> | void;
};

declare function GM_download(details: GmDownloadDetails): void;
declare function GM_registerMenuCommand(name: string, fn: () => void): void;

export type GmSettingsBinding = Pick<ReadingViewOptions, "settings" | "onSettingsChange">;

/** Loads saved ReaderSettings from GM storage and returns ReadingViewOptions fields to spread. */
export async function loadGmReaderSettings(storageKey: string): Promise<GmSettingsBinding> {
  const settings = await readGmSettings(storageKey);
  const onSettingsChange = (snapshot: ReaderSettings): void => {
    if (typeof GM === "undefined" || !GM.setValue) return;
    void GM.setValue(storageKey, JSON.stringify(snapshot)).catch((error) => {
      console.warn(`[${storageKey}] Failed to save reader settings`, error);
    });
  };
  return { settings, onSettingsChange };
}

/** Builds a ReadingViewOptions.customization wired to GM.download. */
export function createGmCustomization(
  onDownloadError?: (error: unknown) => void,
): ReaderCustomization {
  return {
    download: (url, name) => {
      const details: GmDownloadDetails = {
        url,
        name,
        onerror: (error) => {
          console.error("[peeks] Download failed", error);
          onDownloadError?.(error);
        },
      };
      try {
        if (typeof GM !== "undefined" && GM.download) {
          void Promise.resolve(GM.download(details)).catch(details.onerror);
          return true;
        }
        if (typeof GM_download === "function") {
          GM_download(details);
          return true;
        }
      } catch (error) {
        details.onerror?.(error);
      }
      return false;
    },
  };
}

export function registerGmMenuCommand(label: string, fn: () => void): void {
  if (typeof GM !== "undefined" && GM.registerMenuCommand) {
    void Promise.resolve(GM.registerMenuCommand(label, fn));
  } else if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand(label, fn);
  }
}

function browserTexts(): ReaderTexts {
  const lang = (typeof navigator !== "undefined" ? navigator.language : "").toLowerCase();
  if (lang.startsWith("zh")) return readerLocales["zh-CN"];
  if (lang.startsWith("ja")) return readerLocales.ja;
  return readerLocales.en;
}

/**
 * Mounts ReadingView with standard ReadingViewOptions
 */
export async function mountUserscriptReadingView(
  id: string,
  options: ReadingViewOptions,
): Promise<(() => void) | null> {
  const guardAttr = `data-peeks-mounted-${id}`;
  if (document.documentElement.hasAttribute(guardAttr)) return null;
  document.documentElement.setAttribute(guardAttr, "true");

  const gmSettings = await loadGmReaderSettings(`${id}:reader-settings`);
  const texts = options.texts ?? browserTexts();
  const ownsHost = !options.host;
  const host = options.host ?? createOverlayHost(document.body, options.uiScale ?? "small", texts, {
    zIndex: TOP_Z_INDEX,
  });

  const reportError = options.onError ?? ((error: unknown) => {
    console.error(`[${id}]`, error);
    window.alert(error instanceof Error ? error.message : texts.errors.loadFailed);
  });

  const mountNode = document.createElement("div");
  document.body.append(mountNode);

  let reader: ReaderInstance | null = null;
  const openReader = () => {
    if (reader) void reader.open(reader.progress() ?? 1, false).catch(reportError);
  };
  registerGmMenuCommand(texts.reader.startReading, openReader);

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

  const disposeRender = render(() => {
    onCleanup(() => {
      if (ownsHost) host.element.remove();
    });
    return (
      <OverlayHostProvider host={host}>
        <ReadingView instanceRef={(instance) => { reader = instance; }} options={mergedOptions} />
      </OverlayHostProvider>
    );
  }, mountNode);

  return () => {
    disposeRender();
    mountNode.remove();
    document.documentElement.removeAttribute(guardAttr);
  };
}

async function readGmSettings(key: string): Promise<Partial<ReaderSettings>> {
  try {
    if (typeof GM === "undefined" || !GM.getValue) return {};
    const raw = await GM.getValue<string | Partial<ReaderSettings> | null>(key, null);
    if (!raw) return {};
    const parsed: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    return parsed && typeof parsed === "object" ? (parsed as Partial<ReaderSettings>) : {};
  } catch (error) {
    console.warn(`[${key}] Failed to load reader settings`, error);
    return {};
  }
}
