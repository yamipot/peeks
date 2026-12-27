const SETTINGS_Z_INDEX = 2147483630;
const SETTINGS_OPEN_Z_INDEX = 2147483645;

declare const GM: {
  registerMenuCommand?: (name: string, fn: () => void) => Promise<void> | void;
};

const PANDA_PEEK_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><g fill="currentColor"><path d="M7.2 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/><path d="M16.8 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/><path d="M7.6 9.8c.5-1.2 1.6-1.8 2.6-1.3s1.3 1.8.8 3-1.6 1.8-2.6 1.3-1.3-1.8-.8-3Z"/><path d="M13.8 8.5c1-.5 2.1.1 2.6 1.3s.2 2.5-.8 3-2.1-.1-2.6-1.3-.2-2.5.8-3Z"/><path d="M10.9 13.6c0-.6.5-.9 1.1-.9s1.1.3 1.1.9-.5 1-1.1 1-1.1-.4-1.1-1Z"/><path d="M5.2 13.7a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z"/><path d="M18.8 14.1a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z"/></g><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17c-.8-6.4 2.1-10.8 7-10.8s7.8 4.4 7 10.8"/><path d="M12 14.6v.7c0 .7-.6 1.2-1.3 1.2m1.3-1.2c0 .7.6 1.2 1.3 1.2"/><path d="M2 17h20"/></g></svg>`;

const STYLES = `
:host {
  all: initial;
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: ${SETTINGS_Z_INDEX};
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
.wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.fab {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #1d1d1f;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 140ms ease, background 140ms ease, box-shadow 140ms ease;
}
.fab:hover {
  background: #ffffff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}
.fab:active { transform: scale(0.94); }
.panel {
  position: absolute;
  right: 0;
  bottom: 48px;
  width: 268px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
  color: #1d1d1f;
  display: none;
}
.panel[data-open="true"] { display: block; }
.title {
  margin: 0 0 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.07);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #1d1d1f;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  cursor: pointer;
  user-select: none;
}
.label {
  font-size: 13px;
  line-height: 1.3;
  color: #1d1d1f;
}
.switch {
  position: relative;
  flex: none;
  width: 38px;
  height: 22px;
}
.switch input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.track {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #d1d1d6;
  transition: background 180ms ease;
}
.track::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transition: transform 180ms ease;
}
.switch input:checked + .track { background: #34c759; }
.switch input:checked + .track::after { transform: translateX(16px); }
.switch input:focus-visible + .track {
  outline: 2px solid #0071e3;
  outline-offset: 2px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 6px 0 2px;
}
.field-label {
  font-size: 12px;
  line-height: 1.3;
  color: #6e6e73;
}
.field-input {
  width: 100%;
  height: 30px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.14);
  background: rgba(255, 255, 255, 0.9);
  color: #1d1d1f;
  font-family: inherit;
  font-size: 12px;
  outline: none;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.field-input::placeholder {
  color: #8e8e93;
}
.field-input:focus {
  border-color: #0071e3;
  box-shadow: 0 0 0 2px rgba(0, 113, 227, 0.18);
}
.section {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(0, 0, 0, 0.07);
}
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.section-title {
  font-size: 12px;
  font-weight: 600;
  color: #1d1d1f;
}
.section-sub {
  font-size: 12px;
  color: #6e6e73;
  font-variant-numeric: tabular-nums;
}
.actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.action-btn[data-full="true"] {
  grid-column: 1 / -1;
}
.action-btn {
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: rgba(255, 255, 255, 0.9);
  color: #1d1d1f;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, opacity 140ms ease;
}
.action-btn:hover:not(:disabled) {
  background: #f5f5f7;
}
.action-btn:active:not(:disabled) {
  background: #ebebef;
}
.action-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.action-btn[data-danger="true"] {
  color: #d70015;
  border-color: rgba(215, 0, 21, 0.24);
}
.action-btn[data-danger="true"]:hover:not(:disabled) {
  background: rgba(215, 0, 21, 0.06);
}
`;

export type SettingsValue = boolean | string | number;

export type SettingsMenuItem<T extends Record<string, SettingsValue>> = {
  [K in keyof T & string]: T[K] extends boolean
    ? { type?: "toggle"; key: K; label: string }
    : T[K] extends string
      ? { type: "text"; key: K; label: string; placeholder?: string }
      : T[K] extends number
        ? {
            type: "number";
            key: K;
            label: string;
            min?: number;
            max?: number;
            step?: number;
            placeholder?: string;
          }
        : never;
}[keyof T & string];

export type SettingsMenuAction = {
  label: string;
  danger?: boolean;
  fullWidth?: boolean;
  onClick: (ctx: { refresh: () => Promise<void> }) => void | Promise<void>;
};

export type SettingsMenuSection = {
  title: string;
  getSubtitle?: () => string | Promise<string>;
  actions: ReadonlyArray<SettingsMenuAction>;
};

export type SettingsMenuOptions<T extends Record<string, SettingsValue>> = {
  id: string;
  title: string;
  menuLabel?: string;
  initial: T;
  items: ReadonlyArray<SettingsMenuItem<T>>;
  sections?: ReadonlyArray<SettingsMenuSection>;
  onChange: (next: T, prev: T) => void;
};

/**
 * Mounts a minimal Shadow-DOM settings button and popover in the bottom-right corner.
 * Isolated from host page stylesheets so every site gets consistent, clean controls.
 */
export function mountSettingsMenu<T extends Record<string, SettingsValue>>(
  options: SettingsMenuOptions<T>,
): void {
  const host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = STYLES;

  const wrap = document.createElement("div");
  wrap.className = "wrap";

  const panel = document.createElement("div");
  panel.className = "panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", options.title);

  const heading = document.createElement("div");
  heading.className = "title";
  heading.textContent = options.title;

  const list = document.createElement("div");
  list.className = "list";

  let state: T = { ...options.initial };

  for (const item of options.items) {
    if (item.type === "text" || item.type === "number") {
      const field = document.createElement("label");
      field.className = "field";

      const label = document.createElement("span");
      label.className = "field-label";
      label.textContent = item.label;

      const input = document.createElement("input");
      input.type = item.type;
      input.className = "field-input";
      input.value = String(state[item.key] ?? "");
      input.spellcheck = false;
      input.autocomplete = "off";
      if (item.placeholder) input.placeholder = item.placeholder;

      if (item.type === "number") {
        input.inputMode = "numeric";
        if (item.min !== undefined) input.min = String(item.min);
        if (item.max !== undefined) input.max = String(item.max);
        if (item.step !== undefined) input.step = String(item.step);
        input.addEventListener("change", () => {
          const parsed = Number.parseInt(input.value.trim(), 10);
          if (!Number.isFinite(parsed)) {
            input.value = String(state[item.key]);
            return;
          }
          let clamped = parsed;
          if (item.min !== undefined) clamped = Math.max(item.min, clamped);
          if (item.max !== undefined) clamped = Math.min(item.max, clamped);
          input.value = String(clamped);
          if (clamped === state[item.key]) return;
          const prev = state;
          const next = { ...prev, [item.key]: clamped } as T;
          state = next;
          options.onChange(next, prev);
        });
      } else {
        input.addEventListener("input", () => {
          const prev = state;
          const next = { ...prev, [item.key]: input.value } as T;
          state = next;
          options.onChange(next, prev);
        });
      }

      field.append(label, input);
      list.append(field);
      continue;
    }

    const row = document.createElement("label");
    row.className = "row";

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = item.label;

    const sw = document.createElement("span");
    sw.className = "switch";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(state[item.key]);
    input.addEventListener("change", () => {
      const prev = state;
      const next = { ...prev, [item.key]: input.checked } as T;
      state = next;
      options.onChange(next, prev);
    });

    const track = document.createElement("span");
    track.className = "track";

    sw.append(input, track);
    row.append(label, sw);
    list.append(row);
  }

  panel.append(heading, list);

  const sectionRefreshers: Array<() => Promise<void>> = [];
  for (const section of options.sections ?? []) {
    const block = document.createElement("div");
    block.className = "section";

    const head = document.createElement("div");
    head.className = "section-head";

    const title = document.createElement("span");
    title.className = "section-title";
    title.textContent = section.title;

    const sub = document.createElement("span");
    sub.className = "section-sub";

    head.append(title, sub);

    const refresh = async (): Promise<void> => {
      if (!section.getSubtitle) return;
      sub.textContent = await section.getSubtitle();
    };
    if (section.getSubtitle) sectionRefreshers.push(refresh);

    const actions = document.createElement("div");
    actions.className = "actions";

    for (const action of section.actions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "action-btn";
      btn.textContent = action.label;
      if (action.danger) btn.dataset.danger = "true";
      if (action.fullWidth) btn.dataset.full = "true";
      btn.addEventListener("click", () => {
        btn.disabled = true;
        void Promise.resolve(action.onClick({ refresh })).finally(() => {
          btn.disabled = false;
        });
      });
      actions.append(btn);
    }

    block.append(head, actions);
    panel.append(block);
  }

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fab";
  fab.setAttribute("aria-label", options.title);
  fab.setAttribute("aria-expanded", "false");
  fab.title = options.title;
  fab.innerHTML = PANDA_PEEK_SVG;

  let open = false;
  const setOpen = (next: boolean) => {
    open = next;
    panel.dataset.open = String(open);
    fab.setAttribute("aria-expanded", String(open));
    host.style.zIndex = String(open ? SETTINGS_OPEN_Z_INDEX : SETTINGS_Z_INDEX);
    if (open) {
      for (const refresh of sectionRefreshers) void refresh();
    }
  };

  fab.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!open);
  });

  if (typeof GM.registerMenuCommand === "function") {
    void GM.registerMenuCommand(options.menuLabel ?? "设置", () => {
      setOpen(true);
    });
  }

  const onOutsidePointer = (event: PointerEvent) => {
    if (!open) return;
    if (event.composedPath().includes(host)) return;
    setOpen(false);
  };
  const onKeydown = (event: KeyboardEvent) => {
    if (open && event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
    }
  };

  document.addEventListener("pointerdown", onOutsidePointer, true);
  document.addEventListener("keydown", onKeydown, true);

  wrap.append(panel, fab);
  shadow.append(style, wrap);
  document.body.append(host);
}
