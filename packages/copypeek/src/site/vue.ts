declare const unsafeWindow: (Window & typeof globalThis) | undefined;

export function getPageWindow(): Window & typeof globalThis {
  return typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
}

export function getVueInstance<T extends object>(el: Element | null): T | null {
  return (el as (Element & { __vue__?: T }) | null)?.__vue__ ?? null;
}

export function watchRouteChanges(onRoute: () => void): void {
  let lastHref = window.location.href;
  const check = () => {
    if (window.location.href === lastHref) return;
    lastHref = window.location.href;
    onRoute();
  };

  window.addEventListener("popstate", check);
  window.addEventListener("hashchange", check);
  new MutationObserver(check).observe(document.getElementById("app") ?? document.body, {
    childList: true,
    subtree: true,
  });
}
