const NOTICE_SELECTOR = "#systemConfirm";
const CONTENT_SELECTOR = ".van-dialog__content > div";
const BUTTON_SELECTOR = ".van-dialog__content button";

export type H5NoticeController = {
  check: () => void;
};

/**
 * Watches CopyManga's H5 announcement dialog (#systemConfirm) and delegates
 * auto-dismiss / seen-content persistence decisions to the caller.
 */
export function watchH5Notice(handlers: {
  shouldAutoDismiss: (text: string) => boolean;
  onUserDismiss: (text: string) => void;
}): H5NoticeController {
  const boundButtons = new WeakSet<HTMLButtonElement>();
  let autoDismissed = false;

  const readVisibleNotice = (): { text: string; button: HTMLButtonElement } | null => {
    const dialog = document.querySelector<HTMLElement>(NOTICE_SELECTOR);
    if (!dialog || dialog.style.display === "none") return null;
    const content = dialog.querySelector<HTMLElement>(CONTENT_SELECTOR);
    const button = dialog.querySelector<HTMLButtonElement>(BUTTON_SELECTOR);
    const text = content?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (!text || !button) return null;
    return { text, button };
  };

  const check = () => {
    const notice = readVisibleNotice();
    if (!notice) {
      autoDismissed = false;
      return;
    }

    if (!boundButtons.has(notice.button)) {
      boundButtons.add(notice.button);
      notice.button.addEventListener("click", (event) => {
        if (!event.isTrusted) return;
        const current = readVisibleNotice();
        if (current) handlers.onUserDismiss(current.text);
      }, true);
    }

    if (!autoDismissed && handlers.shouldAutoDismiss(notice.text)) {
      autoDismissed = true;
      notice.button.click();
    }
  };

  const observer = new MutationObserver(check);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });
  check();

  return { check };
}
