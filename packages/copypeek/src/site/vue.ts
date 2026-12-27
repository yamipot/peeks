declare const unsafeWindow: Window & typeof globalThis;

export function getPageWindow(): Window & typeof globalThis {
  return unsafeWindow;
}

export function getVueInstance<T extends object>(el: Element | null): T | null {
  return (el as (Element & { __vue__?: T }) | null)?.__vue__ ?? null;
}

export function watchRouteChanges(onRoute: () => void): void {
  const fire = () => window.setTimeout(onRoute, 0);
  window.addEventListener("popstate", fire);
  window.addEventListener("hashchange", fire);

  const historyObj = getPageWindow().history;
  const origPush = historyObj.pushState.bind(historyObj);
  const origReplace = historyObj.replaceState.bind(historyObj);

  historyObj.pushState = (...args) => {
    const result = origPush(...args);
    fire();
    return result;
  };
  historyObj.replaceState = (...args) => {
    const result = origReplace(...args);
    fire();
    return result;
  };
}
