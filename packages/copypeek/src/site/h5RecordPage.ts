import { getVueInstance } from "./vue";

type PersonalRecordVm = {
  dataV2?: { comic?: { contentShow?: boolean } };
};

/**
 * Forces H5 browse-history comic cards to open the comic detail page
 * instead of jumping directly into CopyManga's H5 chapter reader.
 */
export function mountH5RecordPage(): () => void {
  const apply = (): boolean => {
    const vm = getVueInstance<PersonalRecordVm>(document.querySelector("main.personalRecord"));
    const comic = vm?.dataV2?.comic;
    if (!comic) return false;
    comic.contentShow = false;
    return true;
  };

  if (apply()) return () => undefined;

  const observer = new MutationObserver(() => {
    if (apply()) observer.disconnect();
  });
  observer.observe(document.querySelector("#app") ?? document.body, {
    childList: true,
    subtree: true,
  });
  return () => observer.disconnect();
}
