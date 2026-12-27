// ==UserScript==
// @name         CopyPeek
// @namespace    https://github.com/yamipot/peeks
// @version      261227.1906
// @description  CopyManga reader powered by EhPeek/reader
// @description:zh-CN  基于 EhPeek reader 的拷贝漫画阅读器
// @license      MIT
// @match        *://mangacopy.com/comic/*
// @match        *://mangacopy.com/web/person/*
// @match        *://mangacopy.com/h5
// @match        *://mangacopy.com/h5/*
// @match        *://*.mangacopy.com/comic/*
// @match        *://*.mangacopy.com/web/person/*
// @match        *://*.mangacopy.com/h5
// @match        *://*.mangacopy.com/h5/*
// @match        *://2026copy.com/comic/*
// @match        *://2026copy.com/web/person/*
// @match        *://2026copy.com/h5
// @match        *://2026copy.com/h5/*
// @match        *://*.2026copy.com/comic/*
// @match        *://*.2026copy.com/web/person/*
// @match        *://*.2026copy.com/h5
// @match        *://*.2026copy.com/h5/*
// @match        *://2025copy.com/comic/*
// @match        *://2025copy.com/web/person/*
// @match        *://2025copy.com/h5
// @match        *://2025copy.com/h5/*
// @match        *://*.2025copy.com/comic/*
// @match        *://*.2025copy.com/web/person/*
// @match        *://*.2025copy.com/h5
// @match        *://*.2025copy.com/h5/*
// @match        *://copy20.com/comic/*
// @match        *://copy20.com/web/person/*
// @match        *://copy20.com/h5
// @match        *://copy20.com/h5/*
// @match        *://*.copy20.com/comic/*
// @match        *://*.copy20.com/web/person/*
// @match        *://*.copy20.com/h5
// @match        *://*.copy20.com/h5/*
// @match        *://copy5000.com/comic/*
// @match        *://copy5000.com/web/person/*
// @match        *://copy5000.com/h5
// @match        *://copy5000.com/h5/*
// @match        *://*.copy5000.com/comic/*
// @match        *://*.copy5000.com/web/person/*
// @match        *://*.copy5000.com/h5
// @match        *://*.copy5000.com/h5/*
// @match        *://*.copymanga.tv/comic/*
// @match        *://*.copymanga.tv/web/person/*
// @match        *://*.copymanga.tv/h5
// @match        *://*.copymanga.tv/h5/*
// @match        *://*.copymanga.site/comic/*
// @match        *://*.copymanga.site/web/person/*
// @match        *://*.copymanga.site/h5
// @match        *://*.copymanga.site/h5/*
// @match        *://*.copymanga.org/comic/*
// @match        *://*.copymanga.org/web/person/*
// @match        *://*.copymanga.org/h5
// @match        *://*.copymanga.org/h5/*
// @match        *://copymanga.com/comic/*
// @match        *://copymanga.com/web/person/*
// @match        *://copymanga.com/h5
// @match        *://copymanga.com/h5/*
// @match        *://*.copymanga.com/comic/*
// @match        *://*.copymanga.com/web/person/*
// @match        *://*.copymanga.com/h5
// @match        *://*.copymanga.com/h5/*
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @grant        GM.listValues
// @grant        GM.registerMenuCommand
// @grant        GM.download
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_registerMenuCommand
// @grant        GM_download
// @grant        unsafeWindow
// @run-at       document-start
// @noframes
// @updateURL    https://github.com/yamipot/peeks/raw/build-master/copypeek.user.js
// @downloadURL  https://github.com/yamipot/peeks/raw/build-master/copypeek.user.js
// ==/UserScript==

/*
This helper script bridges compatibility between the Greasemonkey 4 APIs and
existing/legacy APIs.  Say for example your user script includes

    // @grant GM_getValue

And you'd like to be compatible with both Greasemonkey 3 and Greasemonkey 4
(and for that matter all versions of Violentmonkey, Tampermonkey, and any other
user script engine).  Add:

    // @grant GM.getValue
    // @require https://greasemonkey.github.io/gm4-polyfill/gm4-polyfill.js

And switch to the new (GM-dot) APIs, which return promises.  If your script
is running in an engine that does not provide the new asynchronous APIs, this
helper will add them, based on the old APIs.

If you use `await` at the top level, you'll need to wrap your script in an
`async` function to be compatible with any user script engine besides
Greasemonkey 4.

    (async () => {
    let x = await GM.getValue('x');
    })();
*/

if (typeof GM == 'undefined') {
  this.GM = {};
}


if (typeof GM_addStyle == 'undefined') {
  this.GM_addStyle = (aCss) => {
    'use strict';
    let head = document.getElementsByTagName('head')[0];
    if (head) {
      let style = document.createElement('style');
      style.setAttribute('type', 'text/css');
      style.textContent = aCss;
      head.appendChild(style);
      return style;
    }
    return null;
  };
}


if (typeof GM_registerMenuCommand == 'undefined') {
  this.GM_registerMenuCommand = (caption, commandFunc, accessKey) => {
    if (!document.body) {
      if (document.readyState === 'loading'
        && document.documentElement && document.documentElement.localName === 'html') {
        new MutationObserver((mutations, observer) => {
          if (document.body) {
            observer.disconnect();
            GM_registerMenuCommand(caption, commandFunc, accessKey);
          }
        }).observe(document.documentElement, {childList: true});
      } else {
        console.error('GM_registerMenuCommand got no body.');
      }
      return;
    }
    let contextMenu = document.body.getAttribute('contextmenu');
    let menu = (contextMenu ? document.querySelector('menu#' + contextMenu) : null);
    if (!menu) {
      menu = document.createElement('menu');
      menu.setAttribute('id', 'gm-registered-menu');
      menu.setAttribute('type', 'context');
      document.body.appendChild(menu);
      document.body.setAttribute('contextmenu', 'gm-registered-menu');
    }
    let menuItem = document.createElement('menuitem');
    menuItem.textContent = caption;
    menuItem.addEventListener('click', commandFunc, true);
    menu.appendChild(menuItem);
  };
}


if (typeof GM_getResourceText == 'undefined') {
  this.GM_getResourceText = (aRes) => {
    'use strict';
    return GM.getResourceUrl(aRes)
      .then(url => fetch(url))
      .then(resp => resp.text())
      .catch(function(error) {
        GM.log('Request failed', error);
        return null;
      });
  };
}


Object.entries({
  'log': console.log.bind(console),  // Pale Moon compatibility.  See #13.
  'info': GM_info,
}).forEach(([newKey, old]) => {
  if (old && (typeof GM[newKey] == 'undefined')) {
    GM[newKey] = old;
  }
});


Object.entries({
  'GM_addStyle': 'addStyle',
  'GM_deleteValue': 'deleteValue',
  'GM_getResourceURL': 'getResourceUrl',
  'GM_getValue': 'getValue',
  'GM_listValues': 'listValues',
  'GM_notification': 'notification',
  'GM_openInTab': 'openInTab',
  'GM_registerMenuCommand': 'registerMenuCommand',
  'GM_setClipboard': 'setClipboard',
  'GM_setValue': 'setValue',
  'GM_xmlhttpRequest': 'xmlHttpRequest',
  'GM_getResourceText': 'getResourceText',
}).forEach(([oldKey, newKey]) => {
  let old = this[oldKey];
  if (old && (typeof GM[newKey] == 'undefined')) {
    GM[newKey] = function(...args) {
      return new Promise((resolve, reject) => {
        try {
          resolve(old.apply(this, args));
        } catch (e) {
          reject(e);
        }
      });
    };
  }
});

"use strict";
(() => {
  // ../../../ehpeek/packages/reader/dist/chunk-XNDMJWHI.js
  var DEFAULT_ASPECT_RATIO = 1.42, SUPPORTED_IMAGE_EXTS = /* @__PURE__ */ new Set(["avif", "bmp", "gif", "jpeg", "jpg", "png", "webp"]);
  function clamp(value, min, max) {
    return max < min ? min : Math.min(max, Math.max(min, value));
  }
  function normalizedAspectRatio(value, fallback) {
    return value && Number.isFinite(value) && value > 0 ? value : fallback;
  }
  function positiveNumber(value) {
    return value && Number.isFinite(value) && value > 0 ? value : null;
  }
  function stopEvent(event) {
    event.stopPropagation();
  }
  function registerGlobalStyle(id, css) {
    if (!css || document.getElementById(id))
      return;
    let style2 = document.createElement("style");
    style2.id = id, style2.textContent = css, (document.head ?? document.documentElement).append(style2);
  }
  function widgetClass(base, props) {
    let toggles = Object.entries(props.classList ?? {}).filter(([, enabled]) => enabled).map(([name]) => name);
    return [base, props.class ?? "", ...toggles].join(" ");
  }
  function createImageListSource(options) {
    let images = options.images, aspectRatio = options.aspectRatio ?? DEFAULT_ASPECT_RATIO, pageUrl = options.pageUrl ?? "", previewItems = options.preview ? images.map((url, index) => ({
      aspectRatio,
      pageNum: index + 1,
      pageUrl,
      thumbnail: {
        backgroundPosition: "",
        backgroundRepeat: "",
        backgroundSize: "",
        kind: "image",
        url,
        width: 160,
        height: Math.round(160 * aspectRatio)
      }
    })) : [];
    return {
      totalPages: images.length,
      initialPageNum: 1,
      aspectRatio,
      initialPreviewItems: previewItems,
      getPages: async (pageNums) => pageNums.flatMap(
        (pageNum) => pageNum >= 1 && pageNum <= images.length ? [{ pageNum, url: pageUrl, aspectRatio }] : []
      ),
      getPreviewItems: async (pageNums) => previewItems.length === 0 ? [] : pageNums.flatMap((pageNum) => {
        let item = previewItems[pageNum - 1];
        return item ? [item] : [];
      }),
      loadImage: async (page) => {
        let pageNum = page.pageNum ?? 1, imageUrl = images[pageNum - 1];
        if (!imageUrl)
          throw new Error(`Missing image for page ${pageNum}.`);
        let ext = imageExtension(imageUrl) || "webp";
        return {
          imageUrl,
          fileName: options.fileName ? options.fileName(pageNum, imageUrl, ext) : `page-${pageNum}.${ext}`
        };
      }
    };
  }
  function imageExtension(url) {
    try {
      let ext = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "").match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase() ?? "";
      return SUPPORTED_IMAGE_EXTS.has(ext) ? ext : "";
    } catch {
      return "";
    }
  }

  // ../../../ehpeek/packages/reader/dist/chunk-PKBMQBKP.js
  var __defProp = Object.defineProperty, __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: !0, configurable: !0, writable: !0, value }) : obj[key] = value, __publicField = (obj, key, value) => __defNormalProp(obj, typeof key != "symbol" ? key + "" : key, value);

  // ../../node_modules/.pnpm/solid-js@1.9.21/node_modules/solid-js/dist/solid.js
  var sharedConfig = {
    context: void 0,
    registry: void 0,
    effects: void 0,
    done: !1,
    getContextId() {
      return getContextId(this.context.count);
    },
    getNextContextId() {
      return getContextId(this.context.count++);
    }
  };
  function getContextId(count) {
    let num = String(count), len = num.length - 1;
    return sharedConfig.context.id + (len ? String.fromCharCode(96 + len) : "") + num;
  }
  function setHydrateContext(context) {
    sharedConfig.context = context;
  }
  function nextHydrateContext() {
    return {
      ...sharedConfig.context,
      id: sharedConfig.getNextContextId(),
      count: 0
    };
  }
  var IS_DEV = !1, equalFn = (a, b) => a === b, $PROXY = /* @__PURE__ */ Symbol("solid-proxy"), SUPPORTS_PROXY = typeof Proxy == "function", $TRACK = /* @__PURE__ */ Symbol("solid-track");
  var signalOptions = {
    equals: equalFn
  }, ERROR = null, runEffects = runQueue, STALE = 1, PENDING = 2, UNOWNED = {
    owned: null,
    cleanups: null,
    context: null,
    owner: null
  };
  var Owner = null, Transition = null, Scheduler = null, ExternalSourceConfig = null, Listener = null, Updates = null, Effects = null, ExecCount = 0;
  function createRoot(fn, detachedOwner) {
    let listener = Listener, owner = Owner, unowned = fn.length === 0, current = detachedOwner === void 0 ? owner : detachedOwner, root = unowned ? UNOWNED : {
      owned: null,
      cleanups: null,
      context: current ? current.context : null,
      owner: current
    }, updateFn = unowned ? fn : () => fn(createDisposer(root));
    Owner = root, Listener = null;
    try {
      return runUpdates(updateFn, !0);
    } finally {
      Listener = listener, Owner = owner;
    }
  }
  function createDisposer(root) {
    return () => untrack(() => cleanNode(root));
  }
  function createSignal(value, options) {
    options = options ? Object.assign({}, signalOptions, options) : signalOptions;
    let s = {
      value,
      observers: null,
      observerSlots: null,
      comparator: options.equals || void 0
    }, setter = (value2) => (typeof value2 == "function" && (Transition && Transition.running && Transition.sources.has(s) ? value2 = value2(s.tValue) : value2 = value2(s.value)), writeSignal(s, value2));
    return [readSignal.bind(s), setter];
  }
  function createRenderEffect(fn, value, options) {
    let c = createComputation(fn, value, !1, STALE);
    Scheduler && Transition && Transition.running ? Updates.push(c) : updateComputation(c);
  }
  function createEffect(fn, value, options) {
    runEffects = runUserEffects;
    let c = createComputation(fn, value, !1, STALE), s = SuspenseContext && useContext(SuspenseContext);
    s && (c.suspense = s), (!options || !options.render) && (c.user = !0), Effects ? Effects.push(c) : updateComputation(c);
  }
  function createMemo(fn, value, options) {
    options = options ? Object.assign({}, signalOptions, options) : signalOptions;
    let c = createComputation(fn, value, !0, 0);
    return c.observers = null, c.observerSlots = null, c.comparator = options.equals || void 0, Scheduler && Transition && Transition.running ? (c.tState = STALE, Updates.push(c)) : updateComputation(c), readSignal.bind(c);
  }
  function batch(fn) {
    return runUpdates(fn, !1);
  }
  function untrack(fn) {
    if (!ExternalSourceConfig && Listener === null) return fn();
    let listener = Listener;
    Listener = null;
    try {
      return ExternalSourceConfig ? ExternalSourceConfig.untrack(fn) : fn();
    } finally {
      Listener = listener;
    }
  }
  function on(deps, fn, options) {
    let isArray = Array.isArray(deps), prevInput, defer = options && options.defer;
    return (prevValue) => {
      let input;
      if (isArray) {
        input = Array(deps.length);
        for (let i = 0; i < deps.length; i++) input[i] = deps[i]();
      } else input = deps();
      if (defer)
        return defer = !1, prevValue;
      let result = untrack(() => fn(input, prevInput, prevValue));
      return prevInput = input, result;
    };
  }
  function onMount(fn) {
    createEffect(() => untrack(fn));
  }
  function onCleanup(fn) {
    return Owner === null || (Owner.cleanups === null ? Owner.cleanups = [fn] : Owner.cleanups.push(fn)), fn;
  }
  function catchError(fn, handler) {
    ERROR || (ERROR = /* @__PURE__ */ Symbol("error")), Owner = createComputation(void 0, void 0, !0), Owner.context = {
      ...Owner.context,
      [ERROR]: [handler]
    }, Transition && Transition.running && Transition.sources.add(Owner);
    try {
      return fn();
    } catch (err) {
      handleError(err);
    } finally {
      Owner = Owner.owner;
    }
  }
  function getListener() {
    return Listener;
  }
  function getOwner() {
    return Owner;
  }
  function runWithOwner(o, fn) {
    let prev = Owner, prevListener = Listener;
    Owner = o, Listener = null;
    try {
      return runUpdates(fn, !0);
    } catch (err) {
      handleError(err);
    } finally {
      Owner = prev, Listener = prevListener;
    }
  }
  function startTransition(fn) {
    if (Transition && Transition.running)
      return fn(), Transition.done;
    let l = Listener, o = Owner;
    return Promise.resolve().then(() => {
      Listener = l, Owner = o;
      let t;
      return (Scheduler || SuspenseContext) && (t = Transition || (Transition = {
        sources: /* @__PURE__ */ new Set(),
        effects: [],
        promises: /* @__PURE__ */ new Set(),
        disposed: /* @__PURE__ */ new Set(),
        queue: /* @__PURE__ */ new Set(),
        running: !0
      }), t.done || (t.done = new Promise((res) => t.resolve = res)), t.running = !0), runUpdates(fn, !1), Listener = Owner = null, t ? t.done : void 0;
    });
  }
  var [transPending, setTransPending] = /* @__PURE__ */ createSignal(!1);
  function createContext(defaultValue, options) {
    let id = /* @__PURE__ */ Symbol("context");
    return {
      id,
      Provider: createProvider(id),
      defaultValue
    };
  }
  function useContext(context) {
    let value;
    return Owner && Owner.context && (value = Owner.context[context.id]) !== void 0 ? value : context.defaultValue;
  }
  function children(fn) {
    let children2 = createMemo(fn), memo2 = createMemo(() => resolveChildren(children2()));
    return memo2.toArray = () => {
      let c = memo2();
      return Array.isArray(c) ? c : c != null ? [c] : [];
    }, memo2;
  }
  var SuspenseContext;
  function repairObserverSlots(source) {
    source.observerSlots = source.observers.map((observer, slot) => {
      let sources = observer.sources;
      if (!sources) return -1;
      for (let i = sources.length - 1; i >= 0; i--)
        if (sources[i] === source && observer.sourceSlots && observer.sourceSlots[i] === slot) return i;
      return sources.lastIndexOf(source);
    });
  }
  function readSignal() {
    let runningTransition = Transition && Transition.running;
    if (this.sources && (runningTransition ? this.tState : this.state))
      if ((runningTransition ? this.tState : this.state) === STALE) updateComputation(this);
      else {
        let updates = Updates;
        Updates = null, runUpdates(() => lookUpstream(this), !1), Updates = updates;
      }
    if (Listener) {
      let observers = this.observers;
      if (!observers || observers[observers.length - 1] !== Listener) {
        let sSlot = observers ? observers.length : 0;
        if (Listener.sources)
          Listener.sources.push(this), Listener.sourceSlots.push(sSlot);
        else {
          let sources = [this], sourceSlots = [sSlot];
          Listener.sources = sources, Listener.sourceSlots = sourceSlots;
        }
        if (observers)
          (!this.observerSlots || this.observerSlots.length !== observers.length) && repairObserverSlots(this), observers.push(Listener), this.observerSlots.push(Listener.sources.length - 1);
        else {
          let newObservers = [Listener], newObserverSlots = [Listener.sources.length - 1];
          this.observers = newObservers, this.observerSlots = newObserverSlots;
        }
      }
    }
    return runningTransition && Transition.sources.has(this) ? this.tValue : this.value;
  }
  function writeSignal(node, value, isComp) {
    let current = Transition && Transition.running && Transition.sources.has(node) ? node.tValue : node.value;
    if (!node.comparator || !node.comparator(current, value)) {
      if (Transition) {
        let TransitionRunning = Transition.running;
        (TransitionRunning || !isComp && Transition.sources.has(node)) && (Transition.sources.add(node), node.tValue = value), TransitionRunning || (node.value = value);
      } else node.value = value;
      node.observers && node.observers.length && runUpdates(() => {
        for (let i = 0; i < node.observers.length; i += 1) {
          let o = node.observers[i], TransitionRunning = Transition && Transition.running;
          TransitionRunning && Transition.disposed.has(o) || ((TransitionRunning ? !o.tState : !o.state) && (o.pure ? Updates.push(o) : Effects.push(o), o.observers && markDownstream(o)), TransitionRunning ? o.tState = STALE : o.state = STALE);
        }
        if (Updates.length > 1e6)
          throw Updates = [], new Error();
      }, !1);
    }
    return value;
  }
  function updateComputation(node) {
    if (!node.fn) return;
    cleanNode(node, !0);
    let time = ExecCount;
    runComputation(node, Transition && Transition.running && Transition.sources.has(node) ? node.tValue : node.value, time), Transition && !Transition.running && Transition.sources.has(node) && queueMicrotask(() => {
      runUpdates(() => {
        Transition && (Transition.running = !0), Listener = Owner = node, runComputation(node, node.tValue, time), Listener = Owner = null;
      }, !1);
    });
  }
  function runComputation(node, value, time) {
    let nextValue, owner = Owner, listener = Listener;
    Listener = Owner = node;
    try {
      nextValue = node.fn(value);
    } catch (err) {
      return node.pure && (Transition && Transition.running ? (node.tState = STALE, node.tOwned && node.tOwned.forEach((n) => cleanNode(n)), node.tOwned = void 0) : (node.state = STALE, node.owned && node.owned.forEach((n) => cleanNode(n)), node.owned = null)), node.updatedAt = time + 1, handleError(err);
    } finally {
      Listener = listener, Owner = owner;
    }
    (!node.updatedAt || node.updatedAt <= time) && (node.updatedAt != null && "observers" in node ? writeSignal(node, nextValue, !0) : Transition && Transition.running && node.pure ? (Transition.sources.has(node) || (node.value = nextValue), Transition.sources.add(node), node.tValue = nextValue) : node.value = nextValue, node.updatedAt = time);
  }
  function createComputation(fn, init, pure, state = STALE, options) {
    let c = {
      fn,
      state,
      updatedAt: null,
      owned: null,
      sources: null,
      sourceSlots: null,
      cleanups: null,
      value: init,
      owner: Owner,
      context: Owner ? Owner.context : null,
      pure
    };
    if (Transition && Transition.running && (c.state = 0, c.tState = state), Owner === null || Owner !== UNOWNED && (Transition && Transition.running && Owner.pure ? Owner.tOwned ? Owner.tOwned.push(c) : Owner.tOwned = [c] : Owner.owned ? Owner.owned.push(c) : Owner.owned = [c]), ExternalSourceConfig && c.fn) {
      let sourceFn = c.fn, [track, trigger] = createSignal(void 0, {
        equals: !1
      }), ordinary = ExternalSourceConfig.factory(sourceFn, trigger);
      onCleanup(() => ordinary.dispose());
      let inTransition, trackedOrdinary = !1, triggerInTransition = () => startTransition(trigger).then(() => {
        inTransition && (inTransition.dispose(), inTransition = void 0, trackedOrdinary || trigger());
      });
      c.fn = (x) => (track(), Transition && Transition.running ? (inTransition || (inTransition = ExternalSourceConfig.factory(sourceFn, triggerInTransition)), inTransition.track(x)) : (trackedOrdinary = !0, ordinary.track(x)));
    }
    return c;
  }
  function runTop(node) {
    let runningTransition = Transition && Transition.running;
    if ((runningTransition ? node.tState : node.state) === 0) return;
    if ((runningTransition ? node.tState : node.state) === PENDING) return lookUpstream(node);
    if (node.suspense && untrack(node.suspense.inFallback)) return node.suspense.effects.push(node);
    let ancestors = [node];
    for (; (node = node.owner) && (!node.updatedAt || node.updatedAt < ExecCount); ) {
      if (runningTransition && Transition.disposed.has(node)) return;
      (runningTransition ? node.tState : node.state) && ancestors.push(node);
    }
    for (let i = ancestors.length - 1; i >= 0; i--) {
      if (node = ancestors[i], runningTransition) {
        let top = node, prev = ancestors[i + 1];
        for (; (top = top.owner) && top !== prev; )
          if (Transition.disposed.has(top)) return;
      }
      if ((runningTransition ? node.tState : node.state) === STALE)
        updateComputation(node);
      else if ((runningTransition ? node.tState : node.state) === PENDING) {
        let updates = Updates;
        Updates = null, runUpdates(() => lookUpstream(node, ancestors[0]), !1), Updates = updates;
      }
    }
  }
  function runUpdates(fn, init) {
    if (Updates) return fn();
    let wait = !1;
    init || (Updates = []), Effects ? wait = !0 : Effects = [], ExecCount++;
    try {
      let res = fn();
      return completeUpdates(wait), res;
    } catch (err) {
      wait || (Effects = null), Updates = null, handleError(err);
    }
  }
  function completeUpdates(wait) {
    if (Updates && (Scheduler && Transition && Transition.running ? scheduleQueue(Updates) : runQueue(Updates), Updates = null), wait) return;
    let res;
    if (Transition) {
      if (!Transition.promises.size && !Transition.queue.size) {
        let sources = Transition.sources, disposed = Transition.disposed;
        Effects.push.apply(Effects, Transition.effects), res = Transition.resolve;
        for (let e2 of Effects)
          "tState" in e2 && (e2.state = e2.tState), delete e2.tState;
        Transition = null, runUpdates(() => {
          for (let d of disposed) cleanNode(d);
          for (let v of sources) {
            if (v.value = v.tValue, v.owned)
              for (let i = 0, len = v.owned.length; i < len; i++) cleanNode(v.owned[i]);
            v.tOwned && (v.owned = v.tOwned), delete v.tValue, delete v.tOwned, v.tState = 0;
          }
          setTransPending(!1);
        }, !1);
      } else if (Transition.running) {
        Transition.running = !1, Transition.effects.push.apply(Transition.effects, Effects), Effects = null, setTransPending(!0);
        return;
      }
    }
    let e = Effects;
    Effects = null, e.length && runUpdates(() => runEffects(e), !1), res && res();
  }
  function runQueue(queue) {
    for (let i = 0; i < queue.length; i++) runTop(queue[i]);
  }
  function scheduleQueue(queue) {
    for (let i = 0; i < queue.length; i++) {
      let item = queue[i], tasks = Transition.queue;
      tasks.has(item) || (tasks.add(item), Scheduler(() => {
        tasks.delete(item), runUpdates(() => {
          Transition.running = !0, runTop(item);
        }, !1), Transition && (Transition.running = !1);
      }));
    }
  }
  function runUserEffects(queue) {
    let i, userLength = 0;
    for (i = 0; i < queue.length; i++) {
      let e = queue[i];
      e.user ? queue[userLength++] = e : runTop(e);
    }
    if (sharedConfig.context) {
      if (sharedConfig.count) {
        sharedConfig.effects || (sharedConfig.effects = []), sharedConfig.effects.push(...queue.slice(0, userLength));
        return;
      }
      setHydrateContext();
    }
    for (sharedConfig.effects && (sharedConfig.done || !sharedConfig.count) && (queue = [...sharedConfig.effects, ...queue], userLength += sharedConfig.effects.length, delete sharedConfig.effects), i = 0; i < userLength; i++) runTop(queue[i]);
  }
  function lookUpstream(node, ignore) {
    let runningTransition = Transition && Transition.running;
    runningTransition ? node.tState = 0 : node.state = 0;
    for (let i = 0; i < node.sources.length; i += 1) {
      let source = node.sources[i];
      if (source.sources) {
        let state = runningTransition ? source.tState : source.state;
        state === STALE ? source !== ignore && (!source.updatedAt || source.updatedAt < ExecCount) && runTop(source) : state === PENDING && lookUpstream(source, ignore);
      }
    }
  }
  function markDownstream(node) {
    let runningTransition = Transition && Transition.running;
    for (let i = 0; i < node.observers.length; i += 1) {
      let o = node.observers[i];
      (runningTransition ? !o.tState : !o.state) && (runningTransition ? o.tState = PENDING : o.state = PENDING, o.pure ? Updates.push(o) : Effects.push(o), o.observers && markDownstream(o));
    }
  }
  function releaseTransitionSource(node) {
    Transition && Transition.sources.has(node) && (Transition.sources.delete(node), delete node.tValue);
  }
  function cleanNode(node, recompute) {
    let i;
    if (node.sources)
      for (; node.sources.length; ) {
        let source = node.sources.pop(), index = node.sourceSlots.pop(), obs = source.observers;
        if (obs && obs.length) {
          (!source.observerSlots || source.observerSlots.length !== obs.length) && repairObserverSlots(source);
          let n = obs.pop(), s = source.observerSlots.pop();
          index < obs.length && (n.sourceSlots[s] = index, obs[index] = n, source.observerSlots[index] = s);
        }
        !recompute && (!obs || !obs.length) && Transition && releaseTransitionSource(source);
      }
    if (node.tOwned) {
      for (i = node.tOwned.length - 1; i >= 0; i--) cleanNode(node.tOwned[i]);
      delete node.tOwned;
    }
    if (Transition && Transition.running && node.pure)
      reset(node, !0);
    else if (node.owned) {
      for (i = node.owned.length - 1; i >= 0; i--) cleanNode(node.owned[i]);
      node.owned = null;
    }
    if (recompute || releaseTransitionSource(node), node.cleanups) {
      for (i = node.cleanups.length - 1; i >= 0; i--) node.cleanups[i]();
      node.cleanups = null;
    }
    Transition && Transition.running ? node.tState = 0 : node.state = 0;
  }
  function reset(node, top) {
    if (top || (node.tState = 0, Transition.disposed.add(node), releaseTransitionSource(node)), node.owned)
      for (let i = 0; i < node.owned.length; i++) reset(node.owned[i]);
  }
  function castError(err) {
    return err instanceof Error ? err : new Error(typeof err == "string" ? err : "Unknown error", {
      cause: err
    });
  }
  function runErrors(err, fns, owner) {
    try {
      for (let f of fns) f(err);
    } catch (e) {
      handleError(e, owner && owner.owner || null);
    }
  }
  function handleError(err, owner = Owner) {
    let fns = ERROR && owner && owner.context && owner.context[ERROR], error = castError(err);
    if (!fns) throw error;
    Effects ? Effects.push({
      fn() {
        runErrors(error, fns, owner);
      },
      state: STALE
    }) : runErrors(error, fns, owner);
  }
  function resolveChildren(children2) {
    if (typeof children2 == "function" && !children2.length) return resolveChildren(children2());
    if (Array.isArray(children2)) {
      let results = [];
      for (let i = 0; i < children2.length; i++) {
        let result = resolveChildren(children2[i]);
        if (Array.isArray(result))
          if (result.length < 32768) results.push.apply(results, result);
          else for (let j = 0; j < result.length; j++) results.push(result[j]);
        else
          results.push(result);
      }
      return results;
    }
    return children2;
  }
  function createProvider(id, options) {
    return function(props) {
      let res;
      return createRenderEffect(() => res = untrack(() => (Owner.context = {
        ...Owner.context,
        [id]: props.value
      }, children(() => props.children))), void 0), res;
    };
  }
  var FALLBACK = /* @__PURE__ */ Symbol("fallback");
  function dispose(d) {
    for (let i = 0; i < d.length; i++) d[i]();
  }
  function mapArray(list, mapFn, options = {}) {
    let items = [], mapped = [], disposers = [], len = 0, indexes = mapFn.length > 1 ? [] : null;
    return onCleanup(() => dispose(disposers)), () => {
      let newItems = list() || [], newLen = newItems.length, i, j;
      return newItems[$TRACK], untrack(() => {
        let newIndices, newIndicesNext, temp, tempdisposers, tempIndexes, start, end, newEnd, item;
        if (newLen === 0)
          len !== 0 && (dispose(disposers), disposers = [], items = [], mapped = [], len = 0, indexes && (indexes = [])), options.fallback && (items = [FALLBACK], mapped[0] = createRoot((disposer) => (disposers[0] = disposer, options.fallback())), len = 1);
        else if (len === 0) {
          for (mapped = new Array(newLen), j = 0; j < newLen; j++)
            items[j] = newItems[j], mapped[j] = createRoot(mapper);
          len = newLen;
        } else {
          for (temp = new Array(newLen), tempdisposers = new Array(newLen), indexes && (tempIndexes = new Array(newLen)), start = 0, end = Math.min(len, newLen); start < end && items[start] === newItems[start]; start++) ;
          for (end = len - 1, newEnd = newLen - 1; end >= start && newEnd >= start && items[end] === newItems[newEnd]; end--, newEnd--)
            temp[newEnd] = mapped[end], tempdisposers[newEnd] = disposers[end], indexes && (tempIndexes[newEnd] = indexes[end]);
          for (newIndices = /* @__PURE__ */ new Map(), newIndicesNext = new Array(newEnd + 1), j = newEnd; j >= start; j--)
            item = newItems[j], i = newIndices.get(item), newIndicesNext[j] = i === void 0 ? -1 : i, newIndices.set(item, j);
          for (i = start; i <= end; i++)
            item = items[i], j = newIndices.get(item), j !== void 0 && j !== -1 ? (temp[j] = mapped[i], tempdisposers[j] = disposers[i], indexes && (tempIndexes[j] = indexes[i]), j = newIndicesNext[j], newIndices.set(item, j)) : disposers[i]();
          for (j = start; j < newLen; j++)
            j in temp ? (mapped[j] = temp[j], disposers[j] = tempdisposers[j], indexes && (indexes[j] = tempIndexes[j], indexes[j](j))) : mapped[j] = createRoot(mapper);
          mapped = mapped.slice(0, len = newLen), items = newItems.slice(0);
        }
        return mapped;
      });
      function mapper(disposer) {
        if (disposers[j] = disposer, indexes) {
          let [s, set] = createSignal(j);
          return indexes[j] = set, mapFn(newItems[j], s);
        }
        return mapFn(newItems[j]);
      }
    };
  }
  var hydrationEnabled = !1;
  function createComponent(Comp, props) {
    if (hydrationEnabled && sharedConfig.context) {
      let c = sharedConfig.context;
      setHydrateContext(nextHydrateContext());
      let r = untrack(() => Comp(props || {}));
      return setHydrateContext(c), r;
    }
    return untrack(() => Comp(props || {}));
  }
  function trueFn() {
    return !0;
  }
  var propTraps = {
    get(_, property, receiver) {
      return property === $PROXY ? receiver : _.get(property);
    },
    has(_, property) {
      return property === $PROXY ? !0 : _.has(property);
    },
    set: trueFn,
    deleteProperty: trueFn,
    getOwnPropertyDescriptor(_, property) {
      return {
        configurable: !0,
        enumerable: !0,
        get() {
          return _.get(property);
        },
        set: trueFn,
        deleteProperty: trueFn
      };
    },
    ownKeys(_) {
      return _.keys();
    }
  };
  function resolveSource(s) {
    return (s = typeof s == "function" ? s() : s) ? s : {};
  }
  function resolveSources() {
    for (let i = 0, length = this.length; i < length; ++i) {
      let v = this[i]();
      if (v !== void 0) return v;
    }
  }
  function mergeProps(...sources) {
    let proxy = !1;
    for (let i = 0; i < sources.length; i++) {
      let s = sources[i];
      proxy = proxy || !!s && $PROXY in s, sources[i] = typeof s == "function" ? (proxy = !0, createMemo(s)) : s;
    }
    if (SUPPORTS_PROXY && proxy)
      return new Proxy({
        get(property) {
          for (let i = sources.length - 1; i >= 0; i--) {
            let v = resolveSource(sources[i])[property];
            if (v !== void 0) return v;
          }
        },
        has(property) {
          for (let i = sources.length - 1; i >= 0; i--)
            if (property in resolveSource(sources[i])) return !0;
          return !1;
        },
        keys() {
          let keys = [];
          for (let i = 0; i < sources.length; i++) keys.push(...Object.keys(resolveSource(sources[i])));
          return [...new Set(keys)];
        }
      }, propTraps);
    let sourcesMap = {}, defined = /* @__PURE__ */ Object.create(null);
    for (let i = sources.length - 1; i >= 0; i--) {
      let source = sources[i];
      if (!source) continue;
      let sourceKeys = Object.getOwnPropertyNames(source);
      for (let i2 = sourceKeys.length - 1; i2 >= 0; i2--) {
        let key = sourceKeys[i2];
        if (key === "__proto__" || key === "constructor") continue;
        let desc = Object.getOwnPropertyDescriptor(source, key);
        if (!defined[key])
          defined[key] = desc.get ? {
            enumerable: !0,
            configurable: !0,
            get: resolveSources.bind(sourcesMap[key] = [desc.get.bind(source)])
          } : desc.value !== void 0 ? desc : void 0;
        else {
          let sources2 = sourcesMap[key];
          sources2 && (desc.get ? sources2.push(desc.get.bind(source)) : desc.value !== void 0 && sources2.push(() => desc.value));
        }
      }
    }
    let target = {}, definedKeys = Object.keys(defined);
    for (let i = definedKeys.length - 1; i >= 0; i--) {
      let key = definedKeys[i], desc = defined[key];
      desc && desc.get ? Object.defineProperty(target, key, desc) : target[key] = desc ? desc.value : void 0;
    }
    return target;
  }
  function splitProps(props, ...keys) {
    let len = keys.length;
    if (SUPPORTS_PROXY && $PROXY in props) {
      let blocked = len > 1 ? keys.flat() : keys[0], claimed = /* @__PURE__ */ new Set(), res = keys.map((k) => {
        let owned = k.filter((property) => !claimed.has(property) && (claimed.add(property), !0));
        return new Proxy({
          get(property) {
            return owned.includes(property) ? props[property] : void 0;
          },
          has(property) {
            return owned.includes(property) && property in props;
          },
          keys() {
            return owned.filter((property) => property in props);
          }
        }, propTraps);
      });
      return res.push(new Proxy({
        get(property) {
          return blocked.includes(property) ? void 0 : props[property];
        },
        has(property) {
          return blocked.includes(property) ? !1 : property in props;
        },
        keys() {
          return Object.keys(props).filter((k) => !blocked.includes(k));
        }
      }, propTraps)), res;
    }
    let objects = [];
    for (let i = 0; i <= len; i++)
      objects[i] = {};
    for (let propName of Object.getOwnPropertyNames(props)) {
      let keyIndex = len;
      for (let i = 0; i < keys.length; i++)
        if (keys[i].includes(propName)) {
          keyIndex = i;
          break;
        }
      let desc = Object.getOwnPropertyDescriptor(props, propName);
      !desc.get && !desc.set && desc.enumerable && desc.writable && desc.configurable ? objects[keyIndex][propName] = desc.value : Object.defineProperty(objects[keyIndex], propName, desc);
    }
    return objects;
  }
  var narrowedError = (name) => `Stale read from <${name}>.`;
  function For(props) {
    let fallback = "fallback" in props && {
      fallback: () => props.fallback
    };
    return createMemo(mapArray(() => props.each, props.children, fallback || void 0));
  }
  function Show(props) {
    let keyed = props.keyed, conditionValue = createMemo(() => props.when, void 0, void 0), condition = keyed ? conditionValue : createMemo(conditionValue, void 0, {
      equals: (a, b) => !a == !b
    });
    return createMemo(() => {
      let c = condition();
      if (c) {
        let child = props.children;
        return typeof child == "function" && child.length > 0 ? untrack(() => child(keyed ? c : () => {
          if (!untrack(condition)) throw narrowedError("Show");
          return conditionValue();
        })) : child;
      }
      return props.fallback;
    }, void 0, void 0);
  }
  var Errors;
  function ErrorBoundary(props) {
    let err;
    sharedConfig.context && sharedConfig.load && (err = sharedConfig.load(sharedConfig.getContextId()));
    let [errored, setErrored] = createSignal(err, void 0);
    return Errors || (Errors = /* @__PURE__ */ new Set()), Errors.add(setErrored), onCleanup(() => Errors.delete(setErrored)), createMemo(() => {
      let e;
      if (e = errored()) {
        let f = props.fallback;
        return typeof f == "function" && f.length ? untrack(() => f(e, () => setErrored())) : f;
      }
      return catchError(() => props.children, setErrored);
    }, void 0, void 0);
  }

  // ../../node_modules/.pnpm/solid-js@1.9.21/node_modules/solid-js/web/dist/web.js
  var booleans = [
    "allowfullscreen",
    "async",
    "alpha",
    "autofocus",
    "autoplay",
    "checked",
    "controls",
    "default",
    "disabled",
    "formnovalidate",
    "hidden",
    "indeterminate",
    "inert",
    "ismap",
    "loop",
    "multiple",
    "muted",
    "nomodule",
    "novalidate",
    "open",
    "playsinline",
    "readonly",
    "required",
    "reversed",
    "seamless",
    "selected",
    "adauctionheaders",
    "browsingtopics",
    "credentialless",
    "defaultchecked",
    "defaultmuted",
    "defaultselected",
    "defer",
    "disablepictureinpicture",
    "disableremoteplayback",
    "preservespitch",
    "shadowrootclonable",
    "shadowrootcustomelementregistry",
    "shadowrootdelegatesfocus",
    "shadowrootserializable",
    "sharedstoragewritable"
  ], Properties = /* @__PURE__ */ new Set([
    "className",
    "value",
    "readOnly",
    "noValidate",
    "formNoValidate",
    "isMap",
    "noModule",
    "playsInline",
    "adAuctionHeaders",
    "allowFullscreen",
    "browsingTopics",
    "defaultChecked",
    "defaultMuted",
    "defaultSelected",
    "disablePictureInPicture",
    "disableRemotePlayback",
    "preservesPitch",
    "shadowRootClonable",
    "shadowRootCustomElementRegistry",
    "shadowRootDelegatesFocus",
    "shadowRootSerializable",
    "sharedStorageWritable",
    ...booleans
  ]), ChildProperties = /* @__PURE__ */ new Set(["innerHTML", "textContent", "innerText", "children"]), Aliases = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(null), {
    className: "class",
    htmlFor: "for"
  }), PropAliases = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(null), {
    class: "className",
    novalidate: {
      $: "noValidate",
      FORM: 1
    },
    formnovalidate: {
      $: "formNoValidate",
      BUTTON: 1,
      INPUT: 1
    },
    ismap: {
      $: "isMap",
      IMG: 1
    },
    nomodule: {
      $: "noModule",
      SCRIPT: 1
    },
    playsinline: {
      $: "playsInline",
      VIDEO: 1
    },
    readonly: {
      $: "readOnly",
      INPUT: 1,
      TEXTAREA: 1
    },
    adauctionheaders: {
      $: "adAuctionHeaders",
      IFRAME: 1
    },
    allowfullscreen: {
      $: "allowFullscreen",
      IFRAME: 1
    },
    browsingtopics: {
      $: "browsingTopics",
      IMG: 1
    },
    defaultchecked: {
      $: "defaultChecked",
      INPUT: 1
    },
    defaultmuted: {
      $: "defaultMuted",
      AUDIO: 1,
      VIDEO: 1
    },
    defaultselected: {
      $: "defaultSelected",
      OPTION: 1
    },
    disablepictureinpicture: {
      $: "disablePictureInPicture",
      VIDEO: 1
    },
    disableremoteplayback: {
      $: "disableRemotePlayback",
      AUDIO: 1,
      VIDEO: 1
    },
    preservespitch: {
      $: "preservesPitch",
      AUDIO: 1,
      VIDEO: 1
    },
    shadowrootclonable: {
      $: "shadowRootClonable",
      TEMPLATE: 1
    },
    shadowrootdelegatesfocus: {
      $: "shadowRootDelegatesFocus",
      TEMPLATE: 1
    },
    shadowrootserializable: {
      $: "shadowRootSerializable",
      TEMPLATE: 1
    },
    sharedstoragewritable: {
      $: "sharedStorageWritable",
      IFRAME: 1,
      IMG: 1
    }
  });
  function getPropAlias(prop, tagName) {
    let a = PropAliases[prop];
    return typeof a == "object" ? a[tagName] ? a.$ : void 0 : a;
  }
  var DelegatedEvents = /* @__PURE__ */ new Set(["beforeinput", "click", "dblclick", "contextmenu", "focusin", "focusout", "input", "keydown", "keyup", "mousedown", "mousemove", "mouseout", "mouseover", "mouseup", "pointerdown", "pointermove", "pointerout", "pointerover", "pointerup", "touchend", "touchmove", "touchstart"]), SVGElements = /* @__PURE__ */ new Set([
    "altGlyph",
    "altGlyphDef",
    "altGlyphItem",
    "animate",
    "animateColor",
    "animateMotion",
    "animateTransform",
    "circle",
    "clipPath",
    "color-profile",
    "cursor",
    "defs",
    "desc",
    "ellipse",
    "feBlend",
    "feColorMatrix",
    "feComponentTransfer",
    "feComposite",
    "feConvolveMatrix",
    "feDiffuseLighting",
    "feDisplacementMap",
    "feDistantLight",
    "feDropShadow",
    "feFlood",
    "feFuncA",
    "feFuncB",
    "feFuncG",
    "feFuncR",
    "feGaussianBlur",
    "feImage",
    "feMerge",
    "feMergeNode",
    "feMorphology",
    "feOffset",
    "fePointLight",
    "feSpecularLighting",
    "feSpotLight",
    "feTile",
    "feTurbulence",
    "filter",
    "font",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "foreignObject",
    "g",
    "glyph",
    "glyphRef",
    "hkern",
    "image",
    "line",
    "linearGradient",
    "marker",
    "mask",
    "metadata",
    "missing-glyph",
    "mpath",
    "path",
    "pattern",
    "polygon",
    "polyline",
    "radialGradient",
    "rect",
    "set",
    "stop",
    "svg",
    "switch",
    "symbol",
    "text",
    "textPath",
    "tref",
    "tspan",
    "use",
    "view",
    "vkern"
  ]), SVGNamespace = {
    xlink: "http://www.w3.org/1999/xlink",
    xml: "http://www.w3.org/XML/1998/namespace"
  };
  var memo = (fn) => createMemo(() => fn());
  function reconcileArrays(parentNode, a, b) {
    let bLength = b.length, aEnd = a.length, bEnd = bLength, aStart = 0, bStart = 0, after = a[aEnd - 1].nextSibling, map = null;
    for (; aStart < aEnd || bStart < bEnd; ) {
      if (a[aStart] === b[bStart]) {
        aStart++, bStart++;
        continue;
      }
      for (; a[aEnd - 1] === b[bEnd - 1]; )
        aEnd--, bEnd--;
      if (aEnd === aStart) {
        let node = bEnd < bLength ? bStart ? b[bStart - 1].nextSibling : b[bEnd - bStart] : after;
        for (; bStart < bEnd; ) parentNode.insertBefore(b[bStart++], node);
      } else if (bEnd === bStart)
        for (; aStart < aEnd; )
          (!map || !map.has(a[aStart])) && a[aStart].remove(), aStart++;
      else if (a[aStart] === b[bEnd - 1] && b[bStart] === a[aEnd - 1]) {
        let node = a[--aEnd].nextSibling;
        parentNode.insertBefore(b[bStart++], a[aStart++].nextSibling), parentNode.insertBefore(b[--bEnd], node), a[aEnd] = b[bEnd];
      } else {
        if (!map) {
          map = /* @__PURE__ */ new Map();
          let i = bStart;
          for (; i < bEnd; ) map.set(b[i], i++);
        }
        let index = map.get(a[aStart]);
        if (index != null)
          if (bStart < index && index < bEnd) {
            let i = aStart, sequence = 1, t;
            for (; ++i < aEnd && i < bEnd && !((t = map.get(a[i])) == null || t !== index + sequence); )
              sequence++;
            if (sequence > index - bStart) {
              let node = a[aStart];
              for (; bStart < index; ) parentNode.insertBefore(b[bStart++], node);
            } else parentNode.replaceChild(b[bStart++], a[aStart++]);
          } else aStart++;
        else a[aStart++].remove();
      }
    }
  }
  var $$EVENTS = "_$DX_DELEGATE";
  function render(code, element, init, options = {}) {
    let disposer;
    return createRoot((dispose2) => {
      disposer = dispose2, element === document ? code() : insert(element, code(), !init && element.firstChild ? null : void 0, init);
    }, options.owner), () => {
      disposer(), element.textContent = "";
    };
  }
  var policy;
  function template(html, isImportNode, isSVG, isMathML) {
    let node, create = () => {
      let t = isMathML ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
      return t.innerHTML = policy ? policy.createHTML(html) : html, isSVG ? t.content.firstChild.firstChild : isMathML ? t.firstChild : t.content.firstChild;
    }, fn = isImportNode ? () => untrack(() => document.importNode(node || (node = create()), !0)) : () => (node || (node = create())).cloneNode(!0);
    return fn.cloneNode = fn, fn;
  }
  function delegateEvents(eventNames, document2 = window.document) {
    let e = document2[$$EVENTS] || (document2[$$EVENTS] = /* @__PURE__ */ new Set());
    for (let i = 0, l = eventNames.length; i < l; i++) {
      let name = eventNames[i];
      e.has(name) || (e.add(name), document2.addEventListener(name, eventHandler));
    }
  }
  function setAttribute(node, name, value) {
    isHydrating(node) || (value == null ? node.removeAttribute(name) : node.setAttribute(name, value));
  }
  function setAttributeNS(node, namespace, name, value) {
    isHydrating(node) || (value == null ? node.removeAttributeNS(namespace, name) : node.setAttributeNS(namespace, name, value));
  }
  function setBoolAttribute(node, name, value) {
    isHydrating(node) || (value ? node.setAttribute(name, "") : node.removeAttribute(name));
  }
  function className(node, value) {
    isHydrating(node) || (value == null ? node.removeAttribute("class") : node.className = value);
  }
  function addEventListener(node, name, handler, delegate) {
    if (delegate)
      Array.isArray(handler) ? (node[`$$${name}`] = handler[0], node[`$$${name}Data`] = handler[1]) : node[`$$${name}`] = handler;
    else if (Array.isArray(handler)) {
      let handlerFn = handler[0];
      node.addEventListener(name, handler[0] = (e) => handlerFn.call(node, handler[1], e));
    } else node.addEventListener(name, handler, typeof handler != "function" && handler);
  }
  function classList(node, value, prev = {}) {
    let classKeys = Object.keys(value || {}), prevKeys = Object.keys(prev), i, len;
    for (i = 0, len = prevKeys.length; i < len; i++) {
      let key = prevKeys[i];
      !key || key === "undefined" || value[key] || (toggleClassKey(node, key, !1), delete prev[key]);
    }
    for (i = 0, len = classKeys.length; i < len; i++) {
      let key = classKeys[i], classValue = !!value[key];
      !key || key === "undefined" || prev[key] === classValue || !classValue || (toggleClassKey(node, key, !0), prev[key] = classValue);
    }
    return prev;
  }
  function style(node, value, prev) {
    if (!value) return prev ? setAttribute(node, "style") : value;
    let nodeStyle = node.style;
    if (typeof value == "string") return nodeStyle.cssText = value;
    typeof prev == "string" && (nodeStyle.cssText = prev = void 0), prev || (prev = {}), value || (value = {});
    let v, s;
    for (s in prev)
      value[s] == null && nodeStyle.removeProperty(s), delete prev[s];
    for (s in value)
      v = value[s], v !== prev[s] && (nodeStyle.setProperty(s, v), prev[s] = v);
    return prev;
  }
  function setStyleProperty(node, name, value) {
    value != null ? node.style.setProperty(name, value) : node.style.removeProperty(name);
  }
  function spread(node, props = {}, isSVG, skipChildren) {
    let prevProps = {};
    return skipChildren || createRenderEffect(() => prevProps.children = insertExpression(node, props.children, prevProps.children)), createRenderEffect(() => typeof props.ref == "function" && use(props.ref, node)), createRenderEffect(() => assign(node, props, isSVG, !0, prevProps, !0)), prevProps;
  }
  function use(fn, element, arg) {
    return untrack(() => fn(element, arg));
  }
  function insert(parent, accessor, marker, initial) {
    if (marker !== void 0 && !initial && (initial = []), typeof accessor != "function") return insertExpression(parent, accessor, initial, marker);
    createRenderEffect((current) => insertExpression(parent, accessor(), current, marker), initial);
  }
  function assign(node, props, isSVG, skipChildren, prevProps = {}, skipRef = !1) {
    props || (props = {});
    for (let prop in prevProps)
      if (!(prop in props)) {
        if (prop === "children") continue;
        prevProps[prop] = assignProp(node, prop, null, prevProps[prop], isSVG, skipRef, props);
      }
    for (let prop in props) {
      if (prop === "children") {
        skipChildren || insertExpression(node, props.children);
        continue;
      }
      let value = props[prop];
      prevProps[prop] = assignProp(node, prop, value, prevProps[prop], isSVG, skipRef, props);
    }
  }
  function getNextElement(template2) {
    let node, key;
    return !isHydrating() || !(node = sharedConfig.registry.get(key = getHydrationKey())) ? template2() : (sharedConfig.completed && sharedConfig.completed.add(node), sharedConfig.registry.delete(key), node);
  }
  function isHydrating(node) {
    return !!sharedConfig.context && !sharedConfig.done && (!node || node.isConnected);
  }
  function toPropertyName(name) {
    return name.toLowerCase().replace(/-([a-z])/g, (_, w) => w.toUpperCase());
  }
  function toggleClassKey(node, key, value) {
    let classNames = key.trim().split(/\s+/);
    for (let i = 0, nameLen = classNames.length; i < nameLen; i++) node.classList.toggle(classNames[i], value);
  }
  function assignProp(node, prop, value, prev, isSVG, skipRef, props) {
    let isCE, isProp, isChildProp, propAlias, forceProp;
    if (prop === "style") return style(node, value, prev);
    if (prop === "classList") return classList(node, value, prev);
    if (value === prev) return prev;
    if (prop === "ref")
      skipRef || value(node);
    else if (prop.slice(0, 3) === "on:") {
      let e = prop.slice(3);
      prev && node.removeEventListener(e, prev, typeof prev != "function" && prev), value && node.addEventListener(e, value, typeof value != "function" && value);
    } else if (prop.slice(0, 10) === "oncapture:") {
      let e = prop.slice(10);
      prev && node.removeEventListener(e, prev, !0), value && node.addEventListener(e, value, !0);
    } else if (prop.slice(0, 2) === "on") {
      let name = prop.slice(2).toLowerCase(), delegate = DelegatedEvents.has(name);
      if (!delegate && prev) {
        let h = Array.isArray(prev) ? prev[0] : prev;
        node.removeEventListener(name, h);
      }
      (delegate || value) && (addEventListener(node, name, value, delegate), delegate && delegateEvents([name]));
    } else if (prop.slice(0, 5) === "attr:")
      setAttribute(node, prop.slice(5), value);
    else if (prop.slice(0, 5) === "bool:")
      setBoolAttribute(node, prop.slice(5), value);
    else if ((forceProp = prop.slice(0, 5) === "prop:") || (isChildProp = ChildProperties.has(prop)) || !isSVG && ((propAlias = getPropAlias(prop, node.tagName)) || (isProp = Properties.has(prop))) || (isCE = node.nodeName.includes("-") || "is" in props)) {
      if (forceProp)
        prop = prop.slice(5), isProp = !0;
      else if (isHydrating(node)) return value;
      prop === "class" || prop === "className" ? className(node, value) : isCE && !isProp && !isChildProp ? node[toPropertyName(prop)] = value : (prop === "value" || prop === "defaultValue") && (node.nodeName === "INPUT" || node.nodeName === "TEXTAREA") ? node[propAlias || prop] = value ?? "" : node[propAlias || prop] = value;
    } else {
      let ns = isSVG && prop.indexOf(":") > -1 && SVGNamespace[prop.split(":")[0]];
      ns ? setAttributeNS(node, ns, prop, value) : setAttribute(node, Aliases[prop] || prop, value);
    }
    return value;
  }
  function eventHandler(e) {
    if (sharedConfig.registry && sharedConfig.events && sharedConfig.events.find(([el, ev]) => ev === e))
      return;
    let node = e.target, key = `$$${e.type}`, oriTarget = e.target, oriCurrentTarget = e.currentTarget, retarget = (value) => Object.defineProperty(e, "target", {
      configurable: !0,
      value
    }), handleNode = () => {
      let handler = node[key];
      if (handler && !node.disabled) {
        let data = node[`${key}Data`];
        if (data !== void 0 ? handler.call(node, data, e) : handler.call(node, e), e.cancelBubble) return;
      }
      return node.host && typeof node.host != "string" && !node.host._$host && node.contains(e.target) && retarget(node.host), !0;
    }, walkUpTree = () => {
      for (; handleNode() && (node = node._$host || node.parentNode || node.host); ) ;
    };
    Object.defineProperty(e, "currentTarget", {
      configurable: !0,
      get() {
        return node || document;
      }
    }), sharedConfig.registry && !sharedConfig.done && (sharedConfig.done = _$HY.done = !0);
    try {
      if (e.composedPath) {
        let path = e.composedPath();
        retarget(path[0]);
        for (let i = 0; i < path.length - 2 && (node = path[i], !!handleNode()); i++) {
          if (node._$host) {
            node = node._$host, walkUpTree();
            break;
          }
          if (node.parentNode === oriCurrentTarget)
            break;
        }
      } else walkUpTree();
      retarget(oriTarget);
    } finally {
      e = node = null;
    }
  }
  function insertExpression(parent, value, current, marker, unwrapArray) {
    let hydrating = isHydrating(parent);
    if (hydrating) {
      !current && (current = [...parent.childNodes]);
      let cleaned = [];
      for (let i = 0; i < current.length; i++) {
        let node = current[i];
        node.nodeType === 8 && node.data.slice(0, 2) === "!$" ? node.remove() : cleaned.push(node);
      }
      current = cleaned;
    }
    for (; typeof current == "function"; ) current = current();
    if (value === current) return current;
    let t = typeof value, multi = marker !== void 0;
    if (parent = multi && current[0] && current[0].parentNode || parent, t === "string" || t === "number") {
      if (hydrating || t === "number" && (value = value.toString(), value === current))
        return current;
      if (multi) {
        let node = current[0];
        node && node.nodeType === 3 ? node.data !== value && (node.data = value) : node = document.createTextNode(value), current = cleanChildren(parent, current, marker, node);
      } else
        current !== "" && typeof current == "string" ? current = parent.firstChild.data = value : current = parent.textContent = value;
    } else if (value == null || t === "boolean") {
      if (hydrating) return current;
      current = cleanChildren(parent, current, marker);
    } else {
      if (t === "function")
        return createRenderEffect(() => {
          let v = value();
          for (; typeof v == "function"; ) v = v();
          current = insertExpression(parent, v, current, marker);
        }), () => current;
      if (Array.isArray(value)) {
        let array = [], currentArray = current && Array.isArray(current);
        if (normalizeIncomingArray(array, value, current, unwrapArray))
          return createRenderEffect(() => current = insertExpression(parent, array, current, marker, !0)), () => current;
        if (hydrating) {
          if (!array.length) return current;
          if (marker === void 0) return current = [...parent.childNodes];
          let node = array[0];
          if (node.parentNode !== parent) return current;
          let nodes = [node];
          for (; (node = node.nextSibling) !== marker; ) nodes.push(node);
          return current = nodes;
        }
        if (array.length === 0) {
          if (current = cleanChildren(parent, current, marker), multi) return current;
        } else currentArray ? current.length === 0 ? appendNodes(parent, array, marker) : reconcileArrays(parent, current, array) : (current && cleanChildren(parent), appendNodes(parent, array));
        current = array;
      } else if (value.nodeType) {
        if (hydrating && value.parentNode) return current = multi ? [value] : value;
        if (Array.isArray(current)) {
          if (multi) return current = cleanChildren(parent, current, marker, value);
          cleanChildren(parent, current, null, value);
        } else current == null || current === "" || !parent.firstChild ? parent.appendChild(value) : parent.replaceChild(value, parent.firstChild);
        current = value;
      }
    }
    return current;
  }
  function normalizeIncomingArray(normalized, array, current, unwrap2) {
    let dynamic = !1;
    for (let i = 0, len = array.length; i < len; i++) {
      let item = array[i], prev = current && current[normalized.length], t;
      if (!(item == null || item === !0 || item === !1)) if ((t = typeof item) == "object" && item.nodeType)
        normalized.push(item);
      else if (Array.isArray(item))
        dynamic = normalizeIncomingArray(normalized, item, prev) || dynamic;
      else if (t === "function")
        if (unwrap2) {
          for (; typeof item == "function"; ) item = item();
          dynamic = normalizeIncomingArray(normalized, Array.isArray(item) ? item : [item], Array.isArray(prev) ? prev : [prev]) || dynamic;
        } else
          normalized.push(item), dynamic = !0;
      else {
        let value = String(item);
        prev && prev.nodeType === 3 && prev.data === value ? normalized.push(prev) : normalized.push(document.createTextNode(value));
      }
    }
    return dynamic;
  }
  function appendNodes(parent, array, marker = null) {
    for (let i = 0, len = array.length; i < len; i++) parent.insertBefore(array[i], marker);
  }
  function cleanChildren(parent, current, marker, replacement) {
    if (marker === void 0) return parent.textContent = "";
    let node = replacement || document.createTextNode("");
    if (current.length) {
      let inserted = !1;
      for (let i = current.length - 1; i >= 0; i--) {
        let el = current[i];
        if (node !== el) {
          let isParent = el.parentNode === parent;
          !inserted && !i ? isParent ? parent.replaceChild(node, el) : parent.insertBefore(node, marker) : isParent && el.remove();
        } else inserted = !0;
      }
    } else parent.insertBefore(node, marker);
    return [node];
  }
  function getHydrationKey() {
    return sharedConfig.getNextContextId();
  }
  var SVG_NAMESPACE = "http://www.w3.org/2000/svg";
  function createElement(tagName, isSVG = !1, is = void 0) {
    return isSVG ? document.createElementNS(SVG_NAMESPACE, tagName) : document.createElement(tagName, {
      is
    });
  }
  function Portal(props) {
    let {
      useShadow
    } = props, marker = document.createTextNode(""), mount = () => props.mount || document.body, owner = getOwner(), content, hydrating = !!sharedConfig.context;
    return createEffect(() => {
      hydrating && (getOwner().user = hydrating = !1), content || (content = runWithOwner(owner, () => createMemo(() => props.children)));
      let el = mount();
      if (el instanceof HTMLHeadElement) {
        let [clean, setClean] = createSignal(!1), cleanup = () => setClean(!0);
        createRoot((dispose2) => insert(el, () => clean() ? dispose2() : content(), null)), onCleanup(cleanup);
      } else {
        let container = createElement(props.isSVG ? "g" : "div", props.isSVG), renderRoot = useShadow && container.attachShadow ? container.attachShadow({
          mode: "open"
        }) : container;
        Object.defineProperty(container, "_$host", {
          get() {
            return marker.parentNode;
          },
          configurable: !0
        }), insert(renderRoot, content), el.appendChild(container), props.ref && props.ref(container), onCleanup(() => el.contains(container) && el.removeChild(container));
      }
    }, void 0, {
      render: !hydrating
    }), marker;
  }
  function createDynamic(component, props) {
    let cached = createMemo(component);
    return createMemo(() => {
      let component2 = cached();
      switch (typeof component2) {
        case "function":
          return untrack(() => component2(props));
        case "string":
          let isSvg = SVGElements.has(component2), el = sharedConfig.context ? getNextElement() : createElement(component2, isSvg, untrack(() => props.is));
          return spread(el, props, isSvg), el;
      }
    });
  }
  function Dynamic(props) {
    let [, others] = splitProps(props, ["component"]);
    return createDynamic(() => props.component, others);
  }

  // ../../../ehpeek/packages/reader/dist/chunk-JM34DFW3.js
  function ReaderPreviewNavi(views) {
    return {
      async openReader(pageNum, configuredFullscreen = !1) {
        let top = views.top();
        (top === "overlay-preview" || top === "embedded-preview") && await views.closePreview(!1), await views.openReader(pageNum, configuredFullscreen);
      },
      openPreview(pageNum, fromReader = !1) {
        fromReader && views.focusPreview(pageNum), views.openPreview(pageNum, fromReader ? views.previewMode() : "overlay");
      },
      back() {
        let top = views.top();
        return top ? ((top === "reader" ? views.closeReader() : views.closePreview(!0)).catch(views.onError), !0) : !1;
      },
      closeAll() {
        views.closeReader().catch(views.onError);
      }
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-UVKXFJHK.js
  var DEFAULT_CONCURRENT_LOADS = 6, PriorityLoadQueue = class {
    constructor(concurrentLoads = DEFAULT_CONCURRENT_LOADS) {
      this.concurrentLoads = concurrentLoads, this.pending = /* @__PURE__ */ new Map(), this.active = /* @__PURE__ */ new Set(), this.timer = null, this.disposed = !1, this.callbacks = {};
    }
    updateCallbacks(callbacks) {
      this.callbacks = callbacks, this.schedule();
    }
    dispose() {
      this.disposed = !0, this.pending.clear(), this.timer !== null && (window.clearTimeout(this.timer), this.timer = null);
    }
    sync(targets) {
      this.pending = new Map(targets.filter(({ key }) => !this.active.has(key)).map((target) => [target.key, target])), this.schedule();
    }
    schedule() {
      this.timer !== null || this.disposed || !this.callbacks.loadTarget || (this.timer = window.setTimeout(() => {
        this.timer = null, this.process();
      }, 0));
    }
    process() {
      if (!this.disposed)
        for (; this.active.size < this.concurrentLoads; ) {
          let next = Array.from(this.pending.values()).sort((left, right) => left.priority - right.priority)[0];
          if (!next)
            return;
          this.pending.delete(next.key), this.start(next);
        }
    }
    start({ key, target }) {
      let { loadTarget, markLoading, onLoaded, onError } = this.callbacks;
      if (!loadTarget || !markLoading || !onLoaded || !onError)
        return;
      let token = markLoading(target);
      token !== null && (this.active.add(key), loadTarget(target).then(async (loaded) => {
        this.disposed || await onLoaded(target, loaded, token);
      }).catch((error) => {
        this.disposed || onError(target, error, token);
      }).finally(() => {
        this.active.delete(key), this.process();
      }));
    }
  };

  // ../../../ehpeek/packages/reader/dist/chunk-Z3GO5VFH.js
  var LOADED_IMAGE_INFO_CACHE_LIMIT = 160, CONCURRENT_IMAGE_BYTE_LIMIT = 6 * 1024 * 1024, MIN_CONCURRENT_IMAGE_LOADS = 3, ReaderImages = class {
    constructor(source, concurrentLoads) {
      this.source = source, this.controller = new AbortController(), this.loaded = /* @__PURE__ */ new Map(), this.acquireBudget = createImageLoadBudget(
        CONCURRENT_IMAGE_BYTE_LIMIT,
        MIN_CONCURRENT_IMAGE_LOADS
      ), this.queue = new PriorityLoadQueue(concurrentLoads);
    }
    get(pageNum) {
      return this.loaded.get(pageNum);
    }
    touch(pageNum) {
      let image = this.loaded.get(pageNum);
      image && (this.loaded.delete(pageNum), this.loaded.set(pageNum, image));
    }
    load(target) {
      return Promise.resolve(
        this.loaded.get(target.pageNum) ?? this.source.loadImage(target.page, this.controller.signal)
      );
    }
    remember(pageNum, loaded) {
      let image = {
        ...loaded,
        pageNum,
        imageUrl: loaded.imageUrl,
        originalImageUrl: loaded.originalImageUrl ?? null,
        width: positiveNumber(loaded.width),
        height: positiveNumber(loaded.height)
      };
      for (this.loaded.delete(pageNum), this.loaded.set(pageNum, image); this.loaded.size > LOADED_IMAGE_INFO_CACHE_LIMIT; ) {
        let oldest = this.loaded.keys().next().value;
        if (oldest === void 0) break;
        this.loaded.delete(oldest);
      }
      return image;
    }
    reserveDecode(byteSize) {
      return this.acquireBudget(byteSize ?? CONCURRENT_IMAGE_BYTE_LIMIT);
    }
    dispose() {
      this.controller.abort(), this.queue.dispose();
    }
  };
  function imageFileExtension(imageUrl) {
    try {
      let extension = decodeURIComponent(new URL(imageUrl).pathname.split("/").pop() ?? "").match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase();
      if (extension && ["avif", "bmp", "gif", "jpeg", "jpg", "png", "webp"].includes(extension))
        return extension;
    } catch {
      return "";
    }
    return "";
  }
  function createImageLoadBudget(maxBytes, minConcurrentLoads) {
    let waiters = [], activeBytes = 0, activeLoads = 0, drain = () => {
      let next = waiters[0];
      if (!next || activeLoads >= minConcurrentLoads && activeBytes + next.bytes > maxBytes)
        return;
      waiters.shift(), activeBytes += next.bytes, activeLoads += 1;
      let released = !1;
      next.resolve(() => {
        released || (released = !0, activeBytes = Math.max(0, activeBytes - next.bytes), activeLoads = Math.max(0, activeLoads - 1), drain());
      }), drain();
    };
    return (bytes) => new Promise((resolve) => {
      waiters.push({ bytes, resolve }), drain();
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-VN73FYRK.js
  function doublePagePairStart(pageNum, firstPageSeparate) {
    return firstPageSeparate ? pageNum <= 1 ? 1 : pageNum - pageNum % 2 : pageNum % 2 === 0 ? pageNum - 1 : pageNum;
  }
  function normalizeReadingPage(page, total, mode, layout, separate) {
    let target = clamp(Math.round(page), 1, total ? total + 1 : Number.MAX_SAFE_INTEGER);
    return mode === "paged" && layout === "double" && (!total || target !== total + 1) ? doublePagePairStart(target, separate) : target;
  }
  function nextReadingPage(page, step, total, layout, separate) {
    let delta = step;
    return layout === "double" && (total && page === total + 1 && step < 0 ? delta = doublePagePairStart(total, separate) - page : separate && page === 1 && step > 0 ? delta = 1 : separate && page === 2 && step < 0 ? delta = -1 : delta = step * 2), clamp(page + delta, 1, total ? total + 1 : Number.MAX_SAFE_INTEGER);
  }
  function pageWindowNumbers(currentPageNum, windowSize) {
    let numbers = [];
    for (let offset = -windowSize; offset <= windowSize; offset += 1)
      numbers.push(currentPageNum + offset);
    return numbers;
  }
  function containFitScale(imageWidth, imageHeight, viewportWidth, viewportHeight) {
    return Math.min(
      Math.max(1, viewportWidth) / Math.max(1, imageWidth),
      Math.max(1, viewportHeight) / Math.max(1, imageHeight)
    );
  }
  function containFitFrame(aspectRatio, viewportWidth, viewportHeight, scale = 1) {
    let width = Math.max(1, Math.min(
      Math.max(1, viewportWidth),
      Math.max(1, viewportHeight) / aspectRatio
    ) * scale);
    return { height: width * aspectRatio, width };
  }
  function pageFrameSize(options) {
    let { aspectRatio, viewportWidth, viewportHeight, navigationMode, pageLayout, sizeScale, reference, referenceAspectRatio, horizontal } = options;
    if (navigationMode === "paged") {
      let availableWidth = pageLayout === "double" ? Math.max(1, (viewportWidth - 3) / 2) : viewportWidth;
      return options.contentPage ? containFitFrame(aspectRatio, availableWidth, viewportHeight) : { width: availableWidth, height: viewportHeight };
    }
    let scaleMultiplier = sizeScale === "one-to-one" && reference ? 1 / containFitScale(
      reference.width,
      reference.height,
      viewportWidth,
      viewportHeight
    ) : typeof sizeScale == "number" ? sizeScale : 1, referenceFrame = sizeScale === "fill" ? horizontal ? {
      height: viewportHeight,
      width: viewportHeight / referenceAspectRatio
    } : {
      height: viewportWidth * referenceAspectRatio,
      width: viewportWidth
    } : containFitFrame(
      referenceAspectRatio,
      viewportWidth,
      viewportHeight,
      scaleMultiplier
    );
    return horizontal ? { height: referenceFrame.height, width: referenceFrame.height / aspectRatio } : { width: referenceFrame.width, height: referenceFrame.width * aspectRatio };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-3BJYBSQD.js
  var en_default = {
    common: {
      actions: {
        apply: "Apply",
        close: "Close",
        confirm: "Confirm",
        current: "Current",
        default: "Default",
        submit: "Submit",
        zoomIn: "Zoom in",
        zoomOut: "Zoom out"
      },
      status: {
        failed: "Failed",
        loading: "Loading..."
      }
    },
    reader: {
      readingOptions: "Reading options",
      fullscreen: "Fullscreen",
      exitFullscreen: "Exit fullscreen",
      adjustScrollViewport: "Adjust Scroll viewport size",
      resizeScrollViewport: "Resize Scroll viewport",
      fit: "Fit",
      fill: "Fill",
      applyGlobally: "Set Default",
      pagedMode: "Paged mode",
      singlePageMode: "Single-page layout",
      doublePageMode: "Double-page layout",
      pairFirstAndSecondPages: "Pair 1+2",
      pairSecondAndThirdPages: "Pair 2+3",
      scrollMode: "Scroll mode",
      rightTapPrevious: `Right side action:
Previous page`,
      rightTapNext: `Right side action:
Next page`,
      directionRtl: `Reading direction:
 Right to left`,
      directionLtr: `Reading direction:
 Left to right`,
      directionTtb: `Reading direction:
 Top to bottom`,
      download: "Download",
      downloadHelpLabel: "Can't download?",
      openImage: "Open image",
      displayedImageShort: "Displayed",
      originalImageShort: "Original",
      downloadDisplayedImage: "Displayed image",
      downloadOriginalImage: "Original image",
      originalImageSource: "Original image source",
      originalImageUnavailable: "Original image unavailable",
      startReading: "Read",
      continueReading: "Continue",
      endPage: "End",
      end: "End of gallery. Tap to exit.",
      endReached: "Reached the end.",
      reloadPage: "Reload page",
      prevChapter: "Prev",
      nextChapter: "Next",
      nextChapterPrompt: "Tap to read next chapter",
      loadingChapter: "Loading chapter...",
      statusBarAlwaysShow: "Status bar: Always show",
      statusBarHide: "Status bar: Hide"
    },
    help: {
      title: "Help",
      sections: [
        {
          title: "Reader",
          items: [
            "**Tap** the center to show or hide the toolbar.",
            "**Swipe or scroll** in the reading direction; tap either side or use the **Arrow keys** to turn pages.",
            "In **Paged mode**, pull down or swipe sideways across the reading direction to open Scroll Preview.",
            "**Pinch** to zoom. With a mouse, **press and hold** an image or use **Ctrl/⌘ + wheel** to zoom; while zoomed, press and hold, double-click, or double-tap to exit."
          ]
        }
      ]
    },
    gallery: {
      scrollPreview: "Scroll Preview",
      confirmScrollPreviewDirection: "Change Scroll Preview direction?",
      openScrollPreview: "Open full-screen Scroll Preview",
      scrollPreviewDirectionTtb: "Scroll Preview: top to bottom",
      scrollPreviewDirectionLtr: "Scroll Preview: left to right",
      scrollPreviewDirectionRtl: "Scroll Preview: right to left"
    },
    errors: {
      imageNotFound: "Image not found",
      loadFailed: "Load failed",
      imageLoadFailed: "Image load failed",
      downloadFailed: "Download failed"
    }
  }, ja_default = {
    common: {
      actions: {
        apply: "適用",
        close: "閉じる",
        confirm: "確定",
        current: "現在位置",
        default: "デフォルト",
        submit: "送信",
        zoomIn: "拡大",
        zoomOut: "縮小"
      },
      status: {
        failed: "失敗",
        loading: "読み込み中..."
      }
    },
    reader: {
      readingOptions: "閲覧オプション",
      fullscreen: "フルスクリーン",
      exitFullscreen: "フルスクリーンを終了",
      adjustScrollViewport: "スクロール表示領域のサイズを調整",
      resizeScrollViewport: "スクロール表示領域をリサイズ",
      fit: "フィット",
      fill: "画面いっぱい",
      applyGlobally: "デフォルトに設定",
      pagedMode: "ページモード",
      singlePageMode: "単ページレイアウト",
      doublePageMode: "見開きレイアウト",
      pairFirstAndSecondPages: "1+2ページを組み合わせる",
      pairSecondAndThirdPages: "2+3ページを組み合わせる",
      scrollMode: "スクロールモード",
      rightTapPrevious: `右側の操作：
前のページ`,
      rightTapNext: `右側の操作：
次のページ`,
      directionRtl: `閲覧方向：
 右から左`,
      directionLtr: `閲覧方向：
 左から右`,
      directionTtb: `閲覧方向：
 上から下`,
      download: "ダウンロード",
      downloadHelpLabel: "ダウンロードできませんか？",
      openImage: "画像を開く",
      displayedImageShort: "表示中",
      originalImageShort: "オリジナル",
      downloadDisplayedImage: "表示中の画像",
      downloadOriginalImage: "オリジナル画像",
      originalImageSource: "オリジナル画像",
      originalImageUnavailable: "オリジナル画像は利用できません",
      startReading: "読む",
      continueReading: "続きから読む",
      endPage: "終了",
      end: "ギャラリーの最後です。タップして終了します。",
      endReached: "最後まで読みました。",
      reloadPage: "ページを再読み込み",
      prevChapter: "前の話",
      nextChapter: "次の話",
      nextChapterPrompt: "タップして次の話を読む",
      loadingChapter: "チャプターを読み込み中...",
      statusBarAlwaysShow: "ステータスバー：常に表示",
      statusBarHide: "ステータスバー：非表示"
    },
    help: {
      title: "ヘルプ",
      sections: [
        {
          title: "リーダー",
          items: [
            "中央を**タップ**すると、ツールバーの表示と非表示を切り替えられます。",
            "閲覧方向に**スワイプまたはスクロール**します。左右をタップするか、**矢印キー**でもページをめくれます。",
            "**ページモード**では、下へ引くか閲覧方向と交差する向きにスワイプすると、スクロールプレビューを開けます。",
            "**ピンチ**で拡大縮小できます。マウスでは画像を**長押し**するか、**Ctrl/⌘ + ホイール**を使用します。拡大中に長押し、ダブルクリック、またはダブルタップすると終了します。"
          ]
        }
      ]
    },
    gallery: {
      scrollPreview: "スクロールプレビュー",
      confirmScrollPreviewDirection: "スクロールプレビューの方向を変更しますか？",
      openScrollPreview: "全画面スクロールプレビューを開く",
      scrollPreviewDirectionTtb: "スクロールプレビュー：上から下",
      scrollPreviewDirectionLtr: "スクロールプレビュー：左から右",
      scrollPreviewDirectionRtl: "スクロールプレビュー：右から左"
    },
    errors: {
      imageNotFound: "画像が見つかりません",
      loadFailed: "読み込みに失敗しました",
      imageLoadFailed: "画像の読み込みに失敗しました",
      downloadFailed: "ダウンロードに失敗しました"
    }
  }, zh_CN_default = {
    common: {
      actions: {
        apply: "应用",
        close: "关闭",
        confirm: "确认",
        current: "当前位置",
        default: "默认",
        submit: "提交",
        zoomIn: "放大",
        zoomOut: "缩小"
      },
      status: {
        failed: "失败",
        loading: "加载中..."
      }
    },
    reader: {
      readingOptions: "阅读选项",
      fullscreen: "全屏",
      exitFullscreen: "退出全屏",
      adjustScrollViewport: "调整滚动视口大小",
      resizeScrollViewport: "调整滚动视口",
      fit: "适应",
      fill: "铺满",
      applyGlobally: "设为默认",
      pagedMode: "分页模式",
      singlePageMode: "单页布局",
      doublePageMode: "双页布局",
      pairFirstAndSecondPages: "组合第 1+2 页",
      pairSecondAndThirdPages: "组合第 2+3 页",
      scrollMode: "滚动模式",
      rightTapPrevious: `右侧操作：
上一页`,
      rightTapNext: `右侧操作：
下一页`,
      directionRtl: `阅读方向：
 从右向左`,
      directionLtr: `阅读方向：
 从左向右`,
      directionTtb: `阅读方向：
 从上向下`,
      download: "下载",
      downloadHelpLabel: "无法下载？",
      openImage: "打开图像",
      displayedImageShort: "当前显示",
      originalImageShort: "原图",
      downloadDisplayedImage: "当前显示的图像",
      downloadOriginalImage: "原始图像",
      originalImageSource: "原始图片来源",
      originalImageUnavailable: "原始图像不可用",
      startReading: "阅读",
      continueReading: "继续",
      endPage: "结束",
      end: "已到画廊末尾。点击退出。",
      endReached: "已到末尾",
      reloadPage: "重新加载页面",
      prevChapter: "上一章",
      nextChapter: "下一章",
      nextChapterPrompt: "点击进入下一章",
      loadingChapter: "正在加载章节...",
      statusBarAlwaysShow: "状态栏：始终显示",
      statusBarHide: "状态栏：隐藏"
    },
    help: {
      title: "帮助",
      sections: [
        {
          title: "阅读器",
          items: [
            "**点击**中央区域可显示或隐藏工具栏。",
            "沿阅读方向**滑动或滚动**；点击两侧或使用**方向键**翻页。",
            "在**分页模式**下，下拉或沿阅读方向的垂直方向滑动可打开滚动预览。",
            "通过**双指捏合**缩放。使用鼠标时，可**长按**图像或使用 **Ctrl/⌘ + 滚轮**缩放；缩放后，长按、双击鼠标或双击屏幕可退出缩放。"
          ]
        }
      ]
    },
    gallery: {
      scrollPreview: "滚动预览",
      confirmScrollPreviewDirection: "更改滚动预览方向？",
      openScrollPreview: "打开全屏滚动预览",
      scrollPreviewDirectionTtb: "滚动预览：从上向下",
      scrollPreviewDirectionLtr: "滚动预览：从左向右",
      scrollPreviewDirectionRtl: "滚动预览：从右向左"
    },
    errors: {
      imageNotFound: "未找到图像",
      loadFailed: "加载失败",
      imageLoadFailed: "图像加载失败",
      downloadFailed: "下载失败"
    }
  }, readerLocales = {
    en: en_default,
    ja: ja_default,
    "zh-CN": zh_CN_default
  }, ReaderTextsContext = createContext(en_default);
  function ReaderTextsProvider(props) {
    let texts = untrack(() => props.texts);
    return createComponent(ReaderTextsContext.Provider, {
      value: texts,
      get children() {
        return props.children;
      }
    });
  }
  function useReaderTexts() {
    return useContext(ReaderTextsContext);
  }

  // ../../../ehpeek/packages/reader/dist/chunk-3VB6WIGD.js
  var _tmpl$ = /* @__PURE__ */ template("<img class=ehpeek-reader-page-image decoding=async loading=eager>", !0, !1, !1);
  function createReaderLoading(options) {
    let texts = useReaderTexts(), controller = new AbortController(), images = new ReaderImages(options.source, options.concurrentLoads), resources = /* @__PURE__ */ new Map(), retained = /* @__PURE__ */ new Map(), renderSize = options.renderWindowSize ?? 10, preloadSize = options.preloadWindowSize ?? 10, cacheLimit = Math.max(0, Math.floor(options.decodedImageCacheLimit ?? 24)), disposed = !1, direction = 1, directionEdge = options.requestedPage(), stopped = () => disposed || options.closing(), isContent = (page) => page >= 1 && (!options.source.totalPages || page <= options.source.totalPages), windowPages = createMemo(() => pageWindowNumbers(options.requestedPage(), renderSize)), entry = (page) => {
      let resource = resources.get(page);
      return resource || (resource = createResource(), resources.set(page, resource)), resource;
    };
    function update(page, patch) {
      entry(page).set((value) => ({
        ...value,
        ...patch
      }));
    }
    async function requestPage(pageNum) {
      let resource = entry(pageNum);
      if (!(resource.value().page || resource.value().status !== "idle" || stopped())) {
        update(pageNum, {
          status: "loading",
          error: null
        });
        try {
          let incoming = await options.source.getPages([pageNum], controller.signal);
          if (stopped()) return;
          let page = incoming.find((page2) => page2.pageNum === pageNum);
          if (!page) throw new Error(texts.errors.imageNotFound);
          update(pageNum, {
            page: {
              ...page,
              aspectRatio: normalizedAspectRatio(page.aspectRatio, 1.42)
            },
            status: "idle"
          }), options.seeking() || maintainQueue();
        } catch (error) {
          stopped() || update(pageNum, {
            status: "error",
            error: error instanceof Error ? error.message : texts.errors.loadFailed
          });
        }
      }
    }
    function maintainQueue() {
      if (stopped() || options.seeking()) return;
      let first = options.firstVisiblePage() ?? options.requestedPage(), movement = (first - directionEdge) * direction;
      movement >= 0 ? directionEdge = first : -movement > 2 && (direction = direction === 1 ? -1 : 1, directionEdge = first);
      let targets = [...options.priorityPages(), first];
      for (let offset = 1; offset <= preloadSize; offset++) targets.push(first + offset * direction);
      targets.push(first - direction), images.queue.sync([...new Set(targets)].flatMap((pageNum, priority) => {
        let resource = resources.get(pageNum)?.value();
        return resource?.page && resource.status === "idle" ? [{
          key: pageNum,
          priority,
          target: {
            pageNum,
            page: resource.page
          }
        }] : [];
      }));
    }
    function retainOffWindow() {
      let visible = new Set(windowPages());
      for (let [page, resource] of resources) {
        let element = resource.value().element;
        visible.has(page) ? retained.delete(page) : element && resource.value().status === "ready" && !retained.has(page) && retained.set(page, (element.naturalWidth || element.width) * (element.naturalHeight || element.height) * 4);
      }
      let bytes = [...retained.values()].reduce((sum, value) => sum + value, 0);
      for (; retained.size > cacheLimit || bytes > 96 * 1024 * 1024; ) {
        let oldest = retained.entries().next().value;
        if (!oldest) break;
        retained.delete(oldest[0]), bytes -= oldest[1], entry(oldest[0]).value().element?.removeAttribute("src"), update(oldest[0], {
          element: null,
          image: null,
          status: "idle"
        });
      }
    }
    return images.queue.updateCallbacks({
      loadTarget: (target) => images.load(target),
      markLoading: (target) => stopped() || entry(target.pageNum).value().status !== "idle" ? null : (update(target.pageNum, {
        status: "loading",
        error: null
      }), 0),
      onLoaded: async (target, loaded) => {
        if (stopped()) return;
        let image = images.remember(target.pageNum, loaded);
        if (!windowPages().includes(target.pageNum)) {
          update(target.pageNum, {
            status: "idle"
          });
          return;
        }
        update(target.pageNum, {
          image
        });
        let release = await images.reserveDecode(image.byteSize);
        try {
          if (stopped()) return;
          if (!windowPages().includes(target.pageNum)) {
            update(target.pageNum, {
              image: null,
              status: "idle"
            });
            return;
          }
          let alt = `Page ${target.pageNum}`, fetchPriority = options.priorityPages().includes(target.pageNum) ? "high" : "low", width = image.width && image.height ? image.width : void 0, height = image.width && image.height ? image.height : void 0, element;
          untrack(() => (() => {
            var _el$ = _tmpl$(), _ref$ = element;
            return typeof _ref$ == "function" ? use(_ref$, _el$) : element = _el$, setAttribute(_el$, "alt", alt), setAttribute(_el$, "draggable", !1), setAttribute(_el$, "fetchpriority", fetchPriority), setAttribute(_el$, "width", width), setAttribute(_el$, "height", height), _el$;
          })());
          let progressive = image.displayWhileLoading ?? (imageFileExtension(image.imageUrl) === "gif" || imageFileExtension(image.originalImageUrl ?? "") === "gif" || (image.byteSize ?? 0) > 2 * 1024 * 1024), ready = loadImage(element, image.imageUrl, controller.signal, texts.errors.imageLoadFailed);
          if (progressive && update(target.pageNum, {
            element
          }), await ready, stopped()) return;
          update(target.pageNum, {
            element,
            status: "ready",
            error: null
          }), retainOffWindow();
        } finally {
          release();
        }
      },
      onError: (target, error) => {
        if (stopped()) return;
        entry(target.pageNum).value().element?.removeAttribute("src"), update(target.pageNum, {
          element: null,
          image: null,
          status: "error",
          error: error instanceof Error ? error.message : texts.errors.imageLoadFailed
        });
      }
    }), createEffect(on([windowPages, options.seeking, options.closing], () => {
      if (!stopped()) {
        if (retainOffWindow(), options.seeking()) {
          images.queue.sync([]);
          return;
        }
        for (let page of windowPages().filter(isContent)) requestPage(page);
        maintainQueue();
      }
    })), createEffect(on([options.firstVisiblePage, options.priorityPages], () => maintainQueue())), onCleanup(() => {
      disposed = !0, controller.abort(), images.dispose();
      for (let resource of resources.values()) resource.value().element?.removeAttribute("src");
      resources.clear(), retained.clear();
    }), {
      windowPages,
      page: (pageNum) => isContent(pageNum) ? entry(pageNum).value() : void 0,
      retry(pageNum) {
        stopped() || entry(pageNum).value().status !== "error" || untrack(() => {
          update(pageNum, {
            status: "idle",
            error: null
          }), entry(pageNum).value().page ? maintainQueue() : requestPage(pageNum);
        });
      }
    };
  }
  function createResource() {
    let [value, set] = createSignal({
      page: null,
      image: null,
      element: null,
      status: "idle",
      error: null
    });
    return {
      value,
      set
    };
  }
  async function loadImage(image, url, signal, message) {
    await new Promise((resolve, reject) => {
      let cleanup = () => {
        image.removeEventListener("load", loaded), image.removeEventListener("error", failed), signal.removeEventListener("abort", aborted);
      }, loaded = () => {
        cleanup(), resolve();
      }, failed = () => {
        cleanup(), reject(new Error(message));
      }, aborted = () => {
        image.removeAttribute("src"), cleanup(), reject(signal.reason);
      };
      image.addEventListener("load", loaded), image.addEventListener("error", failed), signal.addEventListener("abort", aborted, {
        once: !0
      }), image.src = url, image.complete && image.naturalWidth > 0 && loaded();
    });
    try {
      await image.decode();
    } catch {
    }
  }

  // ../../../ehpeek/packages/reader/dist/chunk-PBZTMYEM.js
  function bindInteractionGate(element, disabled) {
    createEffect(() => {
      let root = element();
      if (!disabled()) return;
      root.inert = !0;
      let focused = document.activeElement;
      focused instanceof HTMLElement && root.contains(focused) && focused.blur();
      let block = (event) => {
        event.preventDefault(), event.stopImmediatePropagation();
      }, events = [
        "click",
        "dblclick",
        "pointerdown",
        "pointermove",
        "pointerup",
        "pointercancel",
        "mousedown",
        "mouseup",
        "touchstart",
        "touchmove",
        "wheel",
        "keydown",
        "input",
        "change",
        "contextmenu"
      ];
      for (let event of events) root.addEventListener(event, block, { capture: !0, passive: !1 });
      onCleanup(() => {
        root.inert = !1;
        for (let event of events) root.removeEventListener(event, block, !0);
      });
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-FRCEUGG2.js
  var ReadProgressSyncer = class {
    constructor(source, target) {
      this.disconnect = source.subscribe(
        (pageNum) => target.setProgress(pageNum)
      );
    }
    dispose() {
      this.disconnect();
    }
  };
  function createReadProgressPublisher() {
    let listeners = /* @__PURE__ */ new Set();
    return {
      subscribe(listener) {
        return listeners.add(listener), () => {
          listeners.delete(listener);
        };
      },
      publish(pageNum) {
        for (let listener of listeners) listener(pageNum);
      }
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-XB3BJ5BU.js
  var DEFAULT_CONTROLS = {
    navigationMode: "scroll",
    scrollDirection: "ttb",
    pagedDirection: "rtl",
    pageLayout: "single",
    rightTapAction: "previous"
  }, DEFAULT_SCALARS = {
    scrollTtbScale: "fill",
    scrollHorizontalScale: "fill",
    leftHandedControls: !1,
    statusBarMode: "always",
    previewDirection: "ttb",
    embeddedPreviewDirection: "rtl"
  };
  function createReaderSettings(initial = {}, callbacks = {}, onAnyChange) {
    let snapshot = () => untrack(
      () => Object.fromEntries(
        Object.entries(state).map(([key, entry]) => [
          key,
          isSettingItem(entry) ? entry.value() : readSettingGroup(entry)
        ])
      )
    ), notify = (key) => {
      let callback = callbacks[key];
      if (!(!callback && !onAnyChange))
        return (value) => {
          callback?.(value), onAnyChange?.(snapshot());
        };
    }, scalars = createSettingGroup(
      DEFAULT_SCALARS,
      initial,
      callbacks,
      onAnyChange ? () => onAnyChange(snapshot()) : void 0
    ), state = {
      portraitControls: createOrientationSettings(initial.portraitControls, notify("portraitControls")),
      landscapeControls: createOrientationSettings(initial.landscapeControls, notify("landscapeControls")),
      ...scalars
    };
    return state;
  }
  function createOrientationSettings(initial = {}, onChange) {
    let settings = createSettingGroup(
      DEFAULT_CONTROLS,
      initial,
      void 0,
      onChange ? () => onChange(untrack(() => readSettingGroup(settings))) : void 0
    );
    return settings;
  }
  function createSettingGroup(defaults, initial, callbacks, onAnyChange) {
    let entries = Object.keys(defaults).map((key) => {
      let raw = initial[key], start = raw === void 0 ? defaults[key] : raw, perKey = callbacks?.[key];
      return [key, createSettingItem(start, perKey || onAnyChange ? (value) => {
        perKey?.(value), onAnyChange?.();
      } : void 0)];
    });
    return Object.fromEntries(entries);
  }
  function readSettingGroup(group) {
    return Object.fromEntries(
      Object.entries(group).map(([key, item]) => [key, item.value()])
    );
  }
  function isSettingItem(value) {
    return typeof value == "object" && value !== null && "value" in value && "set" in value;
  }
  function createSettingItem(initial, onChange) {
    let [value, setValue] = createSignal(initial);
    return {
      value,
      set(next) {
        Object.is(untrack(value), next) || (setValue(() => next), onChange?.(next));
      }
    };
  }
  function currentReaderOrientation() {
    return window.matchMedia("(orientation: landscape)").matches ? "landscape" : "portrait";
  }
  function normalizeReaderScrollSizeScale(scale) {
    return Number.isFinite(scale) ? Math.min(100, Math.max(1e-3, scale)) : 1;
  }

  // ../../../ehpeek/packages/reader/dist/chunk-ZRQMHZON.js
  var _tmpl$2 = /* @__PURE__ */ template("<button>");
  var BUTTON_VARIANTS = {
    control: "ehpeek-button ehpeek-button--control",
    option: "ehpeek-button ehpeek-button--option"
  };
  function Button(props) {
    let [local, rest] = splitProps(props, ["variant", "class", "classList", "type"]);
    return (() => {
      var _el$ = _tmpl$2();
      return spread(_el$, mergeProps(rest, {
        get type() {
          return local.type ?? "button";
        },
        get class() {
          return widgetClass(BUTTON_VARIANTS[local.variant ?? "control"], local);
        }
      }), !1, !1), _el$;
    })();
  }
  var ICON_BUTTON_VARIANTS = {
    ghost: "ehpeek-icon-action--ghost",
    subtle: "ehpeek-icon-action--subtle",
    surface: "ehpeek-icon-action--surface"
  }, ICON_BUTTON_SIZES = {
    sm: "ehpeek-icon-action--sm",
    md: "ehpeek-icon-action--md",
    xl: "ehpeek-icon-action--xl"
  };
  function IconButton(props) {
    let [local, rest] = splitProps(props, ["variant", "size", "class", "classList", "type"]);
    return (() => {
      var _el$2 = _tmpl$2();
      return spread(_el$2, mergeProps(rest, {
        get type() {
          return local.type ?? "button";
        },
        get class() {
          return widgetClass(`ehpeek-icon-action ${ICON_BUTTON_SIZES[local.size]} ${ICON_BUTTON_VARIANTS[local.variant]}`, local);
        }
      }), !1, !1), _el$2;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-TRAUK5J2.js
  var ReaderContextKey = createContext();
  function useReaderContext() {
    let ctx = useContext(ReaderContextKey);
    if (!ctx) throw new Error("Reader components require Reader context");
    return ctx;
  }
  function getReaderControls(ctx) {
    let settings = ctx.settings[`${ctx.orientation()}Controls`], navigationMode = settings.navigationMode.value();
    return {
      navigationMode,
      direction: navigationMode === "scroll" ? settings.scrollDirection.value() : settings.pagedDirection.value(),
      pageLayout: settings.pageLayout.value(),
      rightTapAction: settings.rightTapAction.value(),
      firstPageSeparate: ctx.firstPageSeparate[0]()
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-TESHHK24.js
  var _tmpl$3 = /* @__PURE__ */ template("<div class=ehpeek-reader-scale-gesture>"), _tmpl$22 = /* @__PURE__ */ template("<span>"), _tmpl$32 = /* @__PURE__ */ template("<div class=ehpeek-reader-scale-toolbar role=toolbar><div class=ehpeek-reader-scale-slider-row><span class=ehpeek-reader-scale-label><span></span></span><input type=range class=ehpeek-reader-scale-input min=10 max=500 step=1></div><div class=ehpeek-reader-scale-presets></div><div class=ehpeek-reader-scale-actions>");
  function createReaderScrollScale(options) {
    let [ttb, setTtb] = createSignal(untrack(options.settings.scrollTtbScale.value)), [horizontal, setHorizontal] = createSignal(untrack(options.settings.scrollHorizontalScale.value)), [adjusting, setAdjusting] = createSignal(!1), value = () => options.direction() === "ttb" ? ttb() : horizontal(), setValue = (next) => options.direction() === "ttb" ? setTtb(next) : setHorizontal(next), adjustmentStart = untrack(value);
    createEffect(on(options.settings.scrollTtbScale.value, setTtb)), createEffect(on(options.settings.scrollHorizontalScale.value, setHorizontal));
    let fitScale = () => {
      let image = options.referenceImageSize(), viewport = options.viewportSize();
      return image && viewport ? containFitScale(image.width, image.height, viewport.width, viewport.height) : null;
    };
    return {
      referenceImageSize: options.referenceImageSize,
      value,
      adjusting,
      percent() {
        if (value() === "one-to-one") return 100;
        let image = options.referenceImageSize(), viewport = options.viewportSize();
        if (value() === "fill") return image && viewport ? (options.direction() === "ttb" ? viewport.width / image.width : viewport.height / image.height) * 100 : null;
        let fit = fitScale(), current = value();
        return fit ? (typeof current == "number" ? current : 1) * fit * 100 : null;
      },
      open() {
        adjustmentStart = value(), setAdjusting(!0);
      },
      resize(imageScale) {
        let fit = fitScale();
        fit && setValue(normalizeReaderScrollSizeScale(imageScale / fit));
      },
      selectPreset(preset) {
        setValue(preset === "fit" ? null : preset);
      },
      apply() {
        setAdjusting(!1);
      },
      applyGlobally() {
        (options.direction() === "ttb" ? options.settings.scrollTtbScale : options.settings.scrollHorizontalScale).set(value()), setAdjusting(!1);
      },
      cancel() {
        setValue(adjustmentStart), setAdjusting(!1);
      }
    };
  }
  var MIN_SCALE_PERCENT = 10, MAX_SCALE_PERCENT = 500;
  function ReaderScrollScaleControls() {
    let ctx = useReaderContext(), scale = ctx.scrollScale, scaleMode = () => scale.value() === null ? "fit" : typeof scale.value() == "number" ? "custom" : scale.value(), percentLabel = () => {
      let percent = scale.percent();
      return percent === null ? "—" : `${Math.round(percent)}%`;
    }, texts = useReaderTexts(), pointers = /* @__PURE__ */ new Map(), pinchStart = null, interactionLayer, sliderPercent = () => Math.min(MAX_SCALE_PERCENT, Math.max(MIN_SCALE_PERCENT, scale.percent() ?? 100)), clampScale = (scale2) => Math.min(MAX_SCALE_PERCENT / 100, Math.max(MIN_SCALE_PERCENT / 100, scale2)), stopInteraction = (event) => {
      event.preventDefault(), event.stopPropagation();
    }, endPointer = (event) => {
      pointers.delete(event.pointerId), pointers.size < 2 && (pinchStart = null);
    };
    return createEffect(() => {
      if (!scale.adjusting() || ctx.disabled()) {
        for (let id of pointers.keys())
          interactionLayer.hasPointerCapture(id) && interactionLayer.releasePointerCapture(id);
        pointers.clear(), pinchStart = null;
      }
    }), createComponent(Show, {
      get when() {
        return scale.adjusting();
      },
      get children() {
        return [(() => {
          var _el$ = _tmpl$3();
          _el$.addEventListener("pointercancel", endPointer), _el$.$$pointerup = endPointer, _el$.$$pointermove = (event) => {
            if (!pointers.has(event.pointerId) || (pointers.set(event.pointerId, {
              x: event.clientX,
              y: event.clientY
            }), !pinchStart || pointers.size < 2))
              return;
            let [first, second] = Array.from(pointers.values());
            if (!first || !second)
              return;
            let distance = Math.hypot(second.x - first.x, second.y - first.y);
            scale.resize(clampScale(pinchStart.scale * distance / pinchStart.distance));
          }, _el$.$$pointerdown = (event) => {
            if (stopInteraction(event), pointers.set(event.pointerId, {
              x: event.clientX,
              y: event.clientY
            }), interactionLayer.setPointerCapture(event.pointerId), pointers.size !== 2)
              return;
            let [first, second] = Array.from(pointers.values());
            !first || !second || (pinchStart = {
              distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
              scale: (scale.percent() ?? 100) / 100
            });
          }, _el$.addEventListener("wheel", (event) => {
            stopInteraction(event);
            let deltaPixels = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? interactionLayer.clientHeight : 1);
            scale.resize(clampScale((scale.percent() ?? 100) / 100 * Math.exp(-deltaPixels * 15e-4)));
          }), _el$.$$click = stopInteraction;
          var _ref$ = interactionLayer;
          return typeof _ref$ == "function" ? use(_ref$, _el$) : interactionLayer = _el$, _el$;
        })(), (() => {
          var _el$2 = _tmpl$32(), _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$6 = _el$4.firstChild, _el$7 = _el$4.nextSibling, _el$8 = _el$3.nextSibling, _el$9 = _el$8.nextSibling;
          return insert(_el$4, createComponent(Show, {
            get when() {
              return scaleMode() !== "custom";
            },
            get children() {
              var _el$5 = _tmpl$22();
              return insert(_el$5, (() => {
                var _c$ = memo(() => scaleMode() === "fit");
                return () => _c$() ? texts.reader.fit : memo(() => scaleMode() === "fill")() ? texts.reader.fill : "1:1";
              })()), _el$5;
            }
          }), _el$6), insert(_el$6, percentLabel), _el$7.$$input = (event) => scale.resize(event.currentTarget.valueAsNumber / 100), insert(_el$8, createComponent(Button, {
            onClick: () => scale.selectPreset("fit"),
            get children() {
              return texts.reader.fit;
            }
          }), null), insert(_el$8, createComponent(Button, {
            onClick: () => scale.selectPreset("fill"),
            get children() {
              return texts.reader.fill;
            }
          }), null), insert(_el$8, createComponent(Button, {
            onClick: () => scale.selectPreset("one-to-one"),
            children: "1:1"
          }), null), insert(_el$9, createComponent(Button, {
            class: "ehpeek-reader-scale-apply-all",
            onClick: () => scale.applyGlobally(),
            get children() {
              return texts.reader.applyGlobally;
            }
          }), null), insert(_el$9, createComponent(Button, {
            onClick: () => scale.apply(),
            get children() {
              return texts.common.actions.apply;
            }
          }), null), insert(_el$9, createComponent(Button, {
            onClick: () => scale.cancel(),
            get children() {
              return texts.common.actions.close;
            }
          }), null), createRenderEffect((_p$) => {
            var _v$ = texts.reader.adjustScrollViewport, _v$2 = texts.reader.resizeScrollViewport;
            return _v$ !== _p$.e && setAttribute(_el$2, "aria-label", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$7, "aria-label", _p$.t = _v$2), _p$;
          }, {
            e: void 0,
            t: void 0
          }), createRenderEffect(() => _el$7.value = sliderPercent()), _el$2;
        })()];
      }
    });
  }
  delegateEvents(["click", "pointerdown", "pointermove", "pointerup", "input"]);

  // ../../../ehpeek/packages/reader/dist/chunk-QXLQXDIQ.js
  var _tmpl$4 = /* @__PURE__ */ template("<input type=range>");
  function ProgressBar(props) {
    let input;
    createEffect(() => {
      let direction = props.direction ?? "ltr";
      input.min = String(props.min), input.max = String(Math.max(1, props.max ?? props.min)), input.step = String(props.step), input.dir = direction, input.style.setProperty("--progress-bar-track-direction", direction === "rtl" ? "to left" : "to right"), input.style.setProperty("--progress-bar-fill", `${Math.min(100, Math.max(0, props.fillPercent ?? 0))}%`), !props.keepInputValue && props.value !== void 0 && (input.value = String(props.value));
    });
    let currentValue = (event) => Number(event.currentTarget.value || "");
    return (() => {
      var _el$ = _tmpl$4();
      return _el$.addEventListener("pointercancel", (event) => {
        props.onCommit?.(currentValue(event));
      }), _el$.$$pointerup = (event) => {
        props.onCommit?.(currentValue(event));
      }, _el$.addEventListener("change", (event) => {
        props.onCommit?.(currentValue(event));
      }), _el$.$$input = (event) => {
        props.onInput?.(currentValue(event));
      }, _el$.$$pointerdown = (event) => {
        props.onPointerDown?.(event);
      }, use((element) => {
        input = element, element.min = String(props.min), element.max = String(Math.max(1, props.max ?? props.min)), element.step = String(props.step), element.value = String(props.value ?? props.min);
      }, _el$), createRenderEffect((_p$) => {
        var _v$ = `ehpeek-progress-bar${props.class ? ` ${props.class}` : ""}`, _v$2 = String(props.min), _v$3 = String(Math.max(1, props.max ?? props.min)), _v$4 = String(props.step), _v$5 = props.direction ?? "ltr";
        return _v$ !== _p$.e && className(_el$, _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$, "min", _p$.t = _v$2), _v$3 !== _p$.a && setAttribute(_el$, "max", _p$.a = _v$3), _v$4 !== _p$.o && setAttribute(_el$, "step", _p$.o = _v$4), _v$5 !== _p$.i && setAttribute(_el$, "dir", _p$.i = _v$5), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), _el$;
    })();
  }
  delegateEvents(["pointerdown", "input", "pointerup"]);

  // ../../../ehpeek/packages/reader/dist/chunk-A6WI3YS4.js
  var reader_ui_sizes_default = { control: { xs: "24px", sm: "32px", md: "40px", lg: "48px", xl: "56px" }, font: { xs: "10px", sm: "14px", md: "16px", lg: "20px", xl: "28px" }, icon: { xs: "14px", sm: "16px", md: "20px", lg: "22px", xl: "26px" }, space: { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px" }, radius: { xs: "3px", sm: "4px", md: "6px", lg: "8px", xl: "10px" } }, UI_SCALE_FACTORS = {
    xsmall: 0.8,
    small: 1,
    medium: 1.25,
    large: 1.5,
    xlarge: 1.8
  }, UI_SCALE_NAMES = Object.freeze(
    Object.keys(UI_SCALE_FACTORS)
  );
  function markUiRoot(root) {
    root.classList.add("ehpeek-ui-root");
  }
  function applyUiScale(scale, root, pixelFactor = 1) {
    for (let [property, value] of uiScaleDeclarations(
      UI_SCALE_FACTORS[scale] * pixelFactor
    ))
      root.style.setProperty(property, value);
  }
  function uiScaleDeclarations(factor) {
    return [
      ...sizeScaleDeclarations(
        "--ui-control-size",
        reader_ui_sizes_default.control,
        factor
      ),
      ...hitSizeScaleDeclarations(reader_ui_sizes_default.control, factor),
      ...sizeScaleDeclarations("--ui-font-size", reader_ui_sizes_default.font, factor),
      ...sizeScaleDeclarations("--ui-icon-size", reader_ui_sizes_default.icon, factor),
      ...sizeScaleDeclarations("--ui-space", reader_ui_sizes_default.space, factor),
      ...sizeScaleDeclarations("--ui-radius", reader_ui_sizes_default.radius, factor)
    ];
  }
  function sizeScaleDeclarations(prefix, values, factor) {
    return Object.entries(values).map(
      ([name, value]) => [`${prefix}-${name}`, `${scaledPixelValue(value, factor)}px`]
    );
  }
  function hitSizeScaleDeclarations(values, factor) {
    return Object.entries(values).map(
      ([name, value]) => [
        `--ui-hit-size-${name}`,
        `${Math.max(32, scaledPixelValue(value, factor))}px`
      ]
    );
  }
  function scaledPixelValue(value, factor) {
    return Math.round(pixelValue(value) * factor * 1e3) / 1e3;
  }
  function pixelValue(value) {
    let pixels = /^([\d.]+)px$/.exec(value)?.[1];
    if (pixels === void 0)
      throw new Error(`Expected a pixel UI size, received: ${value}`);
    return Number(pixels);
  }

  // ../../../ehpeek/packages/reader/dist/chunk-6JKLIWFA.js
  var themeLocks = [], themeMeta = null, restoreTheme = null;
  function lockPageThemeColor(color) {
    if (themeLocks.length === 0) {
      let existing = document.querySelector('meta[name="theme-color"]'), meta = existing ?? document.createElement("meta"), previous = existing?.getAttribute("content") ?? null;
      existing || (meta.name = "theme-color", document.head.append(meta)), themeMeta = meta, restoreTheme = () => {
        existing ? previous === null ? meta.removeAttribute("content") : meta.content = previous : meta.remove();
      };
    }
    let entry = { color };
    return themeLocks.push(entry), themeMeta.content = color, () => {
      let index = themeLocks.indexOf(entry);
      if (index < 0) return;
      themeLocks.splice(index, 1);
      let active = themeLocks[themeLocks.length - 1];
      active ? themeMeta.content = active.color : (restoreTheme?.(), themeMeta = null, restoreTheme = null);
    };
  }
  var scrollLockCount = 0, restoreScroll = null;
  function lockPageScroll() {
    if (scrollLockCount++ === 0) {
      let roots = [document.documentElement, document.body], previous = roots.map((root) => ({
        value: root.style.getPropertyValue("overflow"),
        priority: root.style.getPropertyPriority("overflow")
      }));
      for (let root of roots) root.style.setProperty("overflow", "hidden", "important");
      restoreScroll = () => roots.forEach((root, index) => {
        let style2 = previous[index];
        style2.value ? root.style.setProperty("overflow", style2.value, style2.priority) : root.style.removeProperty("overflow");
      });
    }
    let released = !1;
    return () => {
      released || (released = !0, --scrollLockCount === 0 && (restoreScroll?.(), restoreScroll = null));
    };
  }
  function prepareFullscreenSnapshot() {
    let existing = document.querySelector(
      'meta[name="viewport"]'
    ), meta = existing ?? document.createElement("meta"), scale = Math.max(0.1, window.visualViewport?.scale ?? 1), snapshot = {
      content: existing?.getAttribute("content") ?? null,
      created: !existing,
      meta,
      scale,
      scrollX: window.scrollX,
      scrollY: window.scrollY
    };
    return existing || (meta.name = "viewport", document.head.append(meta)), meta.content = lockedViewportContent(snapshot.content, scale), snapshot;
  }
  async function restorePageViewport(snapshot) {
    await nextAnimationFrame(), restoreViewportMeta(snapshot), await nextAnimationFrame(), snapshot.meta.isConnected || (snapshot.meta.name = "viewport", document.head.append(snapshot.meta)), snapshot.meta.content = lockedViewportContent(snapshot.content, snapshot.scale), await waitForViewportSettled(), restoreViewportMeta(snapshot), await nextAnimationFrame(), await nextAnimationFrame(), window.scrollTo(snapshot.scrollX, snapshot.scrollY);
  }
  function restoreViewportMeta(snapshot) {
    snapshot.created ? snapshot.meta.remove() : snapshot.content === null ? snapshot.meta.removeAttribute("content") : snapshot.meta.content = snapshot.content;
  }
  function createFullscreenController(target, onScaleChange = () => {
  }) {
    let snapshot = null, restorePromise = null, active = () => {
      let fullscreenElement = document.fullscreenElement;
      return fullscreenElement === target || fullscreenElement instanceof HTMLElement && fullscreenElement.contains(target);
    }, restore = () => {
      if (restorePromise)
        return restorePromise;
      onScaleChange(1);
      let captured = snapshot;
      return snapshot = null, captured ? (restorePromise = waitForViewportSettled().then(() => restorePageViewport(captured)).finally(() => {
        restorePromise = null;
      }), restorePromise) : Promise.resolve();
    };
    return {
      active,
      enter: async () => {
        if (document.fullscreenElement || !document.fullscreenEnabled)
          return;
        await restorePromise, snapshot = prepareFullscreenSnapshot();
        let scaleBefore = snapshot.scale;
        try {
          await target.requestFullscreen(), await nextAnimationFrame();
          let scaleAfter = Math.max(0.01, window.visualViewport?.scale ?? 1), scale = Math.min(1, Math.max(0.1, scaleBefore / scaleAfter));
          onScaleChange(scale);
        } catch (error) {
          throw await restore(), error;
        }
      },
      exit: async () => {
        active() && await document.exitFullscreen(), await restore(), onScaleChange(1);
      },
      restore,
      subscribe: (callback) => {
        let onChange = () => {
          let fullscreenActive = active();
          fullscreenActive || (onScaleChange(1), restore()), callback(fullscreenActive);
        };
        return document.addEventListener("fullscreenchange", onChange), () => document.removeEventListener("fullscreenchange", onChange);
      }
    };
  }
  function nextAnimationFrame() {
    return new Promise((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });
  }
  function lockedViewportContent(content, scale) {
    let preserved = (content ?? "").split(",").map((item) => item.trim()).filter(
      (item) => item && !/^(?:initial-scale|minimum-scale|maximum-scale|user-scalable|viewport-fit)\s*=/i.test(item)
    ), value = String(Math.round(scale * 1e3) / 1e3);
    return [
      ...preserved,
      `initial-scale=${value}`,
      `minimum-scale=${value}`,
      `maximum-scale=${value}`,
      "user-scalable=no",
      "viewport-fit=cover"
    ].join(", ");
  }
  async function waitForViewportSettled() {
    await nextAnimationFrame(), await new Promise((resolve) => {
      let viewport = window.visualViewport, quietTimer = window.setTimeout(finish, 80), timeoutTimer = window.setTimeout(finish, 500), onResize = () => {
        window.clearTimeout(quietTimer), quietTimer = window.setTimeout(finish, 80);
      };
      function finish() {
        viewport?.removeEventListener("resize", onResize), window.clearTimeout(quietTimer), window.clearTimeout(timeoutTimer), resolve();
      }
      viewport?.addEventListener("resize", onResize);
    }), await nextAnimationFrame();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-W6BYXZGJ.js
  var UiPixelScaleContext = createContext(() => 1);
  function UiPixelScaleProvider(props) {
    let value = untrack(() => props.value);
    return createComponent(UiPixelScaleContext.Provider, {
      value,
      get children() {
        return props.children;
      }
    });
  }
  function useUiPixelScale() {
    return useContext(UiPixelScaleContext);
  }

  // ../../../ehpeek/packages/reader/dist/chunk-NFD6PL3V.js
  function createOverlayHost(parent, initialUiScale = "small", texts = readerLocales.en, options) {
    !document.documentElement.dataset.readerPointer && typeof window.matchMedia == "function" && (document.documentElement.dataset.readerPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "mouse" : "touch");
    let element = document.createElement("div");
    element.dataset.ehpeekOverlayHost = "true", options?.zIndex !== void 0 && (element.style.position = "relative", element.style.zIndex = String(options.zIndex)), parent.append(element), markUiRoot(element);
    let [uiScale, setScale] = createSignal(initialUiScale), fullscreenScale = 1, [fullscreenPixelScale, setFullscreenPixelScale] = createSignal(1), applyScale = () => applyUiScale(uiScale(), element, fullscreenScale), fullscreen = createFullscreenController(element, (factor) => {
      fullscreenScale = factor, setFullscreenPixelScale(factor), applyScale();
    });
    return untrack(applyScale), {
      element,
      texts,
      fullscreen,
      fullscreenPixelScale,
      uiScale,
      setUiScale: (scale) => {
        setScale(scale), applyScale();
      }
    };
  }
  var OverlayHostContext = createContext();
  function OverlayHostProvider(props) {
    let host = untrack(() => props.host);
    return createComponent(OverlayHostContext.Provider, {
      value: host,
      get children() {
        return createComponent(ReaderTextsProvider, {
          get texts() {
            return host.texts;
          },
          get children() {
            return props.children;
          }
        });
      }
    });
  }
  function OverlayPortal(props) {
    let host = useOverlayHost();
    return createComponent(Portal, {
      get mount() {
        return host.element;
      },
      get children() {
        return createComponent(UiPixelScaleProvider, {
          get value() {
            return host.fullscreenPixelScale;
          },
          get children() {
            return props.children;
          }
        });
      }
    });
  }
  function useOverlayHost() {
    let host = useContext(OverlayHostContext);
    if (!host)
      throw new Error("OverlayHostProvider is required for overlay content.");
    return host;
  }

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/defaultAttributes.mjs
  var defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/context.mjs
  var LucideContext = createContext({
    size: 24,
    color: "currentColor",
    strokeWidth: 2,
    absoluteStrokeWidth: !1,
    class: ""
  });

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/shared/src/utils/hasA11yProp.mjs
  var hasA11yProp = (props) => {
    for (let prop in props)
      if (prop.startsWith("aria-") || prop === "role" || prop === "title")
        return !0;
    return !1;
  };

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/shared/src/utils/mergeClasses.mjs
  var mergeClasses = (...classes) => classes.filter((className2, index, array) => !!className2 && className2.trim() !== "" && array.indexOf(className2) === index).join(" ").trim();

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/shared/src/utils/toKebabCase.mjs
  var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/shared/src/utils/toCamelCase.mjs
  var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/shared/src/utils/toPascalCase.mjs
  var toPascalCase = (string) => {
    let camelCase = toCamelCase(string);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  };

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/Icon.mjs
  var _tmpl$5 = /* @__PURE__ */ template("<svg>"), Icon = (props) => {
    let [localProps, rest] = splitProps(props, ["color", "size", "strokeWidth", "children", "class", "name", "iconNode", "absoluteStrokeWidth"]), globalProps = useContext(LucideContext);
    return (() => {
      var _el$ = _tmpl$5();
      return spread(_el$, mergeProps(defaultAttributes, {
        get width() {
          return localProps.size ?? globalProps.size ?? defaultAttributes.width;
        },
        get height() {
          return localProps.size ?? globalProps.size ?? defaultAttributes.height;
        },
        get stroke() {
          return localProps.color ?? globalProps.color ?? defaultAttributes.stroke;
        },
        get "stroke-width"() {
          return memo(() => (localProps.absoluteStrokeWidth ?? globalProps.absoluteStrokeWidth) === !0)() ? Number(localProps.strokeWidth ?? globalProps.strokeWidth ?? defaultAttributes["stroke-width"]) * 24 / Number(localProps.size ?? globalProps.size) : Number(localProps.strokeWidth ?? globalProps.strokeWidth ?? defaultAttributes["stroke-width"]);
        },
        get class() {
          return mergeClasses("lucide", "lucide-icon", globalProps.class, ...localProps.name != null ? [`lucide-${toKebabCase(toPascalCase(localProps.name))}`, `lucide-${toKebabCase(localProps.name)}`] : [], localProps.class);
        },
        get "aria-hidden"() {
          return !localProps.children && !hasA11yProp(rest) ? "true" : void 0;
        }
      }, rest), !0, !0), insert(_el$, createComponent(For, {
        get each() {
          return localProps.iconNode;
        },
        children: ([elementName, attrs]) => createComponent(Dynamic, mergeProps({
          component: elementName
        }, attrs))
      })), _el$;
    })();
  };

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/arrow-down.mjs
  var iconNode = [["path", {
    d: "M12 5v14",
    key: "s699le"
  }], ["path", {
    d: "m19 12-7 7-7-7",
    key: "1idqje"
  }]], ArrowDown = (props) => createComponent(Icon, mergeProps(props, {
    iconNode,
    name: "arrow-down"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/arrow-left.mjs
  var iconNode2 = [["path", {
    d: "m12 19-7-7 7-7",
    key: "1l729n"
  }], ["path", {
    d: "M19 12H5",
    key: "x3x0zl"
  }]], ArrowLeft = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode2,
    name: "arrow-left"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/arrow-right.mjs
  var iconNode3 = [["path", {
    d: "M5 12h14",
    key: "1ays0h"
  }], ["path", {
    d: "m12 5 7 7-7 7",
    key: "xquz4c"
  }]], ArrowRight = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode3,
    name: "arrow-right"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/arrow-up.mjs
  var iconNode4 = [["path", {
    d: "m5 12 7-7 7 7",
    key: "hav0vg"
  }], ["path", {
    d: "M12 19V5",
    key: "x0mq9r"
  }]], ArrowUp = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode4,
    name: "arrow-up"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/book-open.mjs
  var iconNode5 = [["path", {
    d: "M12 5v16",
    key: "1f6ucr"
  }], ["path", {
    d: "M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z",
    key: "1fyvmf"
  }]], BookOpen = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode5,
    name: "book-open"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/check.mjs
  var iconNode6 = [["path", {
    d: "M20 6 9 17l-5-5",
    key: "1gmf2c"
  }]], Check = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode6,
    name: "check"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/chevron-left.mjs
  var iconNode7 = [["path", {
    d: "m15 18-6-6 6-6",
    key: "1wnfg3"
  }]], ChevronLeft = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode7,
    name: "chevron-left"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/chevron-right.mjs
  var iconNode8 = [["path", {
    d: "m9 18 6-6-6-6",
    key: "mthhwq"
  }]], ChevronRight = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode8,
    name: "chevron-right"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/columns-2.mjs
  var iconNode9 = [["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }], ["path", {
    d: "M12 3v18",
    key: "108xh3"
  }]], Columns2 = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode9,
    name: "columns-2"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/copy.mjs
  var iconNode10 = [["rect", {
    width: "14",
    height: "14",
    x: "8",
    y: "8",
    rx: "2",
    ry: "2",
    key: "17jyea"
  }], ["path", {
    d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
    key: "zix9uf"
  }]], Copy = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode10,
    name: "copy"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/download.mjs
  var iconNode11 = [["path", {
    d: "M12 15V3",
    key: "m9g1x1"
  }], ["path", {
    d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
    key: "ih7n3h"
  }], ["path", {
    d: "m7 10 5 5 5-5",
    key: "brsn70"
  }]], Download = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode11,
    name: "download"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/ellipsis-vertical.mjs
  var iconNode12 = [["circle", {
    cx: "12",
    cy: "12",
    r: "1",
    key: "41hilf"
  }], ["circle", {
    cx: "12",
    cy: "5",
    r: "1",
    key: "gxeob9"
  }], ["circle", {
    cx: "12",
    cy: "19",
    r: "1",
    key: "lyex9k"
  }]], EllipsisVertical = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode12,
    name: "ellipsis-vertical"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/external-link.mjs
  var iconNode13 = [["path", {
    d: "M15 3h6v6",
    key: "1q9fwt"
  }], ["path", {
    d: "M10 14 21 3",
    key: "gplh6r"
  }], ["path", {
    d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
    key: "a6xqqp"
  }]], ExternalLink = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode13,
    name: "external-link"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/file.mjs
  var iconNode14 = [["path", {
    d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
    key: "1oefj6"
  }], ["path", {
    d: "M14 2v5a1 1 0 0 0 1 1h5",
    key: "wfsgrz"
  }]], File = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode14,
    name: "file"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/grid-2x2.mjs
  var iconNode15 = [["path", {
    d: "M12 3v18",
    key: "108xh3"
  }], ["path", {
    d: "M3 12h18",
    key: "1i2n21"
  }], ["rect", {
    x: "3",
    y: "3",
    width: "18",
    height: "18",
    rx: "2",
    key: "h1oib"
  }]], Grid2x2 = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode15,
    name: "grid-2x2"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/heart.mjs
  var iconNode16 = [["path", {
    d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
    key: "mvr1a0"
  }]], Heart = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode16,
    name: "heart"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/history.mjs
  var iconNode17 = [["path", {
    d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
    key: "1357e3"
  }], ["path", {
    d: "M3 3v5h5",
    key: "1xhq8a"
  }], ["path", {
    d: "M12 7v5l4 2",
    key: "1fdv2h"
  }]], History = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode17,
    name: "history"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/house.mjs
  var iconNode18 = [["path", {
    d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
    key: "5wwlr5"
  }], ["path", {
    d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
    key: "r6nss1"
  }]], House = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode18,
    name: "house"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/hand.mjs
  var iconNode19 = [["path", {
    d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",
    key: "1fvzgz"
  }], ["path", {
    d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",
    key: "1kc0my"
  }], ["path", {
    d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",
    key: "10h0bg"
  }], ["path", {
    d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
    key: "1s1gnw"
  }]], Hand = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode19,
    name: "hand"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/info.mjs
  var iconNode20 = [["circle", {
    cx: "12",
    cy: "12",
    r: "10",
    key: "1mglay"
  }], ["path", {
    d: "M12 16v-4",
    key: "1dtifu"
  }], ["path", {
    d: "M12 8h.01",
    key: "e9boi3"
  }]], Info = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode20,
    name: "info"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/locate-fixed.mjs
  var iconNode21 = [["line", {
    x1: "2",
    x2: "5",
    y1: "12",
    y2: "12",
    key: "bvdh0s"
  }], ["line", {
    x1: "19",
    x2: "22",
    y1: "12",
    y2: "12",
    key: "1tbv5k"
  }], ["line", {
    x1: "12",
    x2: "12",
    y1: "2",
    y2: "5",
    key: "11lu5j"
  }], ["line", {
    x1: "12",
    x2: "12",
    y1: "19",
    y2: "22",
    key: "x3vr5v"
  }], ["circle", {
    cx: "12",
    cy: "12",
    r: "7",
    key: "fim9np"
  }], ["circle", {
    cx: "12",
    cy: "12",
    r: "3",
    key: "1v7zrd"
  }]], LocateFixed = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode21,
    name: "locate-fixed"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/maximize.mjs
  var iconNode22 = [["path", {
    d: "M8 3H5a2 2 0 0 0-2 2v3",
    key: "1dcmit"
  }], ["path", {
    d: "M21 8V5a2 2 0 0 0-2-2h-3",
    key: "1e4gt3"
  }], ["path", {
    d: "M3 16v3a2 2 0 0 0 2 2h3",
    key: "wsl5sc"
  }], ["path", {
    d: "M16 21h3a2 2 0 0 0 2-2v-3",
    key: "18trek"
  }]], Maximize = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode22,
    name: "maximize"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/minimize.mjs
  var iconNode23 = [["path", {
    d: "M8 3v3a2 2 0 0 1-2 2H3",
    key: "hohbtr"
  }], ["path", {
    d: "M21 8h-3a2 2 0 0 1-2-2V3",
    key: "5jw1f3"
  }], ["path", {
    d: "M3 16h3a2 2 0 0 1 2 2v3",
    key: "198tvr"
  }], ["path", {
    d: "M16 21v-3a2 2 0 0 1 2-2h3",
    key: "ph8mxp"
  }]], Minimize = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode23,
    name: "minimize"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/move-horizontal.mjs
  var iconNode24 = [["path", {
    d: "m18 8 4 4-4 4",
    key: "1ak13k"
  }], ["path", {
    d: "M2 12h20",
    key: "9i4pu4"
  }], ["path", {
    d: "m6 8-4 4 4 4",
    key: "15zrgr"
  }]], MoveHorizontal = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode24,
    name: "move-horizontal"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/move-vertical.mjs
  var iconNode25 = [["path", {
    d: "M12 2v20",
    key: "t6zp3m"
  }], ["path", {
    d: "m8 18 4 4 4-4",
    key: "bh5tu3"
  }], ["path", {
    d: "m8 6 4-4 4 4",
    key: "ybng9g"
  }]], MoveVertical = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode25,
    name: "move-vertical"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/palette.mjs
  var iconNode26 = [["path", {
    d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
    key: "e79jfc"
  }], ["circle", {
    cx: "13.5",
    cy: "6.5",
    r: ".5",
    fill: "currentColor",
    key: "1okk4w"
  }], ["circle", {
    cx: "17.5",
    cy: "10.5",
    r: ".5",
    fill: "currentColor",
    key: "f64h9f"
  }], ["circle", {
    cx: "6.5",
    cy: "12.5",
    r: ".5",
    fill: "currentColor",
    key: "qy21gx"
  }], ["circle", {
    cx: "8.5",
    cy: "7.5",
    r: ".5",
    fill: "currentColor",
    key: "fotxhn"
  }]], Palette = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode26,
    name: "palette"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/panel-top.mjs
  var iconNode27 = [["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }], ["path", {
    d: "M3 9h18",
    key: "1pudct"
  }]], PanelTop = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode27,
    name: "panel-top"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/panel-top-dashed.mjs
  var iconNode28 = [["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }], ["path", {
    d: "M14 9h1",
    key: "l0svgy"
  }], ["path", {
    d: "M19 9h2",
    key: "te2zfg"
  }], ["path", {
    d: "M3 9h2",
    key: "1h4ldw"
  }], ["path", {
    d: "M9 9h1",
    key: "15jzuz"
  }]], PanelTopDashed = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode28,
    name: "panel-top-dashed"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/pencil.mjs
  var iconNode29 = [["path", {
    d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
    key: "1a8usu"
  }], ["path", {
    d: "m15 5 4 4",
    key: "1mk7zo"
  }]], Pencil = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode29,
    name: "pencil"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/play.mjs
  var iconNode30 = [["path", {
    d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
    key: "10ikf1"
  }]], Play = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode30,
    name: "play"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/refresh-cw.mjs
  var iconNode31 = [["path", {
    d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
    key: "v9h5vc"
  }], ["path", {
    d: "M21 3v5h-5",
    key: "1q7to0"
  }], ["path", {
    d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
    key: "3uifl3"
  }], ["path", {
    d: "M8 16H3v5",
    key: "1cv678"
  }]], RefreshCw = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode31,
    name: "refresh-cw"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/rows-3.mjs
  var iconNode32 = [["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }], ["path", {
    d: "M21 9H3",
    key: "1338ky"
  }], ["path", {
    d: "M21 15H3",
    key: "9uk58r"
  }]], Rows3 = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode32,
    name: "rows-3"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/scan-line.mjs
  var iconNode33 = [["path", {
    d: "M3 7V5a2 2 0 0 1 2-2h2",
    key: "aa7l1z"
  }], ["path", {
    d: "M17 3h2a2 2 0 0 1 2 2v2",
    key: "4qcy5o"
  }], ["path", {
    d: "M21 17v2a2 2 0 0 1-2 2h-2",
    key: "6vwrx8"
  }], ["path", {
    d: "M7 21H5a2 2 0 0 1-2-2v-2",
    key: "ioqczr"
  }], ["path", {
    d: "M7 12h10",
    key: "b7w52i"
  }]], ScanLine = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode33,
    name: "scan-line"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/search.mjs
  var iconNode34 = [["path", {
    d: "m21 21-4.34-4.34",
    key: "14j7rj"
  }], ["circle", {
    cx: "11",
    cy: "11",
    r: "8",
    key: "4ej97u"
  }]], Search = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode34,
    name: "search"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/settings.mjs
  var iconNode35 = [["path", {
    d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
    key: "1i5ecw"
  }], ["circle", {
    cx: "12",
    cy: "12",
    r: "3",
    key: "1v7zrd"
  }]], Settings = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode35,
    name: "settings"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/sparkles.mjs
  var iconNode36 = [["path", {
    d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
    key: "1s2grr"
  }], ["path", {
    d: "M20 2v4",
    key: "1rf3ol"
  }], ["path", {
    d: "M22 4h-4",
    key: "gwowj6"
  }], ["circle", {
    cx: "4",
    cy: "20",
    r: "2",
    key: "6kqj1y"
  }]], Sparkles = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode36,
    name: "sparkles"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/star.mjs
  var iconNode37 = [["path", {
    d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
    key: "r04s7s"
  }]], Star = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode37,
    name: "star"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/x.mjs
  var iconNode38 = [["path", {
    d: "M18 6 6 18",
    key: "1bl5f8"
  }], ["path", {
    d: "m6 6 12 12",
    key: "d8bk6v"
  }]], X = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode38,
    name: "x"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/zoom-in.mjs
  var iconNode39 = [["circle", {
    cx: "11",
    cy: "11",
    r: "8",
    key: "4ej97u"
  }], ["line", {
    x1: "21",
    x2: "16.65",
    y1: "21",
    y2: "16.65",
    key: "13gj7c"
  }], ["line", {
    x1: "11",
    x2: "11",
    y1: "8",
    y2: "14",
    key: "1vmskp"
  }], ["line", {
    x1: "8",
    x2: "14",
    y1: "11",
    y2: "11",
    key: "durymu"
  }]], ZoomIn = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode39,
    name: "zoom-in"
  }));

  // ../../../ehpeek/node_modules/.pnpm/lucide-solid@1.26.0_solid-js@1.9.14/node_modules/lucide-solid/dist/esm/icons/zoom-out.mjs
  var iconNode40 = [["circle", {
    cx: "11",
    cy: "11",
    r: "8",
    key: "4ej97u"
  }], ["line", {
    x1: "21",
    x2: "16.65",
    y1: "21",
    y2: "16.65",
    key: "13gj7c"
  }], ["line", {
    x1: "8",
    x2: "14",
    y1: "11",
    y2: "11",
    key: "durymu"
  }]], ZoomOut = (props) => createComponent(Icon, mergeProps(props, {
    iconNode: iconNode40,
    name: "zoom-out"
  }));

  // ../../../ehpeek/packages/reader/dist/chunk-HSVHJ5SK.js
  var _tmpl$6 = /* @__PURE__ */ template('<svg class=ehpeek-icon viewBox="0 0 24 24"fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round data-icon-name=panda-peek aria-hidden=true>'), _tmpl$23 = /* @__PURE__ */ template("<svg><path fill=currentColor stroke=none></svg>", !1, !0, !1), _tmpl$33 = /* @__PURE__ */ template("<svg><path></svg>", !1, !0, !1);
  function Icon2(props) {
    let component = createMemo(() => props.name === "panda-peek" ? void 0 : LUCIDE_ICONS[props.name]), filled = createMemo(() => props.filled && FILLABLE_ICONS.has(props.name)), size = createMemo(() => typeof props.size == "number" ? `${props.size}px` : props.size ?? "var(--ui-icon-size-md)");
    return [createComponent(Dynamic, {
      get component() {
        return component();
      },
      class: "ehpeek-icon",
      get size() {
        return size();
      },
      get style() {
        return {
          width: size(),
          height: size()
        };
      },
      color: "currentColor",
      get fill() {
        return filled() ? "currentColor" : "none";
      },
      get stroke() {
        return filled() ? "none" : "currentColor";
      },
      get strokeWidth() {
        return props.strokeWidth ?? 2;
      },
      get "data-icon-name"() {
        return props.name;
      }
    }), createComponent(Show, {
      get when() {
        return props.name === "panda-peek";
      },
      get children() {
        return createComponent(PandaPeekIcon, {
          get size() {
            return size();
          },
          get strokeWidth() {
            return props.strokeWidth ?? 2;
          }
        });
      }
    })];
  }
  var LUCIDE_ICONS = {
    "arrow-left": ArrowLeft,
    "arrow-right": ArrowRight,
    "arrow-down": ArrowDown,
    "arrow-up": ArrowUp,
    "arrows-horizontal": MoveHorizontal,
    "arrows-vertical": MoveVertical,
    "book-open": BookOpen,
    check: Check,
    "chevron-left": ChevronLeft,
    "chevron-right": ChevronRight,
    close: X,
    copy: Copy,
    download: Download,
    edit: Pencil,
    "external-link": ExternalLink,
    fullscreen: Maximize,
    "fullscreen-exit": Minimize,
    grid: Grid2x2,
    hand: Hand,
    heart: Heart,
    history: History,
    home: House,
    info: Info,
    locate: LocateFixed,
    menu: EllipsisVertical,
    page: File,
    palette: Palette,
    "panel-top": PanelTop,
    "panel-top-dashed": PanelTopDashed,
    pages: Columns2,
    play: Play,
    refresh: RefreshCw,
    search: Search,
    settings: Settings,
    sparkles: Sparkles,
    "scroll-continuous": Rows3,
    star: Star,
    viewport: ScanLine,
    "zoom-in": ZoomIn,
    "zoom-out": ZoomOut
  }, FILLABLE_ICONS = /* @__PURE__ */ new Set(["heart", "star"]), PANDA_FILLED_PATHS = ["M7.2 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z", "M16.8 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z", "M7.6 9.8c.5-1.2 1.6-1.8 2.6-1.3s1.3 1.8.8 3-1.6 1.8-2.6 1.3-1.3-1.8-.8-3Z", "M13.8 8.5c1-.5 2.1.1 2.6 1.3s.2 2.5-.8 3-2.1-.1-2.6-1.3-.2-2.5.8-3Z", "M10.9 13.6c0-.6.5-.9 1.1-.9s1.1.3 1.1.9-.5 1-1.1 1-1.1-.4-1.1-1Z", "M5.2 13.7a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z", "M18.8 14.1a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z"], PANDA_PATHS = ["M5 17c-.8-6.4 2.1-10.8 7-10.8s7.8 4.4 7 10.8", "M12 14.6v.7c0 .7-.6 1.2-1.3 1.2m1.3-1.2c0 .7.6 1.2 1.3 1.2", "M2 17h20"];
  function PandaPeekIcon(props) {
    return (() => {
      var _el$ = _tmpl$6();
      return insert(_el$, createComponent(For, {
        each: PANDA_FILLED_PATHS,
        children: (path) => (() => {
          var _el$2 = _tmpl$23();
          return setAttribute(_el$2, "d", path), _el$2;
        })()
      }), null), insert(_el$, createComponent(For, {
        each: PANDA_PATHS,
        children: (path) => (() => {
          var _el$3 = _tmpl$33();
          return setAttribute(_el$3, "d", path), _el$3;
        })()
      }), null), createRenderEffect((_p$) => {
        var _v$ = props.size, _v$2 = props.size, _v$3 = props.strokeWidth;
        return _v$ !== _p$.e && setStyleProperty(_el$, "width", _p$.e = _v$), _v$2 !== _p$.t && setStyleProperty(_el$, "height", _p$.t = _v$2), _v$3 !== _p$.a && setAttribute(_el$, "stroke-width", _p$.a = _v$3), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), _el$;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-6MFXPJAU.js
  var _tmpl$7 = /* @__PURE__ */ template("<div class=ehpeek-dialog role=dialog aria-modal=true><div><div class=ehpeek-dialog__header><h2 class=ehpeek-dialog__title></h2></div><div>"), DIALOG_WIDTHS = {
    md: "ehpeek-dialog__panel--md",
    lg: "ehpeek-dialog__panel--lg"
  };
  function Dialog(props) {
    let texts = useReaderTexts();
    return onMount(() => {
      let unlockScroll = props.lockPageScroll ? lockPageScroll() : () => {
      }, closeOnEscape = (event) => {
        event.key === "Escape" && (event.preventDefault(), event.stopImmediatePropagation(), props.onClose());
      };
      window.addEventListener("keydown", closeOnEscape, !0), onCleanup(() => {
        window.removeEventListener("keydown", closeOnEscape, !0), unlockScroll();
      });
    }), createComponent(OverlayPortal, {
      get children() {
        var _el$ = _tmpl$7(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$3.nextSibling;
        return _el$.addEventListener("wheel", (event) => event.stopPropagation()), _el$.$$pointerdown = (event) => event.stopPropagation(), _el$.$$click = (event) => {
          event.stopPropagation(), event.target === event.currentTarget && props.onClose();
        }, insert(_el$4, () => props.title), insert(_el$3, createComponent(IconButton, {
          variant: "ghost",
          size: "md",
          class: "ehpeek-dialog__close",
          get "aria-label"() {
            return texts.common.actions.close;
          },
          get title() {
            return texts.common.actions.close;
          },
          onClick: () => props.onClose(),
          get children() {
            return createComponent(Icon2, {
              name: "close",
              size: "var(--ui-icon-size-md)"
            });
          }
        }), null), insert(_el$5, () => props.children), createRenderEffect((_p$) => {
          var _v$ = props.variant, _v$2 = props.label, _v$3 = `ehpeek-dialog__panel ${DIALOG_WIDTHS[props.width]}`, _v$4 = `ehpeek-dialog__body ${props.bodyClass ?? ""}`;
          return _v$ !== _p$.e && setAttribute(_el$, "data-ui-dialog", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$, "aria-label", _p$.t = _v$2), _v$3 !== _p$.a && className(_el$2, _p$.a = _v$3), _v$4 !== _p$.o && className(_el$5, _p$.o = _v$4), _p$;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0
        }), _el$;
      }
    });
  }
  delegateEvents(["click", "pointerdown"]);

  // ../../../ehpeek/packages/reader/dist/chunk-TLWRFHQU.js
  var _tmpl$8 = /* @__PURE__ */ template("<div class=ehpeek-help>"), _tmpl$24 = /* @__PURE__ */ template("<section><h3 class=ehpeek-help-title></h3><ul class=ehpeek-help-list>"), _tmpl$34 = /* @__PURE__ */ template("<li class=ehpeek-help-item>"), _tmpl$42 = /* @__PURE__ */ template("<strong>");
  function InteractionHelp(props) {
    let texts = useReaderTexts();
    return createComponent(Dialog, {
      bodyClass: "ehpeek-help-body",
      get label() {
        return texts.help.title;
      },
      get onClose() {
        return props.onClose;
      },
      get title() {
        return texts.help.title;
      },
      get variant() {
        return props.variant;
      },
      width: "lg",
      get children() {
        var _el$ = _tmpl$8();
        return insert(_el$, createComponent(For, {
          get each() {
            return texts.help.sections;
          },
          children: (section) => (() => {
            var _el$2 = _tmpl$24(), _el$3 = _el$2.firstChild, _el$4 = _el$3.nextSibling;
            return insert(_el$3, () => section.title), insert(_el$4, createComponent(For, {
              get each() {
                return section.items;
              },
              children: (item) => (() => {
                var _el$5 = _tmpl$34();
                return insert(_el$5, createComponent(HelpText, {
                  text: item
                })), _el$5;
              })()
            })), _el$2;
          })()
        })), _el$;
      }
    });
  }
  function HelpText(props) {
    return createComponent(For, {
      get each() {
        return props.text.split(/(\*\*[^*]+\*\*)/g);
      },
      children: (part) => part.startsWith("**") && part.endsWith("**") ? (() => {
        var _el$6 = _tmpl$42();
        return insert(_el$6, () => part.slice(2, -2)), _el$6;
      })() : part
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-BCO3Z5VI.js
  var _tmpl$9 = /* @__PURE__ */ template("<div class=ehpeek-reader-toolbar-more>"), _tmpl$25 = /* @__PURE__ */ template("<div class=ehpeek-reader-fullscreen-status role=status><span>"), _tmpl$35 = /* @__PURE__ */ template("<div class=ehpeek-reader-tools><div class=ehpeek-reader-floating-toolbar><div class=ehpeek-reader-floating-actions></div></div><div class=ehpeek-reader-toolbar><div class=ehpeek-reader-toolbar-controls><div class=ehpeek-reader-toolbar-row></div></div></div><div class=ehpeek-reader-page-number><span></span></div><div class=ehpeek-reader-progress>"), _tmpl$43 = /* @__PURE__ */ template("<div class=ehpeek-reader-floating-chapters>"), _tmpl$52 = /* @__PURE__ */ template("<span class=ehpeek-reader-chapter-title>"), _tmpl$62 = /* @__PURE__ */ template("<span class=ehpeek-reader-chapter-sep aria-hidden=true>·"), _tmpl$72 = /* @__PURE__ */ template("<div class=ehpeek-reader-control-notice>"), _tmpl$82 = /* @__PURE__ */ template("<div class=ehpeek-reader-download-options><details class=ehpeek-reader-download-detail><summary class=ehpeek-reader-download-summary></summary><p class=ehpeek-reader-download-help></p><div class=ehpeek-reader-download-links><strong>:"), _tmpl$92 = /* @__PURE__ */ template("<span class=ehpeek-reader-download-title>"), _tmpl$0 = /* @__PURE__ */ template("<span class=ehpeek-reader-download-filename>"), _tmpl$1 = /* @__PURE__ */ template("<span class=ehpeek-reader-download-detail>"), _tmpl$10 = /* @__PURE__ */ template("<div class=ehpeek-reader-download-page>"), _tmpl$11 = /* @__PURE__ */ template('<a class=ehpeek-reader-download-link rel="noopener noreferrer"target=_blank>'), FULLSCREEN_SUPPORTED = typeof document < "u" && (document.fullscreenEnabled || typeof document.documentElement.requestFullscreen == "function" || typeof document.documentElement.webkitRequestFullscreen == "function"), READER_TOOLBAR_BUTTON_CLASS = "ehpeek-reader-toolbar-button", READER_FLOATING_ICON_ACTION_CLASS = "ehpeek-reader-floating-button", READER_ICON_SIZE = "var(--ui-icon-size-md)", TIME_FORMATTER = new Intl.DateTimeFormat(void 0, {
    hour: "2-digit",
    minute: "2-digit"
  });
  function ReaderToolbar(props) {
    let ctx = useReaderContext(), controls = () => getReaderControls(ctx), settings = () => ctx.settings[`${ctx.orientation()}Controls`], progress = () => ({
      pageNum: ctx.position.page(),
      totalPages: ctx.source.totalPages,
      maxProgressPageNum: ctx.source.totalPages || Number.MAX_SAFE_INTEGER,
      keepInputValue: ctx.position.seeking()
    }), downloadInfos = () => ctx.position.contentPages().flatMap((pageNum) => {
      let resource = ctx.loading.page(pageNum), image = resource?.image;
      if (!image) return [];
      let fileName = image.fileName ?? `page-${pageNum}.${imageFileExtension(image.imageUrl) || "webp"}`;
      return [{
        currentFileName: fileName,
        currentImageUrl: image.imageUrl,
        imageWidth: resource.element?.naturalWidth || image.width || null,
        imageHeight: resource.element?.naturalHeight || image.height || null,
        originalFileName: image.originalFileName ?? fileName,
        originalImageUrl: image.originalImageUrl ?? null,
        pageNum
      }];
    }), openOriginal = () => {
      let page = ctx.loading.page(ctx.position.page())?.page;
      page && ctx.customization.onOpenOriginalPage?.(page.url, ctx.position.page());
    }, texts = useReaderTexts(), leftHandedControls = () => ctx.settings.leftHandedControls.value(), statusBarMode = () => ctx.settings.statusBarMode.value(), statusVisible = () => props.open || statusBarMode() === "always", [helpOpen, setHelpOpen] = createSignal(!1), [moreOpen, setMoreOpen] = createSignal(!1), [controlChange, setControlChange] = createSignal(null), [fullscreenToolbarTop, setFullscreenToolbarTop] = createSignal(), pageNumber, fullscreenStatus, controlChangeTimer = null, fullscreenTime = createFullscreenTime(() => props.fullscreenActive), showControlChange = (message) => {
      controlChangeTimer !== null && window.clearTimeout(controlChangeTimer), setControlChange(message), controlChangeTimer = window.setTimeout(() => {
        setControlChange(null), controlChangeTimer = null;
      }, 1200);
    };
    return onCleanup(() => {
      controlChangeTimer !== null && window.clearTimeout(controlChangeTimer);
    }), onMount(() => {
      let updateFullscreenToolbarTop = () => {
        if (!props.fullscreenActive) {
          setFullscreenToolbarTop(void 0);
          return;
        }
        let statusBottom = fullscreenStatus?.getBoundingClientRect().bottom ?? 0, pageNumberBottom = pageNumber.getBoundingClientRect().bottom;
        setFullscreenToolbarTop(`${Math.ceil(Math.max(statusBottom, pageNumberBottom) + 8)}px`);
      }, observer = new ResizeObserver(updateFullscreenToolbarTop);
      observer.observe(pageNumber), window.addEventListener("resize", updateFullscreenToolbarTop), createEffect(() => {
        props.fullscreenActive && statusVisible() ? queueMicrotask(updateFullscreenToolbarTop) : updateFullscreenToolbarTop();
      }), onCleanup(() => {
        observer.disconnect(), window.removeEventListener("resize", updateFullscreenToolbarTop);
      });
    }), createEffect(() => {
      props.open || setMoreOpen(!1);
    }), (() => {
      var _el$ = _tmpl$35(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$2.nextSibling, _el$5 = _el$4.firstChild, _el$6 = _el$5.firstChild, _el$8 = _el$4.nextSibling, _el$9 = _el$8.firstChild, _el$10 = _el$8.nextSibling;
      addEventListener(_el$2, "wheel", stopEvent), addEventListener(_el$2, "pointerdown", stopEvent, !0), addEventListener(_el$2, "click", stopEvent, !0), insert(_el$2, createComponent(Show, {
        get when() {
          return ctx.chapter;
        },
        children: (chapter) => {
          let info = () => chapter().info(), loading = () => chapter().loading(), prevLabel = () => info().prevTitle ? `${texts.reader.prevChapter}: ${info().prevTitle}` : texts.reader.prevChapter, nextLabel = () => info().nextTitle ? `${texts.reader.nextChapter}: ${info().nextTitle}` : texts.reader.nextChapter;
          return (() => {
            var _el$11 = _tmpl$43();
            return insert(_el$11, createComponent(Button, {
              class: READER_FLOATING_ICON_ACTION_CLASS,
              get disabled() {
                return ctx.disabled() || !info().hasPrev || loading() !== null;
              },
              get "aria-label"() {
                return prevLabel();
              },
              get title() {
                return prevLabel();
              },
              onClick: () => chapter().goPrev(),
              get children() {
                return texts.reader.prevChapter;
              }
            }), null), insert(_el$11, createComponent(Button, {
              class: READER_FLOATING_ICON_ACTION_CLASS,
              get disabled() {
                return ctx.disabled() || !info().hasNext || loading() !== null;
              },
              get "aria-label"() {
                return nextLabel();
              },
              get title() {
                return nextLabel();
              },
              onClick: () => chapter().goNext(),
              get children() {
                return texts.reader.nextChapter;
              }
            }), null), _el$11;
          })();
        }
      }), _el$3), insert(_el$3, createComponent(Show, {
        get when() {
          return ctx.openPreview;
        },
        children: (openPreview) => createComponent(Button, {
          class: READER_FLOATING_ICON_ACTION_CLASS,
          get "aria-label"() {
            return texts.gallery.scrollPreview;
          },
          get title() {
            return texts.gallery.scrollPreview;
          },
          onClick: () => openPreview()(),
          get children() {
            return createComponent(Icon2, {
              name: "grid",
              size: READER_ICON_SIZE
            });
          }
        })
      }), null), insert(_el$3, createComponent(Button, {
        class: READER_FLOATING_ICON_ACTION_CLASS,
        disabled: !FULLSCREEN_SUPPORTED,
        get "aria-label"() {
          return memo(() => !!props.fullscreenActive)() ? texts.reader.exitFullscreen : texts.reader.fullscreen;
        },
        get title() {
          return memo(() => !!props.fullscreenActive)() ? texts.reader.exitFullscreen : texts.reader.fullscreen;
        },
        onClick: () => props.onToggleFullscreen(),
        get children() {
          return createComponent(Icon2, {
            get name() {
              return props.fullscreenActive ? "fullscreen-exit" : "fullscreen";
            },
            size: READER_ICON_SIZE
          });
        }
      }), null), insert(_el$3, createComponent(ReaderDownload, {
        get disabled() {
          return ctx.disabled();
        },
        get downloadInfos() {
          return downloadInfos();
        },
        get pageNum() {
          return progress().pageNum;
        },
        get customization() {
          return ctx.customization;
        }
      }), null), addEventListener(_el$4, "wheel", stopEvent), addEventListener(_el$4, "pointerdown", stopEvent, !0), addEventListener(_el$4, "click", stopEvent, !0), insert(_el$6, createComponent(Button, {
        class: READER_TOOLBAR_BUTTON_CLASS,
        get disabled() {
          return !ctx.customization?.onOpenOriginalPage;
        },
        onClick: () => openOriginal(),
        get children() {
          return createComponent(Icon2, {
            name: "external-link",
            size: READER_ICON_SIZE
          });
        }
      }), null), insert(_el$6, createComponent(Button, {
        class: READER_TOOLBAR_BUTTON_CLASS,
        get "aria-label"() {
          return texts.reader.readingOptions;
        },
        get title() {
          return texts.reader.readingOptions;
        },
        get "aria-expanded"() {
          return moreOpen();
        },
        onClick: () => setMoreOpen((open) => !open),
        get children() {
          return createComponent(Icon2, {
            name: "book-open",
            size: READER_ICON_SIZE
          });
        }
      }), null), insert(_el$6, createComponent(Button, {
        class: READER_TOOLBAR_BUTTON_CLASS,
        get "aria-label"() {
          return texts.help.title;
        },
        get title() {
          return texts.help.title;
        },
        onClick: () => setHelpOpen(!0),
        children: "?"
      }), null), insert(_el$6, createComponent(Button, {
        class: READER_TOOLBAR_BUTTON_CLASS,
        get "aria-label"() {
          return texts.common.actions.close;
        },
        get title() {
          return texts.common.actions.close;
        },
        onClick: () => ctx.close(),
        get children() {
          return createComponent(Icon2, {
            name: "close",
            size: READER_ICON_SIZE
          });
        }
      }), null), insert(_el$5, createComponent(Show, {
        get when() {
          return moreOpen();
        },
        get children() {
          var _el$7 = _tmpl$9();
          return insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-label"() {
              return memo(() => controls().navigationMode === "scroll")() ? texts.reader.scrollMode : texts.reader.pagedMode;
            },
            get title() {
              return memo(() => controls().navigationMode === "scroll")() ? texts.reader.scrollMode : texts.reader.pagedMode;
            },
            onClick: () => {
              let navigationMode = controls().navigationMode === "scroll" ? "paged" : "scroll";
              settings().navigationMode.set(navigationMode), showControlChange(navigationMode === "paged" ? texts.reader.pagedMode : texts.reader.scrollMode);
            },
            get children() {
              return createComponent(Icon2, {
                get name() {
                  return controls().navigationMode === "paged" ? "page" : "scroll-continuous";
                },
                size: READER_ICON_SIZE
              });
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-label"() {
              return memo(() => controls().direction === "rtl")() ? texts.reader.directionRtl : memo(() => controls().direction === "ltr")() ? texts.reader.directionLtr : texts.reader.directionTtb;
            },
            onClick: () => {
              let direction = controls().direction === "rtl" ? "ltr" : controls().direction === "ltr" ? "ttb" : "rtl";
              (controls().navigationMode === "scroll" ? settings().scrollDirection : settings().pagedDirection).set(direction), showControlChange(direction === "rtl" ? texts.reader.directionRtl : direction === "ltr" ? texts.reader.directionLtr : texts.reader.directionTtb);
            },
            get children() {
              return createComponent(Icon2, {
                get name() {
                  return memo(() => controls().direction === "rtl")() ? "arrow-left" : controls().direction === "ltr" ? "arrow-right" : "arrow-down";
                },
                size: READER_ICON_SIZE
              });
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-label"() {
              return memo(() => controls().pageLayout === "double")() ? texts.reader.doublePageMode : texts.reader.singlePageMode;
            },
            get disabled() {
              return controls().navigationMode !== "paged";
            },
            onClick: () => {
              let pageLayout = controls().pageLayout === "single" ? "double" : "single";
              settings().pageLayout.set(pageLayout), showControlChange(pageLayout === "double" ? texts.reader.doublePageMode : texts.reader.singlePageMode);
            },
            get children() {
              return controls().pageLayout === "double" ? "2P" : "1P";
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-pressed"() {
              return controls().firstPageSeparate;
            },
            get "aria-label"() {
              return memo(() => !!controls().firstPageSeparate)() ? texts.reader.pairSecondAndThirdPages : texts.reader.pairFirstAndSecondPages;
            },
            get title() {
              return memo(() => !!controls().firstPageSeparate)() ? texts.reader.pairSecondAndThirdPages : texts.reader.pairFirstAndSecondPages;
            },
            get disabled() {
              return controls().navigationMode !== "paged" || controls().pageLayout !== "double";
            },
            onClick: () => {
              let firstPageSeparate = !controls().firstPageSeparate;
              ctx.firstPageSeparate[1](firstPageSeparate), showControlChange(firstPageSeparate ? texts.reader.pairSecondAndThirdPages : texts.reader.pairFirstAndSecondPages);
            },
            get children() {
              return controls().firstPageSeparate ? "2+3" : "1+2";
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-label"() {
              return memo(() => controls().rightTapAction === "previous")() ? texts.reader.rightTapPrevious : texts.reader.rightTapNext;
            },
            onClick: () => {
              let rightTapAction = controls().rightTapAction === "previous" ? "next" : "previous";
              settings().rightTapAction.set(rightTapAction), showControlChange(rightTapAction === "previous" ? texts.reader.rightTapPrevious : texts.reader.rightTapNext);
            },
            get children() {
              return controls().rightTapAction === "previous" ? "R-" : "R+";
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-label"() {
              return texts.reader.adjustScrollViewport;
            },
            get title() {
              return texts.reader.adjustScrollViewport;
            },
            get disabled() {
              return controls().navigationMode !== "scroll";
            },
            onClick: () => ctx.scrollScale.open(),
            get children() {
              return createComponent(Icon2, {
                name: "viewport",
                size: READER_ICON_SIZE
              });
            }
          }), null), insert(_el$7, createComponent(Button, {
            class: READER_TOOLBAR_BUTTON_CLASS,
            get "aria-pressed"() {
              return statusBarMode() === "always";
            },
            get "aria-label"() {
              return memo(() => statusBarMode() === "always")() ? texts.reader.statusBarAlwaysShow : texts.reader.statusBarHide;
            },
            get title() {
              return memo(() => statusBarMode() === "always")() ? texts.reader.statusBarAlwaysShow : texts.reader.statusBarHide;
            },
            onClick: () => {
              let next = statusBarMode() === "always" ? "hide" : "always";
              ctx.settings.statusBarMode.set(next), showControlChange(next === "always" ? texts.reader.statusBarAlwaysShow : texts.reader.statusBarHide);
            },
            get children() {
              return createComponent(Icon2, {
                get name() {
                  return statusBarMode() === "always" ? "panel-top" : "panel-top-dashed";
                },
                size: READER_ICON_SIZE
              });
            }
          }), null), _el$7;
        }
      }), null);
      var _ref$ = pageNumber;
      return typeof _ref$ == "function" ? use(_ref$, _el$8) : pageNumber = _el$8, insert(_el$8, createComponent(Show, {
        get when() {
          return ctx.chapter?.info().title?.trim();
        },
        children: (title) => [(() => {
          var _el$12 = _tmpl$52();
          return insert(_el$12, title), _el$12;
        })(), _tmpl$62()]
      }), _el$9), insert(_el$9, () => pageNumberText(texts, progress().pageNum, progress().totalPages, controls().navigationMode, controls().pageLayout, controls().firstPageSeparate)), insert(_el$, createComponent(Show, {
        get when() {
          return props.fullscreenActive;
        },
        get children() {
          var _el$0 = _tmpl$25(), _el$1 = _el$0.firstChild, _ref$2 = fullscreenStatus;
          return typeof _ref$2 == "function" ? use(_ref$2, _el$0) : fullscreenStatus = _el$0, insert(_el$1, fullscreenTime), createRenderEffect(() => _el$0.hidden = !statusVisible()), _el$0;
        }
      }), _el$10), insert(_el$, createComponent(Show, {
        get when() {
          return memo(() => !!ctx.chapter?.loading())() ? texts.reader.loadingChapter : controlChange();
        },
        keyed: !0,
        children: (message) => (() => {
          var _el$14 = _tmpl$72();
          return insert(_el$14, message), _el$14;
        })()
      }), _el$10), addEventListener(_el$10, "wheel", stopEvent), addEventListener(_el$10, "pointerdown", stopEvent, !0), addEventListener(_el$10, "click", stopEvent, !0), insert(_el$10, createComponent(ProgressBar, {
        class: "ehpeek-reader-progress-input",
        get direction() {
          return controls().direction === "rtl" ? "rtl" : "ltr";
        },
        get fillPercent() {
          return progressFillPercent(progress());
        },
        get keepInputValue() {
          return progress().keepInputValue;
        },
        get max() {
          return Math.max(1, progress().maxProgressPageNum);
        },
        min: 1,
        step: 1,
        get value() {
          return progress().pageNum;
        },
        onPointerDown: (event) => {
          event.stopPropagation(), ctx.position.beginSeek();
        },
        get onInput() {
          return ctx.position.seek;
        },
        get onCommit() {
          return ctx.position.commitSeek;
        }
      })), insert(_el$, createComponent(Show, {
        get when() {
          return memo(() => !ctx.disabled())() && helpOpen();
        },
        get children() {
          return createComponent(InteractionHelp, {
            variant: "reader",
            onClose: () => setHelpOpen(!1)
          });
        }
      }), null), createRenderEffect((_p$) => {
        var _v$ = leftHandedControls(), _v$2 = String(props.open), _v$3 = fullscreenToolbarTop(), _v$4 = !props.open, _v$5 = !statusVisible(), _v$6 = String(props.open);
        return _v$ !== _p$.e && setAttribute(_el$, "data-left-handed", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$2, "data-open", _p$.t = _v$2), _v$3 !== _p$.a && setStyleProperty(_el$4, "top", _p$.a = _v$3), _v$4 !== _p$.o && (_el$5.hidden = _p$.o = _v$4), _v$5 !== _p$.i && (_el$8.hidden = _p$.i = _v$5), _v$6 !== _p$.n && setAttribute(_el$10, "data-open", _p$.n = _v$6), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0
      }), _el$;
    })();
  }
  function ReaderDownload(props) {
    let texts = useReaderTexts(), startImageDownload = (url, name) => props.customization?.download?.(url, name) ?? !1, [downloadDialogPageNum, setDownloadDialogPageNum] = createSignal(null);
    return createEffect(() => {
      let pageNum = downloadDialogPageNum();
      pageNum !== null && pageNum !== props.pageNum && setDownloadDialogPageNum(null);
    }), [createComponent(Button, {
      class: READER_FLOATING_ICON_ACTION_CLASS,
      get disabled() {
        return props.downloadInfos.length === 0;
      },
      get "aria-label"() {
        return texts.reader.download;
      },
      get title() {
        return texts.reader.download;
      },
      onClick: () => setDownloadDialogPageNum(props.pageNum),
      get children() {
        return createComponent(Icon2, {
          name: "download",
          size: READER_ICON_SIZE
        });
      }
    }), createComponent(Show, {
      get when() {
        return memo(() => !props.disabled && downloadDialogPageNum() !== null)() && props.downloadInfos.length > 0;
      },
      get children() {
        return createComponent(Dialog, {
          bodyClass: "ehpeek-reader-download-body",
          get label() {
            return texts.reader.download;
          },
          onClose: () => setDownloadDialogPageNum(null),
          get title() {
            return `${texts.reader.download} · ${props.downloadInfos.map((info) => info.pageNum).join(", ")}`;
          },
          variant: "reader",
          width: "lg",
          get children() {
            var _el$15 = _tmpl$82(), _el$16 = _el$15.firstChild, _el$17 = _el$16.firstChild, _el$18 = _el$17.nextSibling, _el$19 = _el$18.nextSibling, _el$20 = _el$19.firstChild, _el$21 = _el$20.firstChild;
            return insert(_el$15, createComponent(For, {
              get each() {
                return props.downloadInfos;
              },
              children: (downloadInfo) => (() => {
                var _el$22 = _tmpl$10();
                return insert(_el$22, createComponent(Button, {
                  variant: "option",
                  get disabled() {
                    return !props.customization?.download;
                  },
                  onClick: () => {
                    startImageDownload(downloadInfo.currentImageUrl, downloadInfo.currentFileName) && setDownloadDialogPageNum(null);
                  },
                  get children() {
                    return [(() => {
                      var _el$23 = _tmpl$92();
                      return insert(_el$23, () => `${texts.reader.downloadDisplayedImage} · ${downloadInfo.pageNum}`), _el$23;
                    })(), (() => {
                      var _el$24 = _tmpl$0();
                      return insert(_el$24, () => downloadInfo.currentFileName), _el$24;
                    })()];
                  }
                }), null), insert(_el$22, createComponent(Button, {
                  variant: "option",
                  get disabled() {
                    return !downloadInfo.originalImageUrl || !props.customization?.download;
                  },
                  onClick: () => {
                    downloadInfo.originalImageUrl && startImageDownload(downloadInfo.originalImageUrl, downloadInfo.originalFileName) && setDownloadDialogPageNum(null);
                  },
                  get children() {
                    return [(() => {
                      var _el$25 = _tmpl$92();
                      return insert(_el$25, () => `${texts.reader.downloadOriginalImage} · ${downloadInfo.pageNum}`), _el$25;
                    })(), (() => {
                      var _el$26 = _tmpl$1();
                      return insert(_el$26, (() => {
                        var _c$ = memo(() => !!downloadInfo.originalImageUrl);
                        return () => _c$() ? texts.reader.originalImageSource : texts.reader.originalImageUnavailable;
                      })()), _el$26;
                    })()];
                  }
                }), null), _el$22;
              })()
            }), _el$16), insert(_el$17, () => texts.reader.downloadHelpLabel), insert(_el$18, () => props.customization?.downloadHelp?.()), insert(_el$20, () => texts.reader.openImage, _el$21), insert(_el$19, createComponent(For, {
              get each() {
                return props.downloadInfos;
              },
              children: (downloadInfo) => [(() => {
                var _el$27 = _tmpl$11();
                return insert(_el$27, () => `${texts.reader.displayedImageShort} ${downloadInfo.pageNum}`), createRenderEffect(() => setAttribute(_el$27, "href", downloadInfo.currentImageUrl)), _el$27;
              })(), createComponent(Show, {
                get when() {
                  return downloadInfo.originalImageUrl;
                },
                children: (originalImageUrl) => (() => {
                  var _el$28 = _tmpl$11();
                  return insert(_el$28, () => `${texts.reader.originalImageShort} ${downloadInfo.pageNum}`), createRenderEffect(() => setAttribute(_el$28, "href", originalImageUrl())), _el$28;
                })()
              })]
            }), null), _el$15;
          }
        });
      }
    })];
  }
  function createFullscreenTime(enabled) {
    let [time, setTime] = createSignal(TIME_FORMATTER.format(/* @__PURE__ */ new Date()));
    return createEffect(() => {
      if (!enabled())
        return;
      let updateTime = () => setTime(TIME_FORMATTER.format(/* @__PURE__ */ new Date()));
      updateTime();
      let interval = null, timeout = window.setTimeout(() => {
        updateTime(), interval = window.setInterval(updateTime, 6e4);
      }, 6e4 - Date.now() % 6e4);
      onCleanup(() => {
        window.clearTimeout(timeout), interval !== null && window.clearInterval(interval);
      });
    }), time;
  }
  function progressFillPercent(progress) {
    let max = Math.max(1, progress.maxProgressPageNum), value = Math.min(max, Math.max(1, progress.pageNum));
    return max > 1 ? (value - 1) / (max - 1) * 100 : 100;
  }
  function pageNumberText(texts, pageNum, totalPages, navigationMode, pageLayout, firstPageSeparate) {
    if (totalPages && pageNum === totalPages + 1)
      return texts.reader.endPage;
    let doublePage = navigationMode === "paged" && pageLayout === "double" && !(firstPageSeparate && pageNum === 1);
    if (!totalPages)
      return doublePage ? `${pageNum}–${pageNum + 1}` : String(pageNum);
    let doublePageEnd = Math.min(totalPages, pageNum + 1);
    return doublePage && doublePageEnd > pageNum ? `${pageNum}–${doublePageEnd} / ${totalPages}` : `${pageNum} / ${totalPages}`;
  }
  delegateEvents(["click", "pointerdown"]);

  // ../../../ehpeek/packages/reader/dist/chunk-DMP7P2DM.js
  function createPagesScroller(element) {
    let clampedTop = (scrollTop, bounds) => bounds ? clamp(scrollTop, bounds.min ?? Number.NEGATIVE_INFINITY, bounds.max ?? Number.POSITIVE_INFINITY) : scrollTop;
    return {
      element,
      resetPosition() {
        element.scrollLeft = 0, element.scrollTop = 0;
      },
      scrollLeft() {
        return element.scrollLeft;
      },
      scrollTop() {
        return element.scrollTop;
      },
      viewportWidth() {
        return element.clientWidth || window.innerWidth || 1;
      },
      viewportHeight() {
        return element.clientHeight;
      },
      viewportXRatio(clientX) {
        let bounds = element.getBoundingClientRect();
        return (clientX - bounds.left) / Math.max(1, bounds.width);
      },
      moveToLeft(scrollLeft) {
        element.scrollLeft !== scrollLeft && (element.scrollLeft = scrollLeft);
      },
      centerHorizontal() {
        element.scrollLeft = Math.max(0, (element.scrollWidth - element.clientWidth) / 2);
      },
      centerVertical() {
        element.scrollTop = Math.max(0, (element.scrollHeight - element.clientHeight) / 2);
      },
      centerAnchor() {
        let viewportRect = element.getBoundingClientRect(), centerX = viewportRect.left + viewportRect.width / 2, centerY = viewportRect.top + viewportRect.height / 2, pages = Array.from(element.querySelectorAll(".ehpeek-page")), closest = null;
        for (let node of pages) {
          let rect2 = node.getBoundingClientRect(), dx = centerX < rect2.left ? rect2.left - centerX : centerX > rect2.right ? centerX - rect2.right : 0, dy = centerY < rect2.top ? rect2.top - centerY : centerY > rect2.bottom ? centerY - rect2.bottom : 0, distance = Math.hypot(dx, dy);
          (!closest || distance < closest.distance) && (closest = { distance, node });
        }
        if (!closest)
          return null;
        let rect = closest.node.getBoundingClientRect(), pageNum = Number(closest.node.dataset.ehpeekPageNum || "");
        return Number.isFinite(pageNum) && rect.width > 0 && rect.height > 0 ? {
          pageNum,
          xRatio: (centerX - rect.left) / rect.width,
          yRatio: (centerY - rect.top) / rect.height
        } : null;
      },
      restoreCenterAnchor(anchor) {
        let node = element.querySelector(`.ehpeek-page[data-ehpeek-page-num="${anchor.pageNum}"]`);
        if (!node)
          return;
        let viewportRect = element.getBoundingClientRect(), pageRect = node.getBoundingClientRect(), centerX = viewportRect.left + viewportRect.width / 2, centerY = viewportRect.top + viewportRect.height / 2, leftDelta = pageRect.left + pageRect.width * anchor.xRatio - centerX, topDelta = pageRect.top + pageRect.height * anchor.yRatio - centerY;
        Math.abs(leftDelta) >= 0.5 && (element.scrollLeft += leftDelta), Math.abs(topDelta) >= 0.5 && (element.scrollTop += topDelta);
      },
      moveToTop(scrollTop, bounds) {
        let nextScrollTop = clampedTop(scrollTop, bounds);
        element.scrollTop !== nextScrollTop && (element.scrollTop = nextScrollTop);
      },
      slotTop(elements) {
        let elementsRect = elements.node.getBoundingClientRect(), scrollerRect = element.getBoundingClientRect();
        return element.scrollTop + elementsRect.top - scrollerRect.top;
      },
      slotLeft(elements) {
        let elementsRect = elements.node.getBoundingClientRect(), scrollerRect = element.getBoundingClientRect();
        return element.scrollLeft + elementsRect.left - scrollerRect.left;
      },
      slotOffset(elements, navigationMode, direction, pageLayout) {
        let pageRect = elements.node.getBoundingClientRect(), scrollerRect = element.getBoundingClientRect();
        return direction === "ttb" ? pageRect.top - scrollerRect.top : direction === "rtl" && (navigationMode === "scroll" || pageLayout === "double") ? pageRect.right - scrollerRect.right : pageRect.left - scrollerRect.left;
      },
      slotContainsViewportTarget(elements, direction) {
        let scrollerRect = element.getBoundingClientRect(), rect = elements.node.getBoundingClientRect();
        if (direction === "ttb") {
          let target2 = scrollerRect.top + Math.min(80, scrollerRect.height * 0.14);
          return rect.top <= target2 && rect.bottom > target2;
        }
        let offset = Math.min(80, scrollerRect.width * 0.14), target = direction === "rtl" ? scrollerRect.right - offset : scrollerRect.left + offset;
        return rect.left <= target && rect.right > target;
      },
      slotViewportStartDistance(elements, direction) {
        let scrollerRect = element.getBoundingClientRect(), rect = elements.node.getBoundingClientRect();
        return rect.bottom <= scrollerRect.top || rect.top >= scrollerRect.bottom || rect.right <= scrollerRect.left || rect.left >= scrollerRect.right ? null : direction === "ttb" ? Math.max(0, rect.top - scrollerRect.top) : direction === "rtl" ? Math.max(0, scrollerRect.right - rect.right) : Math.max(0, rect.left - scrollerRect.left);
      }
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-F3VC7OD7.js
  var SCROLL_ANIMATION_MS = 180, SCROLL_EASING_POWER = 3, ANIMATION_FRAME_MIN_DELTA_MS = 1, ANIMATION_FRAME_MAX_DELTA_MS = 32, SCROLL_FLING_MIN_VELOCITY = 0.35, SCROLL_FLING_STOP_VELOCITY = 0.02, SCROLL_FLING_DECAY = 45e-4, VERTICAL_SCROLL_FLING_INITIAL_VELOCITY_FACTOR = 1.2, ScrollAnimator = class {
    constructor(axis) {
      this.axis = axis, this.frame = null;
    }
    scrollTo(scroller, target, motion = "instant", onComplete) {
      if (this.cancel(), motion !== "animated") {
        this.setScrollPosition(scroller, target), onComplete?.();
        return;
      }
      this.scrollWithRaf(scroller, target, onComplete);
    }
    cancel() {
      this.frame !== null && (window.cancelAnimationFrame(this.frame), this.frame = null);
    }
    scrollWithRaf(scroller, target, onComplete) {
      let start = this.scrollPosition(scroller), delta = target - start, lastFrameTime = performance.now(), animationTime = 0, step = (time) => {
        let elapsed = clamp(time - lastFrameTime, ANIMATION_FRAME_MIN_DELTA_MS, ANIMATION_FRAME_MAX_DELTA_MS);
        lastFrameTime = time, animationTime += elapsed;
        let progress = clamp(animationTime / SCROLL_ANIMATION_MS, 0, 1), eased = 1 - Math.pow(1 - progress, SCROLL_EASING_POWER);
        if (this.setScrollPosition(scroller, start + delta * eased), progress >= 1) {
          this.frame = null, onComplete?.();
          return;
        }
        this.frame = window.requestAnimationFrame(step);
      };
      this.frame = window.requestAnimationFrame(step);
    }
    scrollPosition(scroller) {
      return this.axis === "x" ? scroller.scrollLeft : scroller.scrollTop;
    }
    setScrollPosition(scroller, value) {
      this.axis === "x" ? scroller.scrollLeft = value : scroller.scrollTop = value;
    }
  }, ScrollFlingAnimator = class {
    constructor() {
      this.frame = null, this.velocity = 0, this.lastFrameTime = 0;
    }
    running() {
      return this.frame !== null;
    }
    start(options) {
      this.cancel();
      let scaledInitialVelocity = options.initialVelocity * (options.axis === "y" ? VERTICAL_SCROLL_FLING_INITIAL_VELOCITY_FACTOR : 1), initialVelocity = options.maxVelocity ? clamp(scaledInitialVelocity, -options.maxVelocity, options.maxVelocity) : scaledInitialVelocity;
      if (Math.abs(initialVelocity) < SCROLL_FLING_MIN_VELOCITY)
        return;
      this.velocity = initialVelocity, this.lastFrameTime = performance.now();
      let step = (time) => {
        if (!options.canRun()) {
          this.cancel();
          return;
        }
        let elapsed = clamp(
          time - this.lastFrameTime,
          ANIMATION_FRAME_MIN_DELTA_MS,
          options.maxFrameDelta ?? ANIMATION_FRAME_MAX_DELTA_MS
        );
        this.lastFrameTime = time;
        let previousPosition = options.axis === "x" ? options.scroller.scrollLeft : options.scroller.scrollTop;
        if (options.setScrollPosition(previousPosition + this.velocity * elapsed), (options.axis === "x" ? options.scroller.scrollLeft : options.scroller.scrollTop) === previousPosition) {
          this.cancel(), options.onStop();
          return;
        }
        if (this.velocity *= Math.exp(-(options.decay ?? SCROLL_FLING_DECAY) * elapsed), Math.abs(this.velocity) < SCROLL_FLING_STOP_VELOCITY) {
          this.cancel(), options.onStop();
          return;
        }
        this.frame = window.requestAnimationFrame(step);
      };
      this.frame = window.requestAnimationFrame(step);
    }
    cancel() {
      let running = this.frame !== null;
      return this.frame !== null && (window.cancelAnimationFrame(this.frame), this.frame = null), this.velocity = 0, running;
    }
  };

  // ../../../ehpeek/packages/reader/dist/chunk-V7QAVQKV.js
  var DEFAULT_TAP_MOVE_THRESHOLD_PX = 8, DEFAULT_DRAG_START_THRESHOLD_PX = 8, DEFAULT_DRAG_INTENT_RATIO = 1, VELOCITY_SAMPLE_WINDOW_MS = 60, MOUSE_POINTER_ID = -1, PointerGesture = class {
    constructor(target, callbacks) {
      __publicField(this, "pinchPointers", /* @__PURE__ */ new Map()), __publicField(this, "drag", null), __publicField(this, "holdTimer", null), __publicField(this, "suppressClick", !1), __publicField(this, "suppressClickTimer", null), __publicField(this, "pinch", null), __publicField(this, "onDragStart", (event) => {
        this.drag?.canDrag && event.preventDefault();
      }), __publicField(this, "onClick", (event) => {
        this.suppressClick && (this.clearClickSuppression(), event.preventDefault(), event.stopImmediatePropagation());
      }), __publicField(this, "onClickSuppressionPointerDown", () => {
        this.clearClickSuppression();
      }), __publicField(this, "onContextMenu", () => {
        this.drag?.active || (this.cancel(), this.clearPinch());
      }), __publicField(this, "onPointerDown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0 || this.trackPinchPointerDown(event) || this.pinch || this.drag)
          return;
        let callbacks2 = this.callbacks(), canDrag = callbacks2.shouldCaptureDrag?.(event) ?? !0;
        (canDrag || (callbacks2.shouldObserveTap?.(event) ?? !1)) && (this.start(event.pointerId, event.pointerType, event.clientX, event.clientY, event, canDrag), event.pointerType === "mouse" ? (callbacks2.onMouseDown?.(event) && this.consumePress(), this.addMouseListeners()) : callbacks2.onNonMouseDown?.(event) && this.consumePress());
      }), __publicField(this, "onMouseDown", (event) => {
        event.button !== 0 || typeof PointerEvent < "u" || this.drag || !(this.callbacks().shouldCaptureDrag?.(event) ?? !0) || (this.start(MOUSE_POINTER_ID, "mouse", event.clientX, event.clientY, event, !0), this.callbacks().onMouseDown?.(event) && this.consumePress(), this.addMouseListeners());
      }), __publicField(this, "onPointerMove", (event) => {
        if (!(!this.drag || event.pointerId !== this.drag.pointerId || this.drag.pointerType === "mouse")) {
          if (this.drag.canDrag && typeof event.getCoalescedEvents == "function") {
            let coalesced = event.getCoalescedEvents();
            for (let i = 0; i < coalesced.length - 1; i += 1) {
              let sample = coalesced[i];
              if (!this.drag || !sample) break;
              this.updateLastMove(this.drag, sample.clientX, sample.clientY, sample);
            }
          }
          this.move(event.clientX, event.clientY, event);
        }
      }), __publicField(this, "onPointerUp", (event) => {
        !this.drag || event.pointerId !== this.drag.pointerId || (this.finish(event.clientX, event.clientY, event), this.releasePinchPointer(event));
      }), __publicField(this, "onPointerCancel", (event) => {
        !this.drag || event.pointerId !== this.drag.pointerId || (this.finish(event.clientX, event.clientY, event, !0), this.releasePinchPointer(event));
      }), __publicField(this, "onMouseMove", (event) => {
        !this.drag || this.drag.pointerType !== "mouse" || this.move(event.clientX, event.clientY, event);
      }), __publicField(this, "onMouseUp", (event) => {
        !this.drag || this.drag.pointerType !== "mouse" || this.finish(event.clientX, event.clientY, event);
      }), __publicField(this, "onPinchPointerMove", (event) => {
        if (!this.pinch || !this.pinchPointers.has(event.pointerId))
          return;
        this.pinchPointers.set(event.pointerId, {
          clientX: event.clientX,
          clientY: event.clientY
        });
        let snapshot = this.pinchSnapshot();
        snapshot && (this.callbacks().onPinchMove?.({
          ...snapshot,
          scale: snapshot.distance / this.pinch.startDistance
        }, event), event.preventDefault());
      }), __publicField(this, "onPinchPointerEnd", (event) => {
        this.pinchPointers.has(event.pointerId) && (this.pinchPointers.delete(event.pointerId), !(!this.pinch || this.pinchPointers.size >= 2) && (this.callbacks().onPinchEnd?.(), this.clearPinch(), event.preventDefault()));
      }), this.target = target, this.callbacks = callbacks, this.setDragging(!1), target.addEventListener("pointerdown", this.onPointerDown), target.addEventListener("mousedown", this.onMouseDown), target.addEventListener("dragstart", this.onDragStart), target.addEventListener("contextmenu", this.onContextMenu);
    }
    dispose() {
      this.drag && this.releaseCapture(this.drag), this.drag = null, this.clearHold(), this.setDragging(!1), this.clearPinch(), this.removePointerListeners(), this.removeMouseListeners(), this.target.removeEventListener("pointerdown", this.onPointerDown), this.target.removeEventListener("mousedown", this.onMouseDown), this.target.removeEventListener("dragstart", this.onDragStart), this.target.removeEventListener("contextmenu", this.onContextMenu), this.clearClickSuppression();
    }
    isDragging() {
      return this.drag?.active === !0;
    }
    cancel(preservePinchPointers = !1) {
      let drag = this.drag;
      drag && (this.releaseCapture(drag), preservePinchPointers || this.pinchPointers.delete(drag.pointerId), this.drag = null, this.clearHold(), this.setDragging(!1), this.removePointerListeners(), this.removeMouseListeners());
    }
    consumePress() {
      this.clearHold(), this.drag && (this.drag.pressConsumed = !0, this.drag.tapCancelled = !0);
    }
    start(pointerId, pointerType, clientX, clientY, event, canDrag) {
      this.drag = {
        active: !1,
        canDrag,
        captureTarget: null,
        pointerId,
        pointerType,
        pressConsumed: !1,
        startClientX: clientX,
        startClientY: clientY,
        holdConsumed: !1,
        startTarget: event.target,
        tapCancelled: !1,
        velocityX: 0,
        velocityY: 0,
        velocitySamples: [{
          clientX,
          clientY,
          timeStamp: event.timeStamp
        }]
      };
      let captureTarget = event.target;
      canDrag && "pointerId" in event && typeof captureTarget?.setPointerCapture == "function" && (captureTarget.setPointerCapture(pointerId), this.drag.captureTarget = captureTarget), this.addPointerListeners(), this.startHold(this.drag, event);
    }
    move(clientX, clientY, event) {
      let drag = this.drag;
      if (!drag)
        return;
      if (drag.holdConsumed) {
        event.preventDefault();
        return;
      }
      let dx = clientX - drag.startClientX, dy = clientY - drag.startClientY, tapMoveThreshold = this.tapMoveThreshold();
      if ((Math.abs(dx) >= tapMoveThreshold || Math.abs(dy) >= tapMoveThreshold) && (drag.tapCancelled = !0, this.clearHold()), !drag.canDrag) {
        this.updateLastMove(drag, clientX, clientY, event);
        return;
      }
      let intent = this.dragIntent(dx, dy);
      if (!drag.active && intent === "cancel") {
        this.cancel();
        return;
      }
      if (!drag.active && intent !== "start") {
        this.updateLastMove(drag, clientX, clientY, event);
        return;
      }
      drag.active || this.activateDrag(drag, event), this.updateLastMove(drag, clientX, clientY, event), this.callbacks().onMove?.({
        pointerId: drag.pointerId,
        clientX,
        clientY,
        dx: clientX - drag.startClientX,
        dy: clientY - drag.startClientY,
        velocityX: drag.velocityX,
        velocityY: drag.velocityY
      }, event), event.preventDefault();
    }
    finish(clientX, clientY, event, cancelled = !1) {
      let drag = this.drag;
      if (!drag)
        return;
      this.drag = null, this.clearHold(), this.setDragging(!1), this.releaseCapture(drag), this.removePointerListeners(), this.removeMouseListeners(), !cancelled && drag.active && this.updateLastMove(drag, clientX, clientY, event);
      let info = {
        pointerId: drag.pointerId,
        clientX,
        clientY,
        dx: clientX - drag.startClientX,
        dy: clientY - drag.startClientY,
        velocityX: drag.velocityX,
        velocityY: drag.velocityY
      };
      if (drag.holdConsumed || drag.pressConsumed && !drag.active) {
        this.suppressNextClick();
        return;
      }
      let tapMoveThreshold = this.tapMoveThreshold(), isTap = !drag.tapCancelled && Math.abs(info.dx) < tapMoveThreshold && Math.abs(info.dy) < tapMoveThreshold;
      if (!cancelled && !drag.active && isTap && this.callbacks().onTap?.({
        ...info,
        startTarget: drag.startTarget
      }, event), drag.active) {
        if (cancelled) {
          this.callbacks().onEnd?.({
            ...info,
            dx: 0,
            dy: 0,
            velocityX: 0,
            velocityY: 0
          }, event);
          return;
        }
        this.suppressNextClick(), this.callbacks().onEnd?.(info, event);
      }
    }
    addPointerListeners() {
      document.addEventListener("pointermove", this.onPointerMove, !0), document.addEventListener("pointerup", this.onPointerUp, !0), document.addEventListener("pointercancel", this.onPointerCancel, !0);
    }
    removePointerListeners() {
      document.removeEventListener("pointermove", this.onPointerMove, !0), document.removeEventListener("pointerup", this.onPointerUp, !0), document.removeEventListener("pointercancel", this.onPointerCancel, !0);
    }
    addMouseListeners() {
      window.addEventListener("mousemove", this.onMouseMove, !0), window.addEventListener("mouseup", this.onMouseUp, !0);
    }
    removeMouseListeners() {
      window.removeEventListener("mousemove", this.onMouseMove, !0), window.removeEventListener("mouseup", this.onMouseUp, !0);
    }
    trackPinchPointerDown(event) {
      let callbacks = this.callbacks();
      if (!callbacks.onPinchStart || event.pointerType === "mouse" || (this.pinchPointers.set(event.pointerId, {
        clientX: event.clientX,
        clientY: event.clientY
      }), this.pinch || this.pinchPointers.size !== 2))
        return !1;
      let snapshot = this.pinchSnapshot();
      return snapshot ? callbacks.onPinchStart(snapshot, event) ? (this.cancel(!0), this.pinch = {
        startDistance: snapshot.distance
      }, this.addPinchListeners(), event.preventDefault(), event.stopPropagation(), !0) : (this.pinchPointers.delete(event.pointerId), !1) : !1;
    }
    addPinchListeners() {
      document.addEventListener("pointermove", this.onPinchPointerMove, !0), document.addEventListener("pointerup", this.onPinchPointerEnd, !0), document.addEventListener("pointercancel", this.onPinchPointerEnd, !0);
    }
    removePinchListeners() {
      document.removeEventListener("pointermove", this.onPinchPointerMove, !0), document.removeEventListener("pointerup", this.onPinchPointerEnd, !0), document.removeEventListener("pointercancel", this.onPinchPointerEnd, !0);
    }
    clearPinch() {
      this.pinch = null, this.pinchPointers.clear(), this.removePinchListeners();
    }
    releasePinchPointer(event) {
      this.pinch || this.pinchPointers.delete(event.pointerId);
    }
    pinchSnapshot() {
      let points = Array.from(this.pinchPointers.values()), first = points[0], second = points[1];
      if (!first || !second)
        return null;
      let dx = second.clientX - first.clientX, dy = second.clientY - first.clientY;
      return {
        clientX: (first.clientX + second.clientX) / 2,
        clientY: (first.clientY + second.clientY) / 2,
        distance: Math.hypot(dx, dy)
      };
    }
    tapMoveThreshold() {
      return this.callbacks().tapMoveThreshold ?? DEFAULT_TAP_MOVE_THRESHOLD_PX;
    }
    startHold(drag, event) {
      let callbacks = this.callbacks();
      callbacks.holdDelay === void 0 || !callbacks.onHold || (this.holdTimer = window.setTimeout(() => {
        if (this.holdTimer = null, this.drag !== drag || drag.active || drag.tapCancelled)
          return;
        let result = this.callbacks().onHold?.({
          clientX: drag.startClientX,
          clientY: drag.startClientY,
          pointerId: drag.pointerId
        }, event);
        result && (drag.tapCancelled = !0, result === "consume" ? drag.holdConsumed = !0 : this.activateDrag(drag, event));
      }, callbacks.holdDelay));
    }
    clearHold() {
      this.holdTimer !== null && (window.clearTimeout(this.holdTimer), this.holdTimer = null);
    }
    dragStartThreshold() {
      return this.callbacks().dragStartThreshold ?? DEFAULT_DRAG_START_THRESHOLD_PX;
    }
    dragIntentRatio() {
      return this.callbacks().dragIntentRatio ?? DEFAULT_DRAG_INTENT_RATIO;
    }
    dragAxis() {
      return this.callbacks().dragAxis ?? "any";
    }
    dragIntent(dx, dy) {
      let absX = Math.abs(dx), absY = Math.abs(dy), threshold = this.dragStartThreshold(), ratio = this.dragIntentRatio();
      return this.dragAxis() === "x" ? absY >= threshold && absY > absX ? "cancel" : absX >= threshold && absX >= absY * ratio ? "start" : "pending" : this.dragAxis() === "y" ? absX >= threshold && absX > absY ? "cancel" : absY >= threshold && absY >= absX * ratio ? "start" : "pending" : Math.hypot(dx, dy) >= threshold ? "start" : "pending";
    }
    activateDrag(drag, event) {
      drag.active = !0, this.setDragging(!0), drag.pointerType === "mouse" && window.getSelection()?.removeAllRanges(), this.callbacks().onStart?.({
        pointerId: drag.pointerId,
        clientX: drag.startClientX,
        clientY: drag.startClientY
      }, event), event.preventDefault();
    }
    updateLastMove(drag, clientX, clientY, event) {
      drag.velocitySamples.push({
        clientX,
        clientY,
        timeStamp: event.timeStamp
      });
      let cutoff = event.timeStamp - VELOCITY_SAMPLE_WINDOW_MS;
      for (; drag.velocitySamples.length > 2 && (drag.velocitySamples[0]?.timeStamp ?? event.timeStamp) < cutoff; )
        drag.velocitySamples.shift();
      let first = drag.velocitySamples[0];
      if (first) {
        let elapsed = Math.max(1, event.timeStamp - first.timeStamp);
        drag.velocityX = (clientX - first.clientX) / elapsed, drag.velocityY = (clientY - first.clientY) / elapsed;
      }
    }
    suppressNextClick() {
      this.suppressClick = !0, this.target.addEventListener("click", this.onClick, !0), this.target.addEventListener("mousedown", this.onClickSuppressionPointerDown, !0), this.target.addEventListener("pointerdown", this.onClickSuppressionPointerDown, !0), this.suppressClickTimer !== null && window.clearTimeout(this.suppressClickTimer), this.suppressClickTimer = window.setTimeout(() => {
        this.clearClickSuppression();
      }, 400);
    }
    clearClickSuppression() {
      this.suppressClick = !1, this.target.removeEventListener("click", this.onClick, !0), this.target.removeEventListener("mousedown", this.onClickSuppressionPointerDown, !0), this.target.removeEventListener("pointerdown", this.onClickSuppressionPointerDown, !0), this.suppressClickTimer !== null && (window.clearTimeout(this.suppressClickTimer), this.suppressClickTimer = null);
    }
    setDragging(dragging) {
      this.target.dataset.dragging = String(dragging);
    }
    releaseCapture(drag) {
      drag.captureTarget?.hasPointerCapture(drag.pointerId) && drag.captureTarget.releasePointerCapture(drag.pointerId);
    }
  };
  function createPointerGestureElement(target, callbacks) {
    let gesture = null;
    return createEffect(() => {
      let element = target();
      element && (gesture = new PointerGesture(element, callbacks), onCleanup(() => {
        gesture?.dispose(), gesture = null;
      }));
    }), () => gesture?.isDragging() ?? !1;
  }

  // ../../../ehpeek/packages/reader/dist/chunk-EBI6POPU.js
  var _tmpl$12 = /* @__PURE__ */ template("<span class=ehpeek-reader-page-loading role=status>"), _tmpl$26 = /* @__PURE__ */ template("<button type=button class=ehpeek-reader-page-reload>"), _tmpl$36 = /* @__PURE__ */ template("<div class=ehpeek-reader-page-error>"), _tmpl$44 = /* @__PURE__ */ template("<div class=ehpeek-reader-page-error-detail>"), _tmpl$53 = /* @__PURE__ */ template("<div class=ehpeek-reader-placeholder>"), _tmpl$63 = /* @__PURE__ */ template("<span class=ehpeek-reader-placeholder-loading aria-hidden=true><span class=ehpeek-reader-placeholder-number></span><span class=ehpeek-reader-placeholder-spinner>"), _tmpl$73 = /* @__PURE__ */ template("<span class=ehpeek-reader-end-chapter><span></span><span class=ehpeek-reader-end-chapter-title>");
  function ReaderPageView(props) {
    let ctx = useReaderContext(), texts = useReaderTexts(), resource = () => ctx.loading.page(props.pageNum), kind = () => props.pageNum < 1 ? "blank" : ctx.source.totalPages && props.pageNum === ctx.source.totalPages + 1 ? "end" : ctx.source.totalPages && props.pageNum > ctx.source.totalPages ? "blank" : "page", chapterLoadingNext = () => kind() === "end" && ctx.chapter?.loading() === "next", hasNextChapter = () => kind() === "end" && !!ctx.chapter?.info().hasNext, nextChapterTitle = () => ctx.chapter?.info().nextTitle?.trim() || null, state = () => kind() === "page" ? resource()?.status ?? "idle" : chapterLoadingNext() ? "loading" : "ready", text = () => kind() === "end" ? chapterLoadingNext() ? texts.reader.loadingChapter : hasNextChapter() ? texts.reader.nextChapterPrompt : ctx.tapEndToExit ? texts.reader.end : texts.reader.endReached : kind() === "blank" ? "" : String(props.pageNum), image = () => resource()?.element, stop = (event) => {
      event.preventDefault(), event.stopPropagation();
    };
    return [createComponent(Show, {
      get when() {
        return image();
      },
      keyed: !0,
      get fallback() {
        return (() => {
          var _el$2 = _tmpl$53();
          return insert(_el$2, createComponent(Show, {
            get when() {
              return state() === "error";
            },
            get fallback() {
              return createComponent(Show, {
                get when() {
                  return state() === "loading";
                },
                get fallback() {
                  return createComponent(Show, {
                    get when() {
                      return memo(() => !!hasNextChapter())() && nextChapterTitle();
                    },
                    get fallback() {
                      return text();
                    },
                    get children() {
                      var _el$8 = _tmpl$73(), _el$9 = _el$8.firstChild, _el$0 = _el$9.nextSibling;
                      return insert(_el$9, text), insert(_el$0, nextChapterTitle), _el$8;
                    }
                  });
                },
                get children() {
                  var _el$6 = _tmpl$63(), _el$7 = _el$6.firstChild;
                  return insert(_el$7, text), _el$6;
                }
              });
            },
            get children() {
              return [(() => {
                var _el$3 = _tmpl$26();
                return _el$3.$$click = (event) => {
                  stop(event), ctx.disabled() || ctx.loading.retry(props.pageNum);
                }, _el$3.$$pointerdown = stop, insert(_el$3, createComponent(Icon2, {
                  name: "refresh",
                  size: "var(--ui-icon-size-xl)"
                })), createRenderEffect((_p$) => {
                  var _v$ = `${texts.reader.reloadPage} ${props.pageNum}`, _v$2 = texts.reader.reloadPage;
                  return _v$ !== _p$.e && setAttribute(_el$3, "aria-label", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$3, "title", _p$.t = _v$2), _p$;
                }, {
                  e: void 0,
                  t: void 0
                }), _el$3;
              })(), (() => {
                var _el$4 = _tmpl$36();
                return insert(_el$4, () => texts.common.status.failed), _el$4;
              })(), createComponent(Show, {
                get when() {
                  return resource()?.error;
                },
                get children() {
                  var _el$5 = _tmpl$44();
                  return insert(_el$5, () => resource()?.error), _el$5;
                }
              })];
            }
          })), createRenderEffect((_p$) => {
            var _v$3 = state(), _v$4 = kind(), _v$5 = state() === "loading" ? "status" : void 0, _v$6 = state() === "loading" ? `${texts.common.status.loading} ${text()}` : void 0;
            return _v$3 !== _p$.e && setAttribute(_el$2, "data-state", _p$.e = _v$3), _v$4 !== _p$.t && setAttribute(_el$2, "data-kind", _p$.t = _v$4), _v$5 !== _p$.a && setAttribute(_el$2, "role", _p$.a = _v$5), _v$6 !== _p$.o && setAttribute(_el$2, "aria-label", _p$.o = _v$6), _p$;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0
          }), _el$2;
        })();
      },
      children: (element) => element
    }), createComponent(Show, {
      get when() {
        return memo(() => state() === "loading")() && image();
      },
      get children() {
        var _el$ = _tmpl$12();
        return createRenderEffect(() => setAttribute(_el$, "aria-label", texts.common.status.loading)), _el$;
      }
    })];
  }
  delegateEvents(["pointerdown", "click"]);

  // ../../../ehpeek/packages/reader/dist/chunk-FMWISELY.js
  var _tmpl$13 = /* @__PURE__ */ template("<div class=ehpeek-position-bar data-axis=horizontal aria-orientation=horizontal role=scrollbar><div class=ehpeek-position-bar__track></div><div class=ehpeek-position-bar__thumb><span class=ehpeek-position-bar__fill style=transform-origin:bottom>"), _tmpl$27 = /* @__PURE__ */ template("<div class=ehpeek-position-bar data-axis=vertical aria-orientation=vertical role=scrollbar><div class=ehpeek-position-bar__track></div><div class=ehpeek-position-bar__thumb><span class=ehpeek-position-bar__fill style=transform-origin:right>");
  function PositionBar(props) {
    let pixelScale = useUiPixelScale(), [dragging, setDragging] = createSignal(!1), track, thumb, dragOffset = 0, capturedPointer = null;
    createEffect(() => {
      props.disabled && (setDragging(!1), capturedPointer !== null && track.hasPointerCapture(capturedPointer) && track.releasePointerCapture(capturedPointer), capturedPointer = null);
    });
    let axis = untrack(() => props.axis), thickness = () => props.thickness ?? "normal", horizontal = axis === "horizontal", minValue = () => props.minValue ?? 1, valueRange = () => Math.max(0, props.maxValue - minValue()), expanded = () => !!props.expanded || dragging(), visible = () => props.visible !== !1 || dragging(), logicalPosition = () => valueRange() === 0 ? 0 : (props.currentValue - minValue()) / valueRange() * 100, visualPosition = () => horizontal && props.reversed ? 100 - logicalPosition() : logicalPosition(), thumbRatio = () => clamp(props.visibleRatio ?? (props.visibleValueCount ?? 1) / Math.max(1, valueRange() + 1), 0, 1), draggable = () => !props.disabled && valueRange() > 0 && thumbRatio() < 1, coordinate = (event) => horizontal ? event.clientX : event.clientY, valueAt = (pointerCoordinate) => {
      let trackRect = track.getBoundingClientRect(), trackStart = horizontal ? trackRect.left : trackRect.top, trackLength = horizontal ? trackRect.width : trackRect.height, thumbLength = horizontal ? thumb.offsetWidth : thumb.offsetHeight, visualRatio = clamp((pointerCoordinate - trackStart - dragOffset) / Math.max(1, trackLength - thumbLength), 0, 1), ratio = horizontal && props.reversed ? 1 - visualRatio : visualRatio;
      return minValue() + ratio * valueRange();
    }, inputAt = (event) => {
      let value = valueAt(coordinate(event));
      return props.onInput(value), value;
    }, onPointerDown = (event) => {
      if (event.preventDefault(), event.stopPropagation(), !draggable())
        return;
      let thumbPressed = event.target instanceof Node && thumb.contains(event.target);
      if (!thumbPressed && props.trackClickEnabled === !1)
        return;
      setDragging(!0), track.setPointerCapture(event.pointerId), capturedPointer = event.pointerId;
      let thumbRect = thumb.getBoundingClientRect();
      dragOffset = thumbPressed ? coordinate(event) - (horizontal ? thumbRect.left : thumbRect.top) : (horizontal ? thumbRect.width : thumbRect.height) / 2, props.onPointerDown?.(event), inputAt(event);
    }, onPointerMove = (event) => {
      dragging() && inputAt(event);
    }, onPointerUp = (event) => {
      if (!dragging())
        return;
      setDragging(!1);
      let value = inputAt(event);
      track.releasePointerCapture(event.pointerId), capturedPointer = null, props.onCommit?.(value);
    }, onPointerCancel = (event) => {
      dragging() && (setDragging(!1), track.releasePointerCapture(event.pointerId), capturedPointer = null, props.onCommit?.(props.currentValue));
    }, stopClick = (event) => event.stopPropagation(), stopContextMenu = (event) => {
      event.preventDefault(), event.stopPropagation();
    }, stopWheel = (event) => event.stopPropagation(), renderHorizontal = () => (() => {
      var _el$ = _tmpl$13(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling, _el$4 = _el$3.firstChild;
      _el$.addEventListener("wheel", stopWheel), _el$.$$pointerup = onPointerUp, _el$.$$pointermove = onPointerMove, _el$.$$pointerdown = onPointerDown, _el$.addEventListener("pointercancel", onPointerCancel), _el$.$$contextmenu = stopContextMenu, _el$.$$click = stopClick;
      var _ref$ = track;
      typeof _ref$ == "function" ? use(_ref$, _el$) : track = _el$;
      var _ref$2 = thumb;
      return typeof _ref$2 == "function" ? use(_ref$2, _el$3) : thumb = _el$3, createRenderEffect((_p$) => {
        var _v$ = props.position ?? "absolute", _v$2 = thickness(), _v$3 = draggable(), _v$4 = props.trackVisible !== !1, _v$5 = props.ariaLabel, _v$6 = !draggable(), _v$7 = props.maxValue, _v$8 = minValue(), _v$9 = props.currentValue, _v$0 = `${visualPosition()}%`, _v$1 = `translateX(-${visualPosition()}%)`, _v$10 = `clamp(var(--ui-control-size-md), ${thumbRatio() * 100}%, 100%)`, _v$11 = `scaleY(${pixelScale()})`;
        return _v$ !== _p$.e && setAttribute(_el$, "data-position", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$, "data-thickness", _p$.t = _v$2), _v$3 !== _p$.a && setAttribute(_el$, "data-draggable", _p$.a = _v$3), _v$4 !== _p$.o && setAttribute(_el$, "data-track-visible", _p$.o = _v$4), _v$5 !== _p$.i && setAttribute(_el$, "aria-label", _p$.i = _v$5), _v$6 !== _p$.n && setAttribute(_el$, "aria-disabled", _p$.n = _v$6), _v$7 !== _p$.s && setAttribute(_el$, "aria-valuemax", _p$.s = _v$7), _v$8 !== _p$.h && setAttribute(_el$, "aria-valuemin", _p$.h = _v$8), _v$9 !== _p$.r && setAttribute(_el$, "aria-valuenow", _p$.r = _v$9), _v$0 !== _p$.d && setStyleProperty(_el$3, "left", _p$.d = _v$0), _v$1 !== _p$.l && setStyleProperty(_el$3, "transform", _p$.l = _v$1), _v$10 !== _p$.u && setStyleProperty(_el$3, "width", _p$.u = _v$10), _v$11 !== _p$.c && setStyleProperty(_el$4, "transform", _p$.c = _v$11), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0,
        s: void 0,
        h: void 0,
        r: void 0,
        d: void 0,
        l: void 0,
        u: void 0,
        c: void 0
      }), _el$;
    })(), renderVertical = () => (() => {
      var _el$5 = _tmpl$27(), _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling, _el$8 = _el$7.firstChild;
      _el$5.addEventListener("wheel", stopWheel), _el$5.$$pointerup = onPointerUp, _el$5.$$pointermove = onPointerMove, _el$5.$$pointerdown = onPointerDown, _el$5.addEventListener("pointercancel", onPointerCancel), _el$5.$$contextmenu = stopContextMenu, _el$5.$$click = stopClick;
      var _ref$3 = track;
      typeof _ref$3 == "function" ? use(_ref$3, _el$5) : track = _el$5;
      var _ref$4 = thumb;
      return typeof _ref$4 == "function" ? use(_ref$4, _el$7) : thumb = _el$7, createRenderEffect((_p$) => {
        var _v$12 = props.position ?? "absolute", _v$13 = thickness(), _v$14 = expanded(), _v$15 = visible(), _v$16 = draggable(), _v$17 = props.trackVisible !== !1, _v$18 = props.ariaLabel, _v$19 = !draggable(), _v$20 = props.maxValue, _v$21 = minValue(), _v$22 = props.currentValue, _v$23 = `clamp(var(--ehpeek-position-bar-thumb-min), ${thumbRatio() * 100}%, 100%)`, _v$24 = `${visualPosition()}%`, _v$25 = `translateY(-${visualPosition()}%)`, _v$26 = `scaleX(${pixelScale()})`;
        return _v$12 !== _p$.e && setAttribute(_el$5, "data-position", _p$.e = _v$12), _v$13 !== _p$.t && setAttribute(_el$5, "data-thickness", _p$.t = _v$13), _v$14 !== _p$.a && setAttribute(_el$5, "data-expanded", _p$.a = _v$14), _v$15 !== _p$.o && setAttribute(_el$5, "data-visible", _p$.o = _v$15), _v$16 !== _p$.i && setAttribute(_el$5, "data-draggable", _p$.i = _v$16), _v$17 !== _p$.n && setAttribute(_el$5, "data-track-visible", _p$.n = _v$17), _v$18 !== _p$.s && setAttribute(_el$5, "aria-label", _p$.s = _v$18), _v$19 !== _p$.h && setAttribute(_el$5, "aria-disabled", _p$.h = _v$19), _v$20 !== _p$.r && setAttribute(_el$5, "aria-valuemax", _p$.r = _v$20), _v$21 !== _p$.d && setAttribute(_el$5, "aria-valuemin", _p$.d = _v$21), _v$22 !== _p$.l && setAttribute(_el$5, "aria-valuenow", _p$.l = _v$22), _v$23 !== _p$.u && setStyleProperty(_el$7, "height", _p$.u = _v$23), _v$24 !== _p$.c && setStyleProperty(_el$7, "top", _p$.c = _v$24), _v$25 !== _p$.w && setStyleProperty(_el$7, "transform", _p$.w = _v$25), _v$26 !== _p$.m && setStyleProperty(_el$8, "transform", _p$.m = _v$26), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0,
        s: void 0,
        h: void 0,
        r: void 0,
        d: void 0,
        l: void 0,
        u: void 0,
        c: void 0,
        w: void 0,
        m: void 0
      }), _el$5;
    })();
    return memo(() => horizontal ? renderHorizontal() : renderVertical());
  }
  delegateEvents(["click", "contextmenu", "pointerdown", "pointermove", "pointerup"]);

  // ../../../ehpeek/packages/reader/dist/chunk-SJF32CSQ.js
  function ReaderPositionBar(props) {
    let ctx = useReaderContext(), [visible, setVisible] = createSignal(!1), [expanded, setExpanded] = createSignal(!1), previous = null, distance = 0, gestureTimer, hideTimer, cancelTimers = () => {
      window.clearTimeout(gestureTimer), window.clearTimeout(hideTimer);
    };
    return createEffect(on(() => props.scrollOffset, (offset) => {
      if (previous === null) {
        previous = offset;
        return;
      }
      distance += Math.abs(offset - previous), previous = offset, distance >= 48 && setVisible(!0), distance >= props.viewportLength * 2 && setExpanded(!0), cancelTimers(), gestureTimer = window.setTimeout(() => {
        distance = 0;
      }, 160), hideTimer = window.setTimeout(() => {
        distance = 0, setExpanded(!1), setVisible(!1);
      }, 900);
    })), createEffect(() => {
      ctx.disabled() && (cancelTimers(), distance = 0, setExpanded(!1), setVisible(!1));
    }), onCleanup(cancelTimers), createComponent(PositionBar, {
      get disabled() {
        return ctx.disabled();
      },
      ariaLabel: "Reader position",
      axis: "vertical",
      get currentValue() {
        return ctx.position.page();
      },
      get expanded() {
        return expanded();
      },
      get maxValue() {
        return ctx.source.totalPages ?? 1;
      },
      get onCommit() {
        return ctx.position.commitSeek;
      },
      get onInput() {
        return ctx.position.seek;
      },
      onPointerDown: (event) => {
        event.stopPropagation(), ctx.position.beginSeek();
      },
      position: "fixed",
      get thickness() {
        return props.narrow ? "narrow" : "normal";
      },
      trackClickEnabled: !1,
      trackVisible: !1,
      get visible() {
        return visible();
      },
      visibleValueCount: 1
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-BOXBSVLI.js
  var _tmpl$14 = /* @__PURE__ */ template("<div class=ehpeek-reader-zoom><img class=ehpeek-reader-zoom-image>"), MIN_SCALE = 1, MAX_SCALE = 5, CLOSE_SCALE = 1.02;
  function ZoomOverlay(props) {
    let [transform, setTransform] = createSignal("translate3d(0px, 0px, 0) scale(1)"), element, scale = 1, requestedScale = 1, closeScale = CLOSE_SCALE, minScale = MIN_SCALE, maxScale = MAX_SCALE, offsetX = 0, offsetY = 0, pinchStartScale = 1, pinchStartOffsetX = 0, pinchStartOffsetY = 0, pinchStartCenterX = 0, pinchStartCenterY = 0, dragStartOffsetX = 0, dragStartOffsetY = 0, renderTransform = () => {
      setTransform(`translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`);
    }, startPinch = (pinch) => {
      pinchStartScale = scale, pinchStartOffsetX = offsetX, pinchStartOffsetY = offsetY, pinchStartCenterX = pinch.centerX, pinchStartCenterY = pinch.centerY;
    }, actions = {
      reset(reset2) {
        scale = Math.max(0.01, reset2.scale), requestedScale = scale, closeScale = scale * CLOSE_SCALE, minScale = Math.min(MIN_SCALE, scale), maxScale = Math.max(MAX_SCALE, scale * MAX_SCALE), offsetX = 0, offsetY = 0, startPinch(reset2), renderTransform();
      },
      startPinch,
      movePinch(pinch) {
        if (!props.image)
          return;
        requestedScale = pinchStartScale * pinch.scale, scale = clamp(requestedScale, minScale, maxScale);
        let rect = element.getBoundingClientRect(), viewportCenterX = rect.left + rect.width / 2, viewportCenterY = rect.top + rect.height / 2, ratio = scale / pinchStartScale;
        offsetX = pinch.centerX - viewportCenterX - (pinchStartCenterX - viewportCenterX - pinchStartOffsetX) * ratio, offsetY = pinch.centerY - viewportCenterY - (pinchStartCenterY - viewportCenterY - pinchStartOffsetY) * ratio, renderTransform();
      },
      moveWheel(wheel) {
        if (!props.image)
          return;
        let nextScale = clamp(scale * Math.exp(-clamp(wheel.delta, -100, 100) * 25e-4), minScale, maxScale);
        if (nextScale === scale)
          return;
        let rect = element.getBoundingClientRect(), viewportCenterX = rect.left + rect.width / 2, viewportCenterY = rect.top + rect.height / 2, ratio = nextScale / scale;
        offsetX = wheel.centerX - viewportCenterX - (wheel.centerX - viewportCenterX - offsetX) * ratio, offsetY = wheel.centerY - viewportCenterY - (wheel.centerY - viewportCenterY - offsetY) * ratio, scale = nextScale, requestedScale = nextScale, renderTransform();
      },
      endPinch() {
        if (requestedScale <= closeScale) {
          props.onClose();
          return;
        }
        renderTransform();
      },
      startDrag() {
        dragStartOffsetX = offsetX, dragStartOffsetY = offsetY;
      },
      moveDrag(move) {
        props.image && (offsetX = dragStartOffsetX + move.dx, offsetY = dragStartOffsetY + move.dy, renderTransform());
      }
    };
    return untrack(() => props.actionsRef(actions)), (() => {
      var _el$ = _tmpl$14(), _el$2 = _el$.firstChild, _ref$ = element;
      return typeof _ref$ == "function" ? use(_ref$, _el$) : element = _el$, createRenderEffect((_p$) => {
        var _v$ = !props.image, _v$2 = props.image ? "" : "none", _v$3 = props.image?.imageUrl, _v$4 = props.image ? `Page ${props.image.pageNum}` : "", _v$5 = props.image?.width ?? void 0, _v$6 = props.image?.height ?? void 0, _v$7 = transform();
        return _v$ !== _p$.e && (_el$.hidden = _p$.e = _v$), _v$2 !== _p$.t && setStyleProperty(_el$, "display", _p$.t = _v$2), _v$3 !== _p$.a && setAttribute(_el$2, "src", _p$.a = _v$3), _v$4 !== _p$.o && setAttribute(_el$2, "alt", _p$.o = _v$4), _v$5 !== _p$.i && setAttribute(_el$2, "width", _p$.i = _v$5), _v$6 !== _p$.n && setAttribute(_el$2, "height", _p$.n = _v$6), _v$7 !== _p$.s && setStyleProperty(_el$2, "transform", _p$.s = _v$7), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0,
        n: void 0,
        s: void 0
      }), _el$;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-ITPJN3TZ.js
  var PAGED_SWIPE_THRESHOLD = 24, PAGED_PREVIEW_SWIPE_THRESHOLD = 48, PAGED_PREVIEW_SWIPE_AXIS_LIMIT = 32, MOUSE_HOLD_ZOOM_MS = 400, ZOOM_DOUBLE_TAP_MS = 300, ZOOM_DOUBLE_TAP_DISTANCE = 36, ZOOM_DOUBLE_TAP_SCALE = 1.2, TAP_CANCEL_DISTANCE = 8, GHOST_CLICK_WINDOW_MS = 500;
  function suppressTrailingClick() {
    let swallow = (event) => {
      event.stopPropagation(), event.preventDefault(), window.removeEventListener("click", swallow, !0);
    };
    window.addEventListener("click", swallow, !0), window.setTimeout(() => window.removeEventListener("click", swallow, !0), GHOST_CLICK_WINDOW_MS);
  }
  function createReaderGestures(options) {
    let ctx = useReaderContext(), { viewport, zoom } = options, [zoomImage, setZoomImage] = options.zoomImage, controls = () => getReaderControls(ctx), pagedMode = () => controls().navigationMode === "paged", lastZoomTap = null, pinchStart = null, startPinch = () => {
      let percent = ctx.scrollScale.percent();
      return pinchStart = percent === null ? null : percent / 100, pinchStart !== null;
    }, movePinch = (scale) => {
      pinchStart !== null && ctx.scrollScale.resize(clamp(pinchStart * scale, 0.1, 5));
    }, endPinch = () => {
      pinchStart = null;
    }, imageAtPoint = (point) => {
      let pageNum = viewport.pageNumAtPoint(point), resource = pageNum === null ? null : ctx.loading.page(pageNum);
      return resource?.status === "ready" && resource.image && pageNum !== null ? {
        pageNum,
        imageUrl: resource.image.imageUrl,
        width: resource.element?.naturalWidth || resource.image.width || null,
        height: resource.element?.naturalHeight || resource.image.height || null
      } : null;
    }, prepareZoom = (point, multiplier = 1) => {
      let image = imageAtPoint(point);
      return image ? (viewport.stopMotion(), viewport.cancelDrag(), setZoomImage(image), zoom.reset({ centerX: point.clientX, centerY: point.clientY, scale: viewport.pageZoomScale(image.pageNum) * multiplier }), !0) : !1;
    }, isZoomDoubleTap = (info, event) => {
      let now = event.timeStamp || performance.now(), doubleTap = lastZoomTap !== null && now - lastZoomTap.time <= ZOOM_DOUBLE_TAP_MS && Math.hypot(
        info.clientX - lastZoomTap.clientX,
        info.clientY - lastZoomTap.clientY
      ) <= ZOOM_DOUBLE_TAP_DISTANCE;
      return lastZoomTap = doubleTap ? null : { clientX: info.clientX, clientY: info.clientY, time: now }, doubleTap;
    }, isPageReloadButtonTarget = (event) => event.target instanceof Element && event.target.closest(".ehpeek-reader-page-reload") !== null, shouldStartDrag = (event) => zoomImage() !== null || pagedMode() || event.pointerType === "mouse", isPreviewSwipe = (info) => !pagedMode() || !ctx.openPreview ? !1 : controls().direction === "ttb" ? Math.abs(info.dx) >= PAGED_PREVIEW_SWIPE_THRESHOLD && Math.abs(info.dy) <= PAGED_PREVIEW_SWIPE_AXIS_LIMIT : info.dy >= PAGED_PREVIEW_SWIPE_THRESHOLD && Math.abs(info.dx) <= PAGED_PREVIEW_SWIPE_AXIS_LIMIT, runSingleTap = (info, event) => {
      if (zoomImage() !== null)
        event.preventDefault();
      else if (viewport.isHitEndPage(info) && (ctx.tapEndToExit || ctx.chapter?.info().hasNext))
        suppressTrailingClick(), ctx.finish();
      else {
        let zone = viewport.viewportXRatio(info.clientX);
        zone >= 1 / 3 && zone <= 2 / 3 ? options.onToggleToolbar() : ctx.position.turnPage(zone < 1 / 3 ? controls().rightTapAction === "previous" ? 1 : -1 : controls().rightTapAction === "previous" ? -1 : 1);
      }
    }, pointer = {
      dragAxis: "any",
      onMouseDown: () => viewport.cancelSimulatedScroll(),
      onNonMouseDown: () => !pagedMode() && zoomImage() === null && viewport.hasRecentNativeScroll(),
      onTap: (info, event) => {
        if (viewport.cancelDrag(), zoomImage() !== null) {
          isZoomDoubleTap(info, event) && setZoomImage(null), event.preventDefault();
          return;
        }
        let zone = viewport.viewportXRatio(info.clientX);
        if (zone >= 1 / 3 && zone <= 2 / 3) {
          if (isZoomDoubleTap(info, event) && prepareZoom(info, ZOOM_DOUBLE_TAP_SCALE)) {
            options.onHideToolbar(), event.preventDefault();
            return;
          }
        } else
          lastZoomTap = null;
        runSingleTap(info, event);
      },
      holdDelay: MOUSE_HOLD_ZOOM_MS,
      onHold: (info, event) => (event instanceof PointerEvent ? event.pointerType === "mouse" : event instanceof MouseEvent) ? (lastZoomTap = null, zoomImage() !== null ? (setZoomImage(null), "consume") : prepareZoom(info) ? (zoom.movePinch({ centerX: info.clientX, centerY: info.clientY, scale: 2 }), zoom.endPinch(), "drag") : !1) : !1,
      onStart: () => {
        if (zoomImage() !== null) {
          zoom.startDrag();
          return;
        }
        viewport.stopMotion(), viewport.beginDrag();
      },
      onMove: (info) => {
        if (zoomImage() !== null) {
          zoom.moveDrag(info);
          return;
        }
        viewport.moveDrag({ dx: info.dx, dy: info.dy });
      },
      onEnd: (info) => {
        if (zoomImage() === null) {
          if (viewport.cancelDrag(), isPreviewSwipe(info)) {
            viewport.moveToPage(ctx.position.page()).then((completed) => {
              completed && ctx.openPreview?.();
            });
            return;
          }
          if (!pagedMode()) {
            controls().direction === "ttb" ? (viewport.moveToTop(viewport.scrollTop()), viewport.startVerticalFlingFromDragVelocity(info.velocityY, () => options.followScroll())) : (viewport.moveToLeft(viewport.scrollLeft()), viewport.startHorizontalFlingFromDragVelocity(info.velocityX, () => options.followScroll())), options.followScroll();
            return;
          }
          if (controls().direction === "ttb") {
            info.dy >= PAGED_SWIPE_THRESHOLD ? ctx.position.turnPage(-1) : info.dy <= -PAGED_SWIPE_THRESHOLD ? ctx.position.turnPage(1) : viewport.moveToPage(ctx.position.page(), "animated");
            return;
          }
          info.dx >= PAGED_SWIPE_THRESHOLD ? ctx.position.turnPage(controls().direction === "rtl" ? 1 : -1) : info.dx <= -PAGED_SWIPE_THRESHOLD ? ctx.position.turnPage(controls().direction === "rtl" ? -1 : 1) : viewport.moveToPage(ctx.position.page(), "animated");
        }
      },
      onPinchStart: (info) => {
        if (lastZoomTap = null, viewport.stopMotion(), viewport.cancelDrag(), !pagedMode() && zoomImage() === null)
          return startPinch();
        if (zoomImage() !== null)
          return zoom.startPinch({ centerX: info.clientX, centerY: info.clientY }), !0;
        let image = imageAtPoint(info);
        if (!image)
          return !1;
        let zoomScale = viewport.pageZoomScale(image.pageNum);
        return setZoomImage(image), zoom.reset({ centerX: info.clientX, centerY: info.clientY, scale: zoomScale }), !0;
      },
      onPinchMove: (info) => {
        if (pinchStart !== null) {
          movePinch(info.scale);
          return;
        }
        zoom.movePinch({
          centerX: info.clientX,
          centerY: info.clientY,
          scale: info.scale
        });
      },
      onPinchEnd: () => {
        if (pinchStart !== null) {
          endPinch();
          return;
        }
        zoom.endPinch();
      },
      shouldCaptureDrag: (event) => isPageReloadButtonTarget(event) || !(event instanceof PointerEvent) || event.pointerType === "mouse" && event.button !== 0 ? !1 : shouldStartDrag(event),
      shouldObserveTap: (event) => event instanceof PointerEvent && !isPageReloadButtonTarget(event) && event.pointerType !== "mouse" && !shouldStartDrag(event),
      dragStartThreshold: TAP_CANCEL_DISTANCE,
      tapMoveThreshold: TAP_CANCEL_DISTANCE
    }, wheel = (event) => {
      if (ctx.disabled()) return;
      let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY, pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      zoomImage() ? (event.preventDefault(), zoom.moveWheel({ centerX: event.clientX, centerY: event.clientY, delta: pixels })) : event.ctrlKey || event.metaKey ? (event.preventDefault(), pagedMode() ? prepareZoom(event) && zoom.moveWheel({ centerX: event.clientX, centerY: event.clientY, delta: pixels }) : startPinch() && (movePinch(Math.exp(-clamp(pixels, -100, 100) * 25e-4)), endPinch())) : pagedMode() ? (event.preventDefault(), !viewport.isDragging() && Math.abs(delta) >= 8 && ctx.position.turnPage(delta > 0 ? 1 : -1)) : controls().direction !== "ttb" && (event.preventDefault(), viewport.moveToLeft(viewport.scrollLeft() + pixels * (controls().direction === "rtl" ? -1 : 1) * 0.5));
    }, keydown = (event) => {
      if (!(ctx.disabled() || event.isComposing || event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true'], [contenteditable='']"))) {
        if (event.key === "Escape")
          event.preventDefault(), ctx.close();
        else if (event.key === "ArrowLeft" || event.key === "ArrowRight" || controls().direction === "ttb" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
          if (event.preventDefault(), zoomImage()) return;
          ctx.position.turnPage(event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" ? controls().rightTapAction === "previous" ? 1 : -1 : controls().rightTapAction === "previous" ? -1 : 1);
        }
      }
    };
    return document.addEventListener("keydown", keydown, !0), onCleanup(() => document.removeEventListener("keydown", keydown, !0)), createEffect(() => {
      ctx.disabled() && untrack(() => {
        endPinch(), lastZoomTap = null, viewport.stopMotion(), viewport.cancelDrag();
      });
    }), { pointer, wheel };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-FZ45KHUN.js
  var _tmpl$15 = /* @__PURE__ */ template("<div class=ehpeek-reader-canvas><div class=ehpeek-reader-scroller tabindex=-1><main class=ehpeek-reader-page-strip><div class=ehpeek-reader-horizontal-spacer aria-hidden=true></div><div class=ehpeek-reader-vertical-spacer aria-hidden=true>"), _tmpl$28 = /* @__PURE__ */ template("<section class=ehpeek-page><div class=ehpeek-reader-page-frame>"), PAGE_SLOT_SPACING = 8, FALLBACK_ASPECT_RATIO = 1.42, HORIZONTAL_FLING_VELOCITY_MULTIPLIER = 1.4, HORIZONTAL_FLING_MAX_VELOCITY = 1.8, VERTICAL_FLING_VELOCITY_MULTIPLIER = 1.35, VERTICAL_FLING_MAX_VELOCITY = 2.4, VERTICAL_FLING_DECAY = 1e-3, VERTICAL_FLING_MAX_FRAME_DELTA_MS = 96, NATIVE_SCROLL_TAP_GUARD_MS = 120;
  function ReaderViewport(props) {
    let ctx = useReaderContext(), initialControls = untrack(() => getReaderControls(ctx)), navigationMode = initialControls.navigationMode, direction = initialControls.direction, configuredPageLayout = initialControls.pageLayout, firstPageSeparate = initialControls.firstPageSeparate, pagedMode = navigationMode === "paged", scrolling = !pagedMode, horizontalAxis = direction !== "ttb", verticalScrolling = scrolling && !horizontalAxis, horizontalScrolling = scrolling && horizontalAxis, scrollAxis = verticalScrolling ? "vertical" : horizontalScrolling ? "horizontal" : null, pageLayout = () => configuredPageLayout === "double" && firstPageSeparate && ctx.position.page() === 1 ? "single" : configuredPageLayout, initPageNum = untrack(() => props.initPage), [slots, setSlots] = createSignal([]), [revision, setRevision] = createSignal(0), [size, setSize] = createSignal(null), [firstVisiblePage, setFirstVisiblePage] = createSignal(null), [scrollOffset, setScrollOffset] = createSignal(0), [zoomImage, setZoomImage] = createSignal(null), scroller, scrollerApi, gestures, disposed = !1, resizeFrame, scrollFrame, programmaticFrame, programmatic = !1, lastNativeScrollAt = Number.NEGATIVE_INFINITY, syncingRevision = 0, pages = {
      items: []
    }, slotFor = (pageNum) => pages.items.find((slot) => slot.pageNum === pageNum), refresh = () => setRevision((value) => value + 1), viewportWidth = () => size()?.width ?? 1, viewportHeight = () => size()?.height ?? 1, scrollTop = () => scrollerApi.scrollTop(), aspectRatio = (pageNum) => {
      let resource = ctx.loading.page(pageNum), width = resource?.element?.naturalWidth || resource?.image?.width, height = resource?.element?.naturalHeight || resource?.image?.height;
      return width && height ? height / width : normalizedAspectRatio(resource?.page?.aspectRatio, FALLBACK_ASPECT_RATIO);
    }, horizontalAnchorOffset = (pageSlots, anchor, leadingSpacerWidth) => {
      let orderedSlots = direction === "rtl" ? pageSlots.slice().reverse() : pageSlots, offset = leadingSpacerWidth;
      for (let slot of orderedSlots) {
        let extent = slot.frameWidth + PAGE_SLOT_SPACING;
        if (slot.pageNum === anchor.pageNum)
          return offset + extent * anchor.xRatio;
        offset += extent;
      }
      return null;
    }, verticalAnchorOffset = (pageSlots, anchor, topSpacerHeight) => {
      let offset = topSpacerHeight;
      for (let slot of pageSlots) {
        let extent = slot.frameHeight + PAGE_SLOT_SPACING;
        if (slot.pageNum === anchor.pageNum)
          return offset + extent * anchor.yRatio;
        offset += extent;
      }
      return null;
    }, frameSize = (slot, pageAspectRatio = aspectRatio(slot.pageNum)) => {
      let reference = scrolling ? ctx.scrollScale.referenceImageSize() : null;
      return pageFrameSize({
        aspectRatio: pageAspectRatio,
        contentPage: slot.kind === "page",
        viewportWidth: viewportWidth(),
        viewportHeight: viewportHeight(),
        navigationMode,
        pageLayout: pageLayout(),
        sizeScale: scrolling ? ctx.scrollScale.value() : null,
        reference,
        referenceAspectRatio: reference ? reference.height / reference.width : scrolling ? ctx.loading.page(props.initPage)?.page?.aspectRatio ?? FALLBACK_ASPECT_RATIO : FALLBACK_ASPECT_RATIO,
        horizontal: horizontalScrolling
      });
    }, applySlotSize = (slot, pageAspectRatio) => {
      let frame = frameSize(slot, pageAspectRatio);
      slot.frameWidth = frame.width, slot.frameHeight = frame.height;
    }, verticalDefaultExtent = () => frameSize({
      pageNum: 0,
      index: 0,
      kind: "page",
      frameWidth: 1,
      frameHeight: 1,
      elements: null
    }, FALLBACK_ASPECT_RATIO).height + PAGE_SLOT_SPACING, verticalSpacerExtent = 1, verticalTopSpacerHeight = (pageSlots = pages.items, extent = verticalSpacerExtent) => Math.max(0, (pageSlots[0]?.pageNum ?? 1) - 1) * extent, renderedVerticalTopSpacerHeight = () => (revision(), verticalTopSpacerHeight()), horizontalDefaultExtent = () => frameSize({
      pageNum: 0,
      index: 0,
      kind: "page",
      frameWidth: 1,
      frameHeight: 1,
      elements: null
    }, FALLBACK_ASPECT_RATIO).width + PAGE_SLOT_SPACING, horizontalSpacerExtent = 1, horizontalLeadingSpacerWidth = (pageSlots = pages.items, extent = horizontalSpacerExtent) => pageSlots.length === 0 ? 0 : direction === "rtl" ? ctx.source.totalPages ? Math.max(0, ctx.source.totalPages + 1 - pageSlots[pageSlots.length - 1].pageNum) * extent : 0 : Math.max(0, pageSlots[0].pageNum - 1) * extent, renderedHorizontalLeadingSpacerWidth = () => (revision(), horizontalLeadingSpacerWidth()), pageOffset = (pageNum) => {
      let elements = slotFor(pageNum)?.elements;
      return elements ? scrollerApi.slotOffset(elements, navigationMode, direction, pageLayout()) : null;
    }, verticalScrollBoundsForElements = (firstElements, lastElements) => {
      let bounds = {};
      if (firstElements && (bounds.min = scrollerApi.slotTop(firstElements)), lastElements) {
        let lastElementsRect = lastElements.node.getBoundingClientRect(), lastElementsTop = scrollerApi.slotTop(lastElements);
        bounds.max = lastElementsTop + lastElementsRect.height - viewportHeight();
      }
      return bounds.min === void 0 && bounds.max === void 0 ? null : (bounds.min !== void 0 && bounds.max !== void 0 && (bounds.max = Math.max(bounds.min, bounds.max)), bounds);
    }, verticalScrollBounds = () => verticalScrolling ? verticalScrollBoundsForElements(slotFor(1)?.elements, ctx.source.totalPages ? slotFor(ctx.source.totalPages + 1)?.elements : null) : null, moveToTop = (nextScrollTop) => {
      scrollerApi.moveToTop(nextScrollTop, verticalScrollBounds());
    }, horizontalScrollBounds = () => {
      if (!horizontalScrolling)
        return null;
      let firstElements = slotFor(1)?.elements, endElements = ctx.source.totalPages ? slotFor(ctx.source.totalPages + 1)?.elements : null, bounds = {};
      return direction === "rtl" ? (firstElements && (bounds.max = scrollerApi.slotLeft(firstElements) + firstElements.node.getBoundingClientRect().width - viewportWidth()), endElements && (bounds.min = scrollerApi.slotLeft(endElements))) : (firstElements && (bounds.min = scrollerApi.slotLeft(firstElements)), endElements && (bounds.max = scrollerApi.slotLeft(endElements) + endElements.node.getBoundingClientRect().width - viewportWidth())), bounds.min !== void 0 && bounds.max !== void 0 && (bounds.max = Math.max(bounds.min, bounds.max)), bounds.min === void 0 && bounds.max === void 0 ? null : bounds;
    }, moveToLeft = (nextScrollLeft) => {
      let bounds = horizontalScrollBounds();
      scrollerApi.moveToLeft(bounds ? clamp(nextScrollLeft, bounds.min ?? Number.NEGATIVE_INFINITY, bounds.max ?? Number.POSITIVE_INFINITY) : nextScrollLeft);
    }, pageNumAtPoint = (point) => {
      let element = document.elementFromPoint(point.clientX, point.clientY), pageNode = element instanceof Element ? element.closest(".ehpeek-page") : null;
      if (!pageNode || !scroller.contains(pageNode))
        return null;
      let pageNum = Number(pageNode.dataset.ehpeekPageNum || "");
      return Number.isFinite(pageNum) ? pageNum : null;
    }, horizontalAnimator = new ScrollAnimator("x"), verticalAnimator = new ScrollAnimator("y"), flingAnimator = new ScrollFlingAnimator(), dragStartPosition = null, settleMove = null, moveRevision = 0, initialSeekActive = !0, suppressScrollObservation = () => {
      programmatic = !0, window.cancelAnimationFrame(programmaticFrame ?? 0), programmaticFrame = window.requestAnimationFrame(() => {
        programmaticFrame = window.requestAnimationFrame(() => {
          programmatic = !1;
        });
      });
    }, stopMotion = () => {
      moveRevision++, dragStartPosition = null, flingAnimator.cancel(), horizontalAnimator.cancel(), verticalAnimator.cancel(), settleMove?.(!1), settleMove = null;
    }, moveToPage = (pageNum, motion = "instant") => {
      pageNum !== initPageNum && (initialSeekActive = !1), stopMotion(), suppressScrollObservation();
      let token = moveRevision;
      return new Promise((resolve) => {
        settleMove = resolve, queueMicrotask(() => untrack(() => {
          if (disposed || token !== moveRevision) return;
          let delta = pageOffset(pageNum), complete = () => {
            token === moveRevision && (settleMove = null, suppressScrollObservation(), setFirstVisiblePage(measureFirstVisiblePage()), resolve(!0));
          };
          if (delta === null) {
            settleMove = null, resolve(!1);
            return;
          }
          programmatic = !0, window.cancelAnimationFrame(programmaticFrame ?? 0), horizontalAxis ? horizontalAnimator.scrollTo(scroller, scrollerApi.scrollLeft() + delta, motion, complete) : pagedMode ? verticalAnimator.scrollTo(scroller, scrollTop() + delta, motion, complete) : (moveToTop(scrollTop() + delta), complete());
        }));
      });
    }, gestureDragging = createPointerGestureElement(() => ctx.disabled() || ctx.scrollScale.adjusting() ? null : scroller ?? null, () => gestures.pointer), centerPageNum = () => {
      for (let slot of pages.items)
        if (slot.elements && slot.kind !== "blank" && scrollerApi.slotContainsViewportTarget(slot.elements, direction))
          return slot.pageNum;
      return null;
    }, measureFirstVisiblePage = () => {
      let first = null;
      for (let slot of pages.items) {
        if (!slot.elements || slot.kind !== "page")
          continue;
        let distance = scrollerApi.slotViewportStartDistance(slot.elements, direction);
        distance !== null && (!first || distance < first.distance) && (first = {
          distance,
          pageNum: slot.pageNum
        });
      }
      return first?.pageNum ?? null;
    }, actions = {
      // Movement and its cancellation share the same motion owner.
      isDragging: gestureDragging,
      beginDrag() {
        initialSeekActive = !1, stopMotion(), programmatic = !1, dragStartPosition = {
          left: scrollerApi.scrollLeft(),
          top: scrollTop()
        };
      },
      cancelDrag: () => {
        dragStartPosition = null;
      },
      moveDrag(delta) {
        return dragStartPosition === null ? !1 : (pagedMode ? horizontalAxis ? scrollerApi.moveToLeft(dragStartPosition.left - delta.dx) : moveToTop(dragStartPosition.top - delta.dy) : (moveToLeft(dragStartPosition.left - delta.dx), moveToTop(dragStartPosition.top - delta.dy)), !0);
      },
      moveToLeft,
      moveToTop,
      moveToPage,
      stopMotion,
      cancelSimulatedScroll: () => flingAnimator.cancel(),
      hasRecentNativeScroll: () => performance.now() - lastNativeScrollAt <= NATIVE_SCROLL_TAP_GUARD_MS,
      startVerticalFlingFromDragVelocity(dragVelocityY, onStop) {
        flingAnimator.start({
          axis: "y",
          scroller,
          initialVelocity: -dragVelocityY * VERTICAL_FLING_VELOCITY_MULTIPLIER,
          maxVelocity: VERTICAL_FLING_MAX_VELOCITY,
          decay: VERTICAL_FLING_DECAY,
          maxFrameDelta: VERTICAL_FLING_MAX_FRAME_DELTA_MS,
          setScrollPosition: moveToTop,
          canRun: () => !disposed && verticalScrolling,
          onStop
        });
      },
      startHorizontalFlingFromDragVelocity(dragVelocityX, onStop) {
        flingAnimator.start({
          axis: "x",
          scroller,
          initialVelocity: -dragVelocityX * HORIZONTAL_FLING_VELOCITY_MULTIPLIER,
          maxVelocity: HORIZONTAL_FLING_MAX_VELOCITY,
          setScrollPosition: moveToLeft,
          canRun: () => !disposed && horizontalScrolling,
          onStop
        });
      },
      // Read-only measurements translate rendered slots into reader coordinates.
      scrollLeft: () => scrollerApi.scrollLeft(),
      scrollTop,
      viewportXRatio: (clientX) => scrollerApi.viewportXRatio(clientX),
      isHitEndPage(point) {
        let pageNum = pageNumAtPoint(point);
        return pageNum !== null && slotFor(pageNum)?.kind === "end";
      },
      pageZoomScale(pageNum) {
        let frameRect = slotFor(pageNum)?.elements?.frame.getBoundingClientRect(), resource = ctx.loading.page(pageNum), imageWidth = resource?.element?.naturalWidth || resource?.image?.width, imageHeight = resource?.element?.naturalHeight || resource?.image?.height;
        if (!frameRect || !imageWidth || !imageHeight)
          return 1;
        let readerScale = Math.min(frameRect.width / imageWidth, frameRect.height / imageHeight), overlayScale = Math.min(1, viewportWidth() / imageWidth, viewportHeight() / imageHeight);
        return readerScale > 0 && overlayScale > 0 ? readerScale / overlayScale : 1;
      },
      pageNumAtPoint
    }, followScroll = () => {
      if (setFirstVisiblePage(measureFirstVisiblePage()), ctx.disabled() || ctx.scrollScale.adjusting() || zoomImage() || pagedMode || programmatic) return;
      let page = centerPageNum();
      page !== null && page !== ctx.position.page() && props.onScrollPageChange(page);
    }, onScroll = () => {
      !pagedMode && !ctx.scrollScale.adjusting() && !zoomImage() && (horizontalAxis ? moveToLeft(scrollerApi.scrollLeft()) : moveToTop(scrollTop())), setScrollOffset(horizontalAxis ? scrollerApi.scrollLeft() : scrollTop()), !programmatic && (!gestureDragging() && !flingAnimator.running() && (lastNativeScrollAt = performance.now()), initialSeekActive = !1, pagedMode || props.onScrollActivity(horizontalAxis ? "horizontal" : "vertical"), !(gestureDragging() || scrollFrame !== void 0) && (scrollFrame = window.requestAnimationFrame(() => untrack(() => {
        scrollFrame = void 0, followScroll();
      }))));
    }, previousPageLayout = "", previousViewportSize = null;
    createEffect(() => {
      let windowNumbers = ctx.loading.windowPages(), layout = pageLayout(), viewportSize = size(), retainWindow = scrollAxis !== null && props.retainScrollWindow === scrollAxis, oldTopSpacerHeight = verticalScrolling ? verticalTopSpacerHeight() : 0, oldLeadingSpacerWidth = horizontalScrolling ? horizontalLeadingSpacerWidth() : 0, nextVerticalSpacerExtent = verticalScrolling && (!retainWindow || verticalSpacerExtent === 1) ? verticalDefaultExtent() : verticalSpacerExtent, nextHorizontalSpacerExtent = horizontalScrolling && (!retainWindow || horizontalSpacerExtent === 1) ? horizontalDefaultExtent() : horizontalSpacerExtent, scrollWindowNumbers = scrolling ? windowNumbers.filter((pageNum) => pageNum >= 1 && (!ctx.source.totalPages || pageNum <= ctx.source.totalPages + 1)) : windowNumbers, numbers = retainWindow ? [.../* @__PURE__ */ new Set([...pages.items.map((slot) => slot.pageNum), ...scrollWindowNumbers])].sort((left, right) => left - right) : scrollWindowNumbers, anchorMoveRevision = moveRevision, windowChanged = pages.items.length !== numbers.length || pages.items.some((slot, index) => slot.pageNum !== numbers[index]), nativeScrollWindowChange = scrollAxis !== null && windowChanged && previousViewportSize?.width === viewportSize?.width && previousViewportSize?.height === viewportSize?.height, anchor = settleMove ? null : scrollerApi.centerAnchor(), oldOffset = anchor && nativeScrollWindowChange && horizontalAxis ? horizontalAnchorOffset(pages.items, anchor, oldLeadingSpacerWidth) : null, oldLeft = scrollerApi.scrollLeft(), oldVerticalOffset = anchor && nativeScrollWindowChange && verticalScrolling ? verticalAnchorOffset(pages.items, anchor, oldTopSpacerHeight) : null, oldTop = scrollTop(), previous = new Map(pages.items.map((slot) => [slot.pageNum, slot])), previousSizes = pages.items.map((slot) => ({
        page: slot.pageNum,
        width: slot.frameWidth,
        height: slot.frameHeight
      })), previousFirstPage = previousSizes[0]?.page, previousLastPage = previousSizes[previousSizes.length - 1]?.page;
      pages.items = numbers.map((pageNum, index) => {
        let previousSlot = previous.get(pageNum), slot = previousSlot ?? {
          pageNum,
          index,
          kind: pageNum < 1 || ctx.source.totalPages && pageNum > ctx.source.totalPages + 1 ? "blank" : ctx.source.totalPages && pageNum === ctx.source.totalPages + 1 ? "end" : "page",
          frameWidth: 1,
          frameHeight: 1,
          elements: null
        };
        if (slot.index = index, !previousSlot && retainWindow && horizontalScrolling && (direction === "rtl" ? pageNum > (previousLastPage ?? pageNum) : pageNum < (previousFirstPage ?? pageNum))) {
          let fallbackFrame = frameSize(slot, FALLBACK_ASPECT_RATIO);
          slot.frameWidth = Math.max(1, nextHorizontalSpacerExtent - PAGE_SLOT_SPACING), slot.frameHeight = fallbackFrame.height;
        }
        if (!previousSlot && retainWindow && verticalScrolling && pageNum < (previousFirstPage ?? pageNum)) {
          let fallbackFrame = frameSize(slot, FALLBACK_ASPECT_RATIO);
          slot.frameWidth = fallbackFrame.width, slot.frameHeight = Math.max(1, nextVerticalSpacerExtent - PAGE_SLOT_SPACING);
        }
        return slot;
      });
      for (let slot of pages.items)
        retainWindow ? slot.frameWidth === 1 && slot.frameHeight === 1 && applySlotSize(slot) : applySlotSize(slot);
      let nextTopSpacerHeight = verticalScrolling ? verticalTopSpacerHeight(pages.items, nextVerticalSpacerExtent) : 0, nextLeadingSpacerWidth = horizontalScrolling ? horizontalLeadingSpacerWidth(pages.items, nextHorizontalSpacerExtent) : 0;
      if (!(previousPageLayout !== layout || previousViewportSize?.width !== viewportSize?.width || previousViewportSize?.height !== viewportSize?.height || oldTopSpacerHeight !== nextTopSpacerHeight || oldLeadingSpacerWidth !== nextLeadingSpacerWidth || previousSizes.length !== pages.items.length || pages.items.some((slot, index) => {
        let old = previousSizes[index];
        return !old || old.page !== slot.pageNum || old.width !== slot.frameWidth || old.height !== slot.frameHeight;
      }))) return;
      previousPageLayout = layout, previousViewportSize = viewportSize, verticalSpacerExtent = nextVerticalSpacerExtent, horizontalSpacerExtent = nextHorizontalSpacerExtent, setSlots(pages.items.slice()), refresh();
      let nextOffset = anchor && nativeScrollWindowChange && horizontalAxis ? horizontalAnchorOffset(pages.items, anchor, nextLeadingSpacerWidth) : null, nextVerticalOffset = anchor && nativeScrollWindowChange && verticalScrolling ? verticalAnchorOffset(pages.items, anchor, nextTopSpacerHeight) : null, token = ++syncingRevision, horizontallyReanchored = oldOffset !== null && nextOffset !== null;
      if (horizontallyReanchored) {
        let nextLeft = oldLeft + nextOffset - oldOffset;
        Math.abs(nextLeft - oldLeft) >= 0.5 && (suppressScrollObservation(), moveToLeft(nextLeft));
      }
      let verticallyReanchored = oldVerticalOffset !== null && nextVerticalOffset !== null;
      if (verticallyReanchored) {
        let nextTop = oldTop + nextVerticalOffset - oldVerticalOffset;
        Math.abs(nextTop - oldTop) >= 0.5 && (suppressScrollObservation(), moveToTop(nextTop));
      }
      queueMicrotask(() => {
        disposed || token !== syncingRevision || (initialSeekActive && !settleMove ? moveToPage(initPageNum) : anchor && !horizontallyReanchored && !verticallyReanchored && !settleMove && anchorMoveRevision === moveRevision && (suppressScrollObservation(), scrollerApi.restoreCenterAnchor(anchor)), setFirstVisiblePage(measureFirstVisiblePage()));
      });
    }), createEffect(() => {
      zoomImage() && (initialSeekActive = !1);
    });
    let stripStyle = () => (revision(), pagedMode ? {} : horizontalAxis ? {
      height: `${Math.max(viewportHeight(), ...pages.items.map((slot) => slot.frameHeight))}px`,
      width: "max-content"
    } : {
      width: `${Math.max(viewportWidth(), ...pages.items.map((slot) => slot.frameWidth))}px`
    });
    return onMount(() => {
      let measure = () => {
        setSize({
          width: Math.max(1, scroller.clientWidth || window.innerWidth),
          height: Math.max(1, scroller.clientHeight || window.innerHeight)
        });
      };
      measure();
      let observer = new ResizeObserver(() => {
        resizeFrame === void 0 && (resizeFrame = window.requestAnimationFrame(() => {
          resizeFrame = void 0, measure();
        }));
      });
      observer.observe(scroller), onCleanup(() => observer.disconnect()), ctx.refs.bindViewport({
        size,
        firstVisiblePage,
        moveToPage,
        stopMotion,
        closeZoom() {
          return zoomImage() ? (setZoomImage(null), !0) : !1;
        }
      }), scroller.focus({
        preventScroll: !0
      }), moveToPage(props.initPage);
    }), onCleanup(() => {
      disposed = !0, stopMotion(), window.cancelAnimationFrame(resizeFrame ?? 0), window.cancelAnimationFrame(scrollFrame ?? 0), window.cancelAnimationFrame(programmaticFrame ?? 0), ctx.refs.bindViewport(null);
    }), [createComponent(ZoomOverlay, {
      get image() {
        return zoomImage();
      },
      onClose: () => setZoomImage(null),
      actionsRef: (zoom) => {
        gestures = createReaderGestures({
          viewport: actions,
          zoom,
          zoomImage: [zoomImage, setZoomImage],
          onToggleToolbar: () => props.onToggleToolbar(),
          onHideToolbar: () => props.onHideToolbar(),
          followScroll
        });
      }
    }), (() => {
      var _el$ = _tmpl$15(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling;
      return _el$2.addEventListener("wheel", (event) => gestures.wheel(event)), _el$2.addEventListener("scroll", onScroll), use((element) => {
        scroller = element, scrollerApi = createPagesScroller(element);
      }, _el$2), setAttribute(_el$2, "data-navigation-mode", navigationMode), setAttribute(_el$2, "data-read-direction", direction), insert(_el$3, createComponent(For, {
        get each() {
          return slots();
        },
        children: (slot) => createComponent(PageFrame, {
          slot,
          get revision() {
            return revision();
          },
          get visualIndex() {
            return direction === "rtl" ? slots().length - 1 - slot.index : slot.index;
          },
          get side() {
            return memo(() => !pagedMode || pageLayout() !== "double")() ? null : Math.abs(slot.pageNum - ctx.position.page()) % 2 === 0 == (direction === "rtl") ? "right" : "left";
          }
        })
      }), null), createRenderEffect((_p$) => {
        var _v$ = pageLayout(), _v$2 = zoomImage() !== null, _v$3 = stripStyle(), _v$4 = `${renderedHorizontalLeadingSpacerWidth()}px`, _v$5 = `${renderedVerticalTopSpacerHeight()}px`;
        return _v$ !== _p$.e && setAttribute(_el$2, "data-page-layout", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$2, "data-zoom-active", _p$.t = _v$2), _p$.a = style(_el$3, _v$3, _p$.a), _v$4 !== _p$.o && setStyleProperty(_el$4, "--reader-horizontal-spacer-width", _p$.o = _v$4), _v$5 !== _p$.i && setStyleProperty(_el$5, "--reader-vertical-spacer-height", _p$.i = _v$5), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), _el$;
    })(), createComponent(Show, {
      get when() {
        return verticalScrolling && (ctx.source.totalPages ?? 0) > 1;
      },
      get children() {
        return createComponent(ReaderPositionBar, {
          get scrollOffset() {
            return scrollOffset();
          },
          get viewportLength() {
            return viewportHeight();
          },
          get narrow() {
            return viewportWidth() < window.innerWidth;
          }
        });
      }
    })];
  }
  function PageFrame(props) {
    let node, style2 = () => {
      props.revision;
      let short = Math.min(props.slot.frameWidth, props.slot.frameHeight);
      return {
        "--reader-page-height": `${props.slot.frameHeight + PAGE_SLOT_SPACING}px`,
        "--reader-page-width": `${props.slot.frameWidth + PAGE_SLOT_SPACING}px`,
        "--reader-frame-width": `${props.slot.frameWidth}px`,
        "--reader-frame-height": `${props.slot.frameHeight}px`,
        "--reader-end-font-size": `${Math.max(10, short * 0.11)}px`,
        "--reader-end-padding": `${Math.min(24, Math.max(4, short * 0.06))}px`,
        order: String(props.visualIndex)
      };
    };
    return onCleanup(() => {
      props.slot.elements = null;
    }), (() => {
      var _el$6 = _tmpl$28(), _el$7 = _el$6.firstChild, _ref$ = node;
      return typeof _ref$ == "function" ? use(_ref$, _el$6) : node = _el$6, use((frame) => {
        props.slot.elements = {
          node,
          frame
        };
      }, _el$7), insert(_el$7, createComponent(ReaderPageView, {
        get pageNum() {
          return props.slot.pageNum;
        }
      })), createRenderEffect((_p$) => {
        var _v$6 = props.side, _v$7 = String(props.slot.pageNum), _v$8 = style2();
        return _v$6 !== _p$.e && setAttribute(_el$6, "data-pair-side", _p$.e = _v$6), _v$7 !== _p$.t && setAttribute(_el$6, "data-ehpeek-page-num", _p$.t = _v$7), _p$.a = style(_el$6, _v$8, _p$.a), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), _el$6;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-PSCYUFSS.js
  var _tmpl$16 = /* @__PURE__ */ template("<header class=ehpeek-reader-header>"), _tmpl$29 = /* @__PURE__ */ template("<div id=ehpeek-reader class=ehpeek-reader>"), SCROLL_WINDOW_SETTLE_MS = 250;
  function Reader(props) {
    let source = untrack(() => props.source), settings = untrack(() => props.settings), [orientation, setOrientation] = createSignal(currentReaderOrientation()), [firstPageSeparate, setFirstPageSeparate] = createSignal(!1), initial = untrack(() => {
      let controls2 = settings[`${orientation()}Controls`];
      return normalizeReadingPage(props.initPage ?? source.initialPageNum, source.totalPages, controls2.navigationMode.value(), controls2.pageLayout.value(), !1);
    }), [page, setPage] = createSignal(initial), [scrollWindowMode, setScrollWindowMode] = createSignal(null), windowSettleTimer, [seeking, setSeeking] = createSignal(!1), [closing, setClosing] = createSignal(!1), [toolbarOpen, setToolbarOpen] = createSignal(!1), [viewport, setViewport] = createSignal(null), refs = {
      viewport,
      bindViewport: setViewport
    }, [notifyIntent, setNotifyIntent] = createSignal(!0), publisher = createReadProgressPublisher(), element, disposed = !1, turnTarget = null, turnRevision = 0, seekTimer, lastReported = null, disabled = () => (props.disabled ?? !1) || closing(), controls = () => getReaderControls(ctx), normalize = (pageNum) => normalizeReadingPage(pageNum, source.totalPages, controls().navigationMode, controls().pageLayout, firstPageSeparate()), cancelTurn = () => {
      turnRevision++, turnTarget = null, refs.viewport()?.stopMotion();
    }, cancelSeek = () => {
      window.clearTimeout(seekTimer), seekTimer = void 0, setSeeking(!1);
    };
    function gotoPage(pageNum, publish = !0) {
      if (disposed || closing() || !Number.isFinite(pageNum)) return;
      let target = normalize(pageNum);
      publish || (lastReported = target), cancelTurn(), batch(() => {
        window.clearTimeout(windowSettleTimer), setScrollWindowMode(null), cancelSeek(), setNotifyIntent(publish), setPage(target);
      }), refs.viewport()?.moveToPage(page());
    }
    let position = {
      page,
      seeking,
      contentPages() {
        let current = page();
        return (controls().navigationMode === "paged" && controls().pageLayout === "double" && !(firstPageSeparate() && current === 1) ? [current, current + 1] : [current]).filter((number) => number >= 1 && (!source.totalPages || number <= source.totalPages));
      },
      gotoPage,
      turnPage(step) {
        if (disabled()) return;
        if (controls().navigationMode !== "paged") {
          gotoPage(page() + step);
          return;
        }
        let base = turnTarget ?? page(), target = nextReadingPage(base, step, source.totalPages, controls().pageLayout, firstPageSeparate());
        if (target === base) {
          turnTarget === null && refs.viewport()?.moveToPage(page(), "animated");
          return;
        }
        cancelSeek();
        let token = ++turnRevision;
        turnTarget = target, loading.windowPages().includes(target) || batch(() => {
          setNotifyIntent(!0), setPage(target);
        }), refs.viewport()?.moveToPage(target, "animated").then((completed) => untrack(() => {
          disposed || token !== turnRevision || (turnTarget = null, completed && (batch(() => {
            setNotifyIntent(!0), setPage(target);
          }), refs.viewport()?.moveToPage(target)));
        }));
      },
      beginSeek() {
        disabled() || (cancelTurn(), window.clearTimeout(seekTimer), setNotifyIntent(!1), setSeeking(!0));
      },
      seek(pageNum) {
        disabled() || !Number.isFinite(pageNum) || pageNum <= 0 || (position.beginSeek(), setPage(normalize(Math.min(pageNum, source.totalPages || Number.MAX_SAFE_INTEGER))), refs.viewport()?.moveToPage(page()), seekTimer = window.setTimeout(position.commitSeek, 180));
      },
      commitSeek() {
        disabled() || !seeking() || gotoPage(page());
      }
    }, loading = untrack(() => createReaderLoading({
      source,
      requestedPage: page,
      priorityPages: position.contentPages,
      firstVisiblePage: () => refs.viewport()?.firstVisiblePage() ?? null,
      seeking,
      closing,
      renderWindowSize: props.renderWindowSize,
      preloadWindowSize: props.preloadWindowSize,
      concurrentLoads: props.concurrentLoads,
      decodedImageCacheLimit: props.decodedImageCacheLimit
    })), referenceImageSize = createMemo((previous) => {
      if (previous) return previous;
      let resource = loading.page(initial), width = resource?.element?.naturalWidth || resource?.image?.width, height = resource?.element?.naturalHeight || resource?.image?.height;
      return width && height ? {
        width,
        height
      } : null;
    }, null), scrollScale = untrack(() => createReaderScrollScale({
      settings,
      direction: () => {
        let current = settings[`${orientation()}Controls`];
        return current.navigationMode.value() === "scroll" ? current.scrollDirection.value() : current.pagedDirection.value();
      },
      viewportSize: () => refs.viewport()?.size() ?? null,
      referenceImageSize
    }));
    function close() {
      closing() || refs.viewport()?.closeZoom() || props.onClose() && (cancelTurn(), cancelSeek(), setClosing(!0));
    }
    function openPreview() {
      props.onOpenPreview?.(page());
    }
    let tapEndToExit = untrack(() => props.tapEndToExit ?? !0), ctx = {
      source,
      chapter: untrack(() => props.chapter),
      tapEndToExit,
      settings,
      orientation,
      position,
      loading,
      scrollScale,
      firstPageSeparate: [firstPageSeparate, setFirstPageSeparate],
      disabled,
      refs,
      customization: untrack(() => props.customization) ?? {},
      close,
      openPreview: untrack(() => props.onOpenPreview) ? openPreview : void 0,
      finish: () => {
        if (props.onEnd(), props.chapter?.info().hasNext) {
          props.chapter.goNext();
          return;
        }
        tapEndToExit && close();
      }
    };
    createEffect(() => {
      let current = page(), resource = loading.page(current);
      seeking() || closing() || !notifyIntent() || !resource?.page || lastReported === current || (lastReported = current, untrack(() => {
        publisher.publish(current), props.onProgress(resource.page);
      }));
    });
    let viewportKey = createMemo(() => {
      let current = controls();
      return `${props.fullscreenActive ? 1 : 0}|${orientation()}|${current.navigationMode}|${current.direction}|${current.pageLayout}|${current.firstPageSeparate ? 1 : 0}`;
    });
    return createEffect(on(viewportKey, () => {
      window.clearTimeout(windowSettleTimer), setScrollWindowMode(null), cancelTurn(), controls().navigationMode !== "scroll" && scrollScale.apply();
      let nextPage = normalize(page());
      nextPage !== page() && batch(() => {
        setNotifyIntent(!0), setPage(nextPage);
      });
    }, {
      defer: !0
    })), createEffect(() => {
      disabled() && untrack(() => {
        cancelTurn(), cancelSeek(), setNotifyIntent(!1);
      });
    }), untrack(() => bindInteractionGate(() => element, disabled)), onMount(() => {
      let updateOrientation = () => setOrientation(currentReaderOrientation());
      window.addEventListener("resize", updateOrientation), onCleanup(() => window.removeEventListener("resize", updateOrientation)), props.ref?.({
        gotoPage,
        progress: {
          current: page,
          subscribe: publisher.subscribe,
          setProgress: (number) => gotoPage(number, !1)
        }
      });
    }), onCleanup(() => {
      disposed = !0, window.clearTimeout(windowSettleTimer), cancelTurn(), cancelSeek(), props.ref?.(null);
    }), createComponent(ReaderContextKey.Provider, {
      value: ctx,
      get children() {
        var _el$ = _tmpl$29(), _ref$ = element;
        return typeof _ref$ == "function" ? use(_ref$, _el$) : element = _el$, insert(_el$, createComponent(Show, {
          get when() {
            return !scrollScale.adjusting();
          },
          get children() {
            var _el$2 = _tmpl$16();
            return insert(_el$2, createComponent(ReaderToolbar, {
              get open() {
                return toolbarOpen();
              },
              get fullscreenActive() {
                return props.fullscreenActive;
              },
              get onToggleFullscreen() {
                return props.onToggleFullscreen;
              }
            })), _el$2;
          }
        }), null), insert(_el$, createComponent(Show, {
          get when() {
            return viewportKey();
          },
          keyed: !0,
          children: (_key) => createComponent(ReaderViewport, {
            get initPage() {
              return untrack(() => normalize(page()));
            },
            get retainScrollWindow() {
              return scrollWindowMode();
            },
            onScrollActivity: (axis) => {
              setScrollWindowMode(axis), window.clearTimeout(windowSettleTimer), windowSettleTimer = window.setTimeout(() => setScrollWindowMode(null), SCROLL_WINDOW_SETTLE_MS);
            },
            onScrollPageChange: (number) => {
              seeking() || closing() || (turnTarget = null, batch(() => {
                setNotifyIntent(!0), setPage(number);
              }));
            },
            onToggleToolbar: () => setToolbarOpen((value) => !value),
            onHideToolbar: () => setToolbarOpen(!1)
          })
        }), null), insert(_el$, createComponent(ReaderScrollScaleControls, {}), null), createRenderEffect((_p$) => {
          var _v$ = controls().navigationMode, _v$2 = controls().pageLayout === "double" && firstPageSeparate() && page() === 1 ? "single" : controls().pageLayout, _v$3 = controls().direction;
          return _v$ !== _p$.e && setAttribute(_el$, "data-navigation-mode", _p$.e = _v$), _v$2 !== _p$.t && setAttribute(_el$, "data-page-layout", _p$.t = _v$2), _v$3 !== _p$.a && setAttribute(_el$, "data-read-direction", _p$.a = _v$3), _p$;
        }, {
          e: void 0,
          t: void 0,
          a: void 0
        }), _el$;
      }
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-VVL2PR7U.js
  var _tmpl$17 = /* @__PURE__ */ template("<button type=button class=ehpeek-launcher-button>");
  function LauncherButton(props) {
    return (() => {
      var _el$ = _tmpl$17();
      return _el$.$$click = () => props.onClick(), insert(_el$, createComponent(Icon2, {
        get name() {
          return props.icon;
        },
        size: "var(--ui-icon-size-sm)"
      }), null), insert(_el$, () => props.label, null), createRenderEffect(() => setAttribute(_el$, "title", props.title)), _el$;
    })();
  }
  delegateEvents(["click"]);

  // ../../../ehpeek/packages/reader/dist/chunk-R253JGHC.js
  var PREVIEW_CONCURRENT_LOADS = 2, PREVIEW_LOAD_RADIUS = 2;
  function createPreviewLoading(options) {
    let queue = new PriorityLoadQueue(
      PREVIEW_CONCURRENT_LOADS
    ), requestedBatches = /* @__PURE__ */ new Set(), [failedBatches, setFailedBatches] = createSignal(/* @__PURE__ */ new Set()), [loadingCount, setLoadingCount] = createSignal(0), loadToken = 0, sync = (centerIndex, retryIndex) => {
      let firstIndex = Math.max(0, centerIndex - PREVIEW_LOAD_RADIUS), lastIndex = Math.min(options.previewCache.maxBatch, centerIndex + PREVIEW_LOAD_RADIUS), targets = [];
      for (let batchIndex = firstIndex; batchIndex <= lastIndex; batchIndex += 1)
        targets.push({
          key: batchIndex,
          priority: batchIndex === retryIndex ? -1 : Math.abs(batchIndex - centerIndex),
          target: batchIndex
        });
      queue.sync(targets);
    };
    return queue.updateCallbacks({
      loadTarget: (batchIndex) => options.previewCache.load(batchIndex),
      markLoading: (batchIndex) => requestedBatches.has(batchIndex) ? null : (requestedBatches.add(batchIndex), setFailedBatches((current) => {
        if (!current.has(batchIndex))
          return current;
        let next = new Set(current);
        return next.delete(batchIndex), next;
      }), setLoadingCount((count) => count + 1), ++loadToken),
      onLoaded: () => {
        setLoadingCount((count) => Math.max(0, count - 1));
      },
      onError: (batchIndex, error) => {
        requestedBatches.delete(batchIndex), setFailedBatches((current) => new Set(current).add(batchIndex)), setLoadingCount((count) => Math.max(0, count - 1)), options.onLoadError(error);
      }
    }), createEffect(() => {
      options.ready() && sync(options.previewCache.batchForPage(options.centeredPageNum()));
    }), onCleanup(() => queue.dispose()), {
      failedBatches,
      loadingCount,
      retry(pageNum) {
        let retryIndex = options.previewCache.batchForPage(pageNum);
        sync(
          options.previewCache.batchForPage(options.centeredPageNum()),
          retryIndex
        );
      }
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-ABQJ4E5U.js
  var ScrollPreviewContextKey = createContext();
  function useScrollPreviewContext() {
    let ctx = useContext(ScrollPreviewContextKey);
    if (!ctx) throw new Error("ScrollPreview context is unavailable.");
    return ctx;
  }

  // ../../../ehpeek/packages/reader/dist/chunk-REKF26EV.js
  var _tmpl$18 = /* @__PURE__ */ template("<span class=ehpeek-preview-loading>"), _tmpl$210 = /* @__PURE__ */ template("<div><span class=ehpeek-preview-range></span><div class=ehpeek-preview-toolbar-actions>"), NEXT_DIRECTION = {
    ltr: "rtl",
    rtl: "ttb",
    ttb: "ltr"
  };
  function PreviewToolbar(props) {
    let ctx = useScrollPreviewContext(), texts = useReaderTexts(), crossCount = () => ctx.refs.viewport()?.crossCount() ?? 1, crossCountLimits = () => ctx.refs.viewport()?.crossCountLimits() ?? {
      min: 1,
      max: 1
    }, direction = () => ctx.settings[0].direction, directionIcon = () => direction() === "ttb" ? "arrow-down" : direction() === "rtl" ? "arrow-left" : "arrow-right", directionLabel = () => direction() === "ttb" ? texts.gallery.scrollPreviewDirectionTtb : direction() === "rtl" ? texts.gallery.scrollPreviewDirectionRtl : texts.gallery.scrollPreviewDirectionLtr, changeDirection = () => {
      window.confirm(texts.gallery.confirmScrollPreviewDirection) && ctx.settings[1]("direction", NEXT_DIRECTION[direction()]);
    }, range = () => {
      let pages = ctx.refs.viewport()?.visiblePages();
      return pages ? `${pages.first}–${pages.last} / ${ctx.previewCache.source.totalPages}` : `— / ${ctx.previewCache.source.totalPages}`;
    };
    return (() => {
      var _el$ = _tmpl$210(), _el$2 = _el$.firstChild, _el$4 = _el$2.nextSibling;
      return insert(_el$2, createComponent(Show, {
        get when() {
          return ctx.loading.loadingCount() > 0;
        },
        get children() {
          return _tmpl$18();
        }
      }), null), insert(_el$2, range, null), insert(_el$4, createComponent(IconButton, {
        variant: "subtle",
        size: "md",
        get "aria-label"() {
          return directionLabel();
        },
        get title() {
          return directionLabel();
        },
        onClick: changeDirection,
        get children() {
          return createComponent(Icon2, {
            get name() {
              return directionIcon();
            },
            size: "var(--ui-icon-size-md)"
          });
        }
      }), null), insert(_el$4, createComponent(IconButton, {
        variant: "subtle",
        size: "md",
        get "aria-label"() {
          return texts.common.actions.zoomOut;
        },
        get title() {
          return texts.common.actions.zoomOut;
        },
        get disabled() {
          return crossCount() >= crossCountLimits().max;
        },
        onClick: () => ctx.settings[1]("crossCount", clamp(crossCount() + 1, crossCountLimits().min, crossCountLimits().max)),
        get children() {
          return createComponent(Icon2, {
            name: "zoom-out",
            size: "var(--ui-icon-size-md)"
          });
        }
      }), null), insert(_el$4, createComponent(IconButton, {
        variant: "subtle",
        size: "md",
        get "aria-label"() {
          return texts.common.actions.zoomIn;
        },
        get title() {
          return texts.common.actions.zoomIn;
        },
        get disabled() {
          return crossCount() <= crossCountLimits().min;
        },
        onClick: () => ctx.settings[1]("crossCount", clamp(crossCount() - 1, crossCountLimits().min, crossCountLimits().max)),
        get children() {
          return createComponent(Icon2, {
            name: "zoom-in",
            size: "var(--ui-icon-size-md)"
          });
        }
      }), null), insert(_el$4, createComponent(IconButton, {
        variant: "subtle",
        size: "md",
        get "aria-label"() {
          return texts.common.actions.current;
        },
        get title() {
          return texts.common.actions.current;
        },
        get disabled() {
          return ctx.progress.current() === null;
        },
        onClick: () => ctx.locateHighlightedPage(),
        get children() {
          return createComponent(Icon2, {
            name: "locate",
            size: "var(--ui-icon-size-md)"
          });
        }
      }), null), insert(_el$4, createComponent(Show, {
        get when() {
          return ctx.resize;
        },
        get children() {
          return createComponent(IconButton, {
            variant: "subtle",
            size: "md",
            get "aria-label"() {
              return texts.gallery.openScrollPreview;
            },
            get title() {
              return texts.gallery.openScrollPreview;
            },
            onClick: () => ctx.resize?.(),
            get children() {
              return createComponent(Icon2, {
                name: "fullscreen",
                size: "var(--ui-icon-size-md)"
              });
            }
          });
        }
      }), null), insert(_el$4, createComponent(Show, {
        get when() {
          return ctx.close;
        },
        get children() {
          return createComponent(IconButton, {
            variant: "subtle",
            size: "md",
            get "aria-label"() {
              return texts.common.actions.close;
            },
            get title() {
              return texts.common.actions.close;
            },
            onClick: () => ctx.close?.(),
            get children() {
              return createComponent(Icon2, {
                name: "close",
                size: "var(--ui-icon-size-md)"
              });
            }
          });
        }
      }), null), createRenderEffect((_p$) => {
        var _v$ = `ehpeek-preview-toolbar${props.class ? ` ${props.class}` : ""}`, _v$2 = props.style, _v$3 = ctx.leftHanded();
        return _v$ !== _p$.e && className(_el$, _p$.e = _v$), _p$.t = style(_el$, _v$2, _p$.t), _v$3 !== _p$.a && setAttribute(_el$, "data-left-handed", _p$.a = _v$3), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), _el$;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-LQBXDLMW.js
  var _tmpl$19 = /* @__PURE__ */ template("<div class=ehpeek-preview-canvas>"), _tmpl$211 = /* @__PURE__ */ template("<div class=ehpeek-preview-slot><div class=ehpeek-preview-tile>"), _tmpl$37 = /* @__PURE__ */ template("<button type=button class=ehpeek-preview-placeholder><span>"), _tmpl$45 = /* @__PURE__ */ template("<span class=ehpeek-preview-image role=img style=transform-origin:center>"), _tmpl$54 = /* @__PURE__ */ template("<a class=ehpeek-preview-page-link>"), _tmpl$64 = /* @__PURE__ */ template("<span class=ehpeek-preview-highlight aria-hidden=true>"), _tmpl$74 = /* @__PURE__ */ template("<img class=ehpeek-preview-image alt decoding=async>");
  function PreviewGrid(props) {
    return (() => {
      var _el$ = _tmpl$19();
      return insert(_el$, createComponent(For, {
        get each() {
          return props.tiles;
        },
        children: (tile) => createComponent(PreviewTile, mergeProps(tile, {
          get maximumScale() {
            return props.maximumScale;
          }
        }))
      })), createRenderEffect((_p$) => {
        var _v$ = `${props.contentSize.height}px`, _v$2 = `${props.contentSize.width}px`;
        return _v$ !== _p$.e && setStyleProperty(_el$, "height", _p$.e = _v$), _v$2 !== _p$.t && setStyleProperty(_el$, "width", _p$.t = _v$2), _p$;
      }, {
        e: void 0,
        t: void 0
      }), _el$;
    })();
  }
  function PreviewTile(props) {
    let ctx = useScrollPreviewContext(), failed = () => ctx.loading.failedBatches().has(ctx.previewCache.batchForPage(props.pageNum)), item = () => (ctx.previewCache.version(), ctx.previewCache.item(props.pageNum)), releaseDecodedImage = null;
    return createEffect(() => {
      releaseDecodedImage?.();
      let current = item();
      releaseDecodedImage = current?.thumbnail.url ? ctx.decodeCache.retain(current.thumbnail.url) : null;
    }), onCleanup(() => releaseDecodedImage?.()), (() => {
      var _el$2 = _tmpl$211(), _el$3 = _el$2.firstChild;
      return insert(_el$3, createComponent(Show, {
        get when() {
          return item();
        },
        keyed: !0,
        get fallback() {
          return (() => {
            var _el$4 = _tmpl$37(), _el$5 = _el$4.firstChild;
            return _el$4.$$click = () => ctx.loading.retry(props.pageNum), insert(_el$4, createComponent(Show, {
              get when() {
                return failed();
              },
              get children() {
                return createComponent(Icon2, {
                  name: "refresh",
                  size: "var(--ui-icon-size-lg)"
                });
              }
            }), _el$5), insert(_el$5, () => props.pageNum), createRenderEffect(() => _el$4.disabled = !failed()), _el$4;
          })();
        },
        children: (loaded) => {
          let imageScale = () => Math.min(props.maximumScale, props.height / loaded.thumbnail.height, props.width / loaded.thumbnail.width);
          return [createComponent(Show, {
            get when() {
              return loaded.thumbnail.kind === "background";
            },
            get fallback() {
              return (() => {
                var _el$9 = _tmpl$74();
                return setAttribute(_el$9, "draggable", !1), createRenderEffect((_p$) => {
                  var _v$17 = loaded.thumbnail.url, _v$18 = loaded.thumbnail.width, _v$19 = loaded.thumbnail.height, _v$20 = `${loaded.thumbnail.height * imageScale()}px`, _v$21 = `${loaded.thumbnail.width * imageScale()}px`;
                  return _v$17 !== _p$.e && setAttribute(_el$9, "src", _p$.e = _v$17), _v$18 !== _p$.t && setAttribute(_el$9, "width", _p$.t = _v$18), _v$19 !== _p$.a && setAttribute(_el$9, "height", _p$.a = _v$19), _v$20 !== _p$.o && setStyleProperty(_el$9, "height", _p$.o = _v$20), _v$21 !== _p$.i && setStyleProperty(_el$9, "width", _p$.i = _v$21), _p$;
                }, {
                  e: void 0,
                  t: void 0,
                  a: void 0,
                  o: void 0,
                  i: void 0
                }), _el$9;
              })();
            },
            get children() {
              var _el$6 = _tmpl$45();
              return createRenderEffect((_p$) => {
                var _v$8 = `url(${JSON.stringify(loaded.thumbnail.url)})`, _v$9 = loaded.thumbnail.backgroundPosition, _v$0 = loaded.thumbnail.backgroundRepeat, _v$1 = loaded.thumbnail.backgroundSize, _v$10 = `${loaded.thumbnail.height}px`, _v$11 = `scale(${imageScale()})`, _v$12 = `${loaded.thumbnail.width}px`, _v$13 = `Page ${loaded.pageNum}`;
                return _v$8 !== _p$.e && setStyleProperty(_el$6, "background-image", _p$.e = _v$8), _v$9 !== _p$.t && setStyleProperty(_el$6, "background-position", _p$.t = _v$9), _v$0 !== _p$.a && setStyleProperty(_el$6, "background-repeat", _p$.a = _v$0), _v$1 !== _p$.o && setStyleProperty(_el$6, "background-size", _p$.o = _v$1), _v$10 !== _p$.i && setStyleProperty(_el$6, "height", _p$.i = _v$10), _v$11 !== _p$.n && setStyleProperty(_el$6, "transform", _p$.n = _v$11), _v$12 !== _p$.s && setStyleProperty(_el$6, "width", _p$.s = _v$12), _v$13 !== _p$.h && setAttribute(_el$6, "aria-label", _p$.h = _v$13), _p$;
              }, {
                e: void 0,
                t: void 0,
                a: void 0,
                o: void 0,
                i: void 0,
                n: void 0,
                s: void 0,
                h: void 0
              }), _el$6;
            }
          }), (() => {
            var _el$7 = _tmpl$54();
            return _el$7.$$click = (event) => {
              event.preventDefault(), event.stopPropagation(), ctx.selectPage(props.pageNum);
            }, setAttribute(_el$7, "draggable", !1), createRenderEffect((_p$) => {
              var _v$14 = loaded.pageUrl, _v$15 = `Page ${loaded.pageNum}`, _v$16 = ctx.progress.current() === props.pageNum ? "page" : void 0;
              return _v$14 !== _p$.e && setAttribute(_el$7, "href", _p$.e = _v$14), _v$15 !== _p$.t && setAttribute(_el$7, "aria-label", _p$.t = _v$15), _v$16 !== _p$.a && setAttribute(_el$7, "aria-current", _p$.a = _v$16), _p$;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            }), _el$7;
          })(), createComponent(Show, {
            get when() {
              return ctx.progress.current() === props.pageNum;
            },
            get children() {
              return _tmpl$64();
            }
          })];
        }
      })), createRenderEffect((_p$) => {
        var _v$3 = `${props.height}px`, _v$4 = `${props.x}px`, _v$5 = `${props.y}px`, _v$6 = `${props.width}px`, _v$7 = `${props.height}px`;
        return _v$3 !== _p$.e && setStyleProperty(_el$2, "height", _p$.e = _v$3), _v$4 !== _p$.t && setStyleProperty(_el$2, "left", _p$.t = _v$4), _v$5 !== _p$.a && setStyleProperty(_el$2, "top", _p$.a = _v$5), _v$6 !== _p$.o && setStyleProperty(_el$2, "width", _p$.o = _v$6), _v$7 !== _p$.i && setStyleProperty(_el$3, "height", _p$.i = _v$7), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0,
        i: void 0
      }), _el$2;
    })();
  }
  delegateEvents(["click"]);

  // ../../../ehpeek/packages/reader/dist/chunk-W7HKTQYI.js
  var MAX_LAYOUT_ASPECT_RATIO = 3, MAX_PREVIEW_CROSS_COUNT = 12;
  function layoutAspectRatio(aspectRatio) {
    return clamp(
      aspectRatio,
      1 / MAX_LAYOUT_ASPECT_RATIO,
      MAX_LAYOUT_ASPECT_RATIO
    );
  }
  function layoutThumbnailSize(item) {
    let aspectRatio = layoutAspectRatio(item.aspectRatio);
    return {
      height: Math.max(
        item.thumbnail.height,
        item.thumbnail.width * aspectRatio
      ),
      width: Math.max(
        item.thumbnail.width,
        item.thumbnail.height / aspectRatio
      )
    };
  }
  function medianSize(sizes, estimatedSize) {
    let sorted = [...sizes].sort((left, right) => left - right), middle = (sorted.length - 1) / 2, lower = sorted[Math.floor(middle)] ?? estimatedSize, upper = sorted[Math.ceil(middle)] ?? lower;
    return (lower + upper) / 2;
  }
  function buildGroupGeometry(options) {
    let estimatedGroupSize = options.horizontal ? options.tileCrossSize / options.estimatedAspectRatio : options.tileCrossSize * options.estimatedAspectRatio, totalGroups = Math.ceil(options.totalImages / options.crossCount), groupOffsets = [], groupSizes = [], offset = 0;
    for (let group = 0; group < totalGroups; group += 1) {
      let itemMainSizes = [], startPageNum = group * options.crossCount + 1, endPageNum = Math.min(
        options.totalImages,
        startPageNum + options.crossCount - 1
      );
      for (let pageNum = startPageNum; pageNum <= endPageNum; pageNum += 1) {
        let item = options.item(pageNum);
        if (item === null)
          continue;
        let aspectRatio = layoutAspectRatio(item.aspectRatio), thumbnailSize = layoutThumbnailSize(item), itemCrossSize = (options.horizontal ? thumbnailSize.height : thumbnailSize.width) * options.itemScaleLimit;
        itemMainSizes.push(options.horizontal ? itemCrossSize / aspectRatio : itemCrossSize * aspectRatio);
      }
      let groupSize = itemMainSizes.length === 0 ? estimatedGroupSize : Math.max(...itemMainSizes);
      groupOffsets.push(offset), groupSizes.push(groupSize), offset += groupSize + options.gap;
    }
    return {
      estimatedGroupSize,
      gap: options.gap,
      groupOffsets,
      groupSizes,
      totalMainSize: Math.max(1, offset - options.gap)
    };
  }
  function groupAtOffset(geometry, offset) {
    let lastGroup = geometry.groupOffsets.length - 1;
    if (lastGroup <= 0 || offset <= 0)
      return 0;
    let low = 0, high = lastGroup;
    for (; low < high; ) {
      let middle = Math.ceil((low + high) / 2);
      groupOffsetAt(geometry, middle) <= offset ? low = middle : high = middle - 1;
    }
    return low;
  }
  function groupOffsetAt(geometry, group) {
    let offset = geometry.groupOffsets[group];
    if (offset === void 0)
      throw new RangeError(`Invalid preview group: ${group}`);
    return offset;
  }
  function groupSizeAt(geometry, group) {
    let size = geometry.groupSizes[group];
    if (size === void 0)
      throw new RangeError(`Invalid preview group: ${group}`);
    return size;
  }
  function logicalGroupOffset(geometry, offset) {
    let group = groupAtOffset(geometry, offset), stride = groupSizeAt(geometry, group) + geometry.gap;
    return group + clamp((offset - groupOffsetAt(geometry, group)) / stride, 0, 1);
  }
  function physicalGroupOffset(geometry, logicalOffset) {
    let lastGroup = geometry.groupOffsets.length - 1, group = clamp(Math.floor(logicalOffset), 0, lastGroup), fraction = clamp(logicalOffset - group, 0, 1);
    return groupOffsetAt(geometry, group) + fraction * (groupSizeAt(geometry, group) + geometry.gap);
  }
  function previewMainViewportSize(layout) {
    return layout.horizontal ? layout.viewportWidth : layout.viewportHeight;
  }
  function previewPageAtCenter(layout, scrollOffset, totalPages) {
    let group = groupAtOffset(
      layout,
      scrollOffset + previewMainViewportSize(layout) / 2
    );
    return clamp(
      group * layout.crossCount + Math.floor(layout.crossCount / 2) + 1,
      1,
      totalPages
    );
  }
  function previewVisiblePages(layout, scrollOffset, totalPages) {
    let first = clamp(
      groupAtOffset(layout, scrollOffset) * layout.crossCount + 1,
      1,
      totalPages
    ), endOffset = Math.max(
      scrollOffset,
      scrollOffset + previewMainViewportSize(layout) - 1
    );
    return {
      first,
      last: clamp(
        (groupAtOffset(layout, endOffset) + 1) * layout.crossCount,
        first,
        totalPages
      )
    };
  }
  function previewZoomAnchor(layout, scrollOffset, totalPages, highlightedPage) {
    let visible = previewVisiblePages(layout, scrollOffset, totalPages);
    return highlightedPage !== null && highlightedPage >= visible.first && highlightedPage <= visible.last ? highlightedPage : previewPageAtCenter(layout, scrollOffset, totalPages);
  }
  function previewCrossCountLimits(layout, aspectRatio, totalPages) {
    return {
      min: layout ? minimumPreviewCrossCount(
        layout.horizontal,
        layoutAspectRatio(aspectRatio),
        layout.viewportWidth,
        layout.viewportHeight,
        layout.gap
      ) : 1,
      max: layout?.horizontal ? Math.min(MAX_PREVIEW_CROSS_COUNT, totalPages) : MAX_PREVIEW_CROSS_COUNT
    };
  }
  function previewPageScrollOffset(layout, pageNum, totalPages) {
    let group = Math.floor(
      (clamp(pageNum, 1, totalPages) - 1) / layout.crossCount
    );
    return groupOffsetAt(layout, group) - (previewMainViewportSize(layout) - groupSizeAt(layout, group)) / 2;
  }
  function previewContentSize(layout) {
    return {
      width: layout.horizontal ? Math.max(layout.totalMainSize, layout.viewportWidth) : layout.viewportWidth,
      height: layout.horizontal ? layout.viewportHeight : Math.max(layout.totalMainSize, layout.viewportHeight)
    };
  }
  function previewTilePlacements(options) {
    let { layout } = options, contentWidth = previewContentSize(layout).width, placements = [], firstPage = options.firstGroup * layout.crossCount + 1, lastPage = Math.min(
      options.totalPages,
      (options.lastGroup + 1) * layout.crossCount
    );
    for (let pageNum = firstPage; pageNum <= lastPage; pageNum += 1) {
      let index = pageNum - 1, group = Math.floor(index / layout.crossCount), crossIndex = index % layout.crossCount, groupSize = groupSizeAt(layout, group), groupOffset = groupOffsetAt(layout, group);
      placements.push({
        pageNum,
        x: layout.horizontal ? options.rightToLeft ? contentWidth - groupSize - groupOffset : groupOffset : crossIndex * (layout.tileCrossSize + layout.gap),
        y: layout.horizontal ? crossIndex * (layout.tileCrossSize + layout.gap) : groupOffset,
        width: layout.horizontal ? groupSize : layout.tileCrossSize,
        height: layout.horizontal ? layout.tileCrossSize : groupSize
      });
    }
    return placements;
  }
  function calculatePreviewLayout(options) {
    let { width, height, horizontal, totalImages } = options, scale = options.pixelScale, gap = options.gap * scale, aspectRatio = options.estimatedAspectRatio, maxTileWidth = options.maxTileWidth * scale, itemsPerRow = Math.max(
      1,
      Math.ceil((width + gap) / (maxTileWidth + gap))
    ), itemWidth = Math.max(
      1,
      (width - gap * (itemsPerRow - 1)) / itemsPerRow
    ), itemHeight = Math.max(1, Math.round(itemWidth * aspectRatio)), availableRows = Math.max(
      1,
      Math.ceil((height + gap) / (itemHeight + gap))
    ), fittedCrossCount = horizontal ? Math.min(availableRows, Math.ceil(totalImages / itemsPerRow)) : Math.min(itemsPerRow, options.maximumCrossCount), crossCount = clamp(
      options.crossCountOverride ?? fittedCrossCount,
      1,
      options.maximumCrossCount
    ), availableTileHeight = Math.max(
      1,
      (height - gap * (crossCount - 1)) / crossCount
    ), crossCountOverridden = options.crossCountOverride !== null, overriddenTileWidth = Math.min(
      Math.max(1, (width - gap * (crossCount - 1)) / crossCount),
      width,
      height / aspectRatio
    ), tileHeight = horizontal ? crossCountOverridden ? Math.min(availableTileHeight, height, width * aspectRatio) : Math.min(itemHeight, availableTileHeight) : Math.max(
      1,
      Math.round(
        (crossCountOverridden ? overriddenTileWidth : Math.max(1, (width - gap * (crossCount - 1)) / crossCount)) * aspectRatio
      )
    ), tileWidth = horizontal ? crossCountOverridden ? tileHeight / aspectRatio : clamp(tileHeight / aspectRatio, 1, maxTileWidth) : crossCountOverridden ? overriddenTileWidth : Math.max(1, (width - gap * (crossCount - 1)) / crossCount), tileCrossSize = horizontal ? tileHeight : tileWidth, itemScaleLimit = tileCrossSize / options.referenceThumbnailCrossSize, geometry = buildGroupGeometry({
      crossCount,
      estimatedAspectRatio: aspectRatio,
      gap,
      horizontal,
      item: options.item,
      itemScaleLimit,
      tileCrossSize,
      totalImages
    });
    return {
      crossCount,
      horizontal,
      itemScaleLimit,
      tileCrossSize,
      viewportWidth: width,
      viewportHeight: height,
      ...geometry
    };
  }
  function minimumPreviewCrossCount(horizontal, aspectRatio, viewportWidth, viewportHeight, gap) {
    let crossSize = horizontal ? viewportHeight : viewportWidth, maximumTileCrossSize = horizontal ? Math.min(viewportHeight, viewportWidth * aspectRatio) : Math.min(viewportWidth, viewportHeight / aspectRatio);
    return Math.max(1, Math.ceil((crossSize + gap) / (maximumTileCrossSize + gap)));
  }

  // ../../../ehpeek/packages/reader/dist/chunk-KVTDVHLJ.js
  var SCROLL_PIXEL_EPSILON = 1;
  function PreviewPositionBar(props) {
    let ctx = useScrollPreviewContext(), texts = useReaderTexts(), horizontal = untrack(() => ctx.settings[0].direction !== "ttb");
    createEffect(() => {
      (ctx.disabled() || !ctx.visible()) && props.setInteracting(!1);
    }), onCleanup(() => props.setInteracting(!1));
    let mainViewportSize = () => horizontal ? props.layout().viewportWidth : props.layout().viewportHeight, totalGroups = () => props.layout().groupSizes.length, maxScrollOffset = () => Math.max(0, props.layout().totalMainSize - mainViewportSize()), maxLogicalScrollOffset = () => logicalGroupOffset(props.layout(), maxScrollOffset()), value = () => {
      let maximum = maxLogicalScrollOffset();
      return maximum === 0 ? 0 : clamp(logicalGroupOffset(props.layout(), props.scrollOffset()) / maximum, 0, 1);
    }, visibleRatio = () => clamp(mainViewportSize() / (props.layout().estimatedGroupSize + props.layout().gap) / totalGroups(), 0, 1), scrollToValue = (nextValue) => {
      let ratio = clamp(nextValue, 0, 1);
      props.scrollTo(ratio === 1 ? maxScrollOffset() : physicalGroupOffset(props.layout(), ratio * maxLogicalScrollOffset()));
    };
    return createComponent(Show, {
      get when() {
        return memo(() => totalGroups() > 0 && maxScrollOffset() > SCROLL_PIXEL_EPSILON)() && visibleRatio() < 1;
      },
      get children() {
        return createComponent(PositionBar, {
          get disabled() {
            return ctx.disabled();
          },
          get ariaLabel() {
            return texts.gallery.scrollPreview;
          },
          axis: horizontal ? "horizontal" : "vertical",
          get currentValue() {
            return value();
          },
          expanded: !horizontal,
          maxValue: 1,
          minValue: 0,
          onCommit: () => props.setInteracting(!1),
          onInput: scrollToValue,
          onPointerDown: () => props.setInteracting(!0),
          position: horizontal ? void 0 : "absolute",
          get reversed() {
            return horizontal && props.rightToLeft;
          },
          thickness: horizontal ? "normal" : "narrow",
          trackClickEnabled: !1,
          trackVisible: !1,
          get visibleRatio() {
            return visibleRatio();
          }
        });
      }
    });
  }

  // ../../../ehpeek/packages/reader/dist/chunk-6KVPUYXZ.js
  var HORIZONTAL_FLING_VELOCITY_FACTOR = 1.6, NATIVE_SCROLL_TAP_GUARD_MS2 = 120;
  function createPreviewGestures(options) {
    let { preview } = options, horizontal = () => preview.settings[0].direction !== "ttb", enabled = () => preview.visible() && !preview.disabled(), [active, setActive] = createSignal(!1), [resizeAnchor, setResizeAnchor] = createSignal(null), fling = new ScrollFlingAnimator(), dragDirection = null, dragStartPosition = 0, pointerType = "mouse", lastNativeScrollAt = Number.NEGATIVE_INFINITY, cancelMotion = () => {
      fling.cancel();
    }, dismissOffset = 0, dismissAnimation = null, resetDismiss = () => {
      dismissAnimation?.cancel(), dismissAnimation = null, dismissOffset = 0;
      let panel = options.panel();
      panel.style.removeProperty("opacity"), panel.style.removeProperty("transform");
    }, dismissSize = () => Math.max(
      1,
      horizontal() ? options.panel().clientHeight : options.panel().clientWidth
    ), dragDismiss = (offset) => {
      dismissAnimation?.cancel(), dismissAnimation = null, dismissOffset = offset;
      let ratio = Math.abs(offset) / dismissSize(), panel = options.panel();
      panel.style.opacity = `${1 - Math.min(0.15, ratio * 0.15)}`, panel.style.transform = `translate3d(${horizontal() ? 0 : offset}px, ${horizontal() ? offset : 0}px, 0) scale(${1 - Math.min(0.03, ratio * 0.03)})`;
    }, finishDismiss = (velocity) => {
      let shouldClose = Math.abs(dismissOffset) >= dismissSize() * 0.2 || Math.abs(velocity) >= 0.6, direction = Math.sign(dismissOffset) || Math.sign(velocity) || 1, panel = options.panel(), endTransform = shouldClose ? horizontal() ? `translate3d(0, ${direction * 100}%, 0) scale(0.97)` : `translate3d(${direction * 100}%, 0, 0) scale(0.97)` : "translate3d(0, 0, 0) scale(1)";
      dismissAnimation?.cancel();
      let animation = panel.animate([
        { opacity: panel.style.opacity, transform: panel.style.transform },
        { opacity: shouldClose ? 0.7 : 1, transform: endTransform }
      ], { duration: 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
      dismissAnimation = animation, animation.finished.then(() => {
        dismissAnimation !== animation || !untrack(enabled) || (shouldClose ? preview.close?.() : resetDismiss());
      }).catch(() => {
      });
    }, pinchStartCrossCount = 1, pinchMinimumCrossCount = 1, pointer = {
      get dragAxis() {
        return pointerType === "mouse" ? preview.close ? "any" : horizontal() ? "x" : "y" : preview.close ? horizontal() ? "y" : "x" : horizontal() ? "x" : "y";
      },
      shouldCaptureDrag(event) {
        return pointerType = "pointerType" in event ? event.pointerType : "mouse", !!preview.close || pointerType === "mouse";
      },
      shouldObserveTap: () => !0,
      onMouseDown: () => fling.cancel(),
      onNonMouseDown: () => performance.now() - lastNativeScrollAt <= NATIVE_SCROLL_TAP_GUARD_MS2,
      onStart() {
        cancelMotion(), resetDismiss(), setActive(!0), dragDirection = null;
        let scroller = options.scroller();
        dragStartPosition = horizontal() ? scroller.scrollLeft : scroller.scrollTop;
      },
      onMove(info) {
        if (dragDirection === null) {
          let mainDelta = horizontal() ? Math.abs(info.dx) : Math.abs(info.dy), crossDelta = horizontal() ? Math.abs(info.dy) : Math.abs(info.dx);
          dragDirection = preview.close && crossDelta > mainDelta ? "dismiss" : "scroll";
        }
        if (dragDirection === "dismiss") {
          dragDismiss(horizontal() ? info.dy : info.dx);
          return;
        }
        let scroller = options.scroller();
        horizontal() ? scroller.scrollLeft = dragStartPosition - info.dx : scroller.scrollTop = dragStartPosition - info.dy;
      },
      onEnd(info, event) {
        let dismiss = dragDirection === "dismiss";
        if (dragDirection = null, setActive(!1), event.type === "pointercancel") {
          resetDismiss();
          return;
        }
        if (dismiss) {
          finishDismiss(horizontal() ? info.velocityY : info.velocityX);
          return;
        }
        let scroller = options.scroller(), axis = horizontal() ? "x" : "y";
        fling.start({
          axis,
          scroller,
          initialVelocity: -(horizontal() ? info.velocityX * HORIZONTAL_FLING_VELOCITY_FACTOR : info.velocityY),
          setScrollPosition(position) {
            axis === "x" ? scroller.scrollLeft = position : scroller.scrollTop = position;
          },
          canRun: () => enabled() && scroller.isConnected,
          onStop() {
          }
        });
      },
      onPinchStart() {
        let layout = options.layout();
        return layout ? (cancelMotion(), resetDismiss(), dragDirection = null, pinchStartCrossCount = layout.crossCount, pinchMinimumCrossCount = Math.min(layout.crossCount, previewCrossCountLimits(
          layout,
          preview.previewCache.source.aspectRatio,
          preview.previewCache.source.totalPages
        ).min), batch(() => {
          setActive(!0), setResizeAnchor(previewZoomAnchor(
            layout,
            options.scrollOffset(),
            preview.previewCache.source.totalPages,
            preview.progress.current()
          ));
        }), !0) : !1;
      },
      onPinchMove(info) {
        preview.settings[1]("crossCount", clamp(
          Math.round(pinchStartCrossCount / info.scale),
          pinchMinimumCrossCount,
          MAX_PREVIEW_CROSS_COUNT
        ));
      },
      onPinchEnd() {
        batch(() => {
          setResizeAnchor(null), setActive(!1);
        });
      }
    };
    return createPointerGestureElement(
      () => enabled() ? options.scroller() : null,
      () => pointer
    ), createEffect(on(() => preview.settings[0].crossCount, cancelMotion)), createEffect(() => {
      let scroller = options.scroller();
      if (!scroller || !enabled()) return;
      let stopOnWheel = () => cancelMotion();
      scroller.addEventListener("wheel", stopOnWheel, { passive: !0 }), onCleanup(() => {
        scroller.removeEventListener("wheel", stopOnWheel), cancelMotion(), resetDismiss(), batch(() => {
          setActive(!1), setResizeAnchor(null);
        });
      });
    }), {
      active,
      resizeAnchor,
      cancelMotion,
      reportScroll() {
        !active() && !fling.running() && (lastNativeScrollAt = performance.now());
      }
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-6TPGBNAN.js
  var _tmpl$20 = /* @__PURE__ */ template("<div><div class=ehpeek-preview-scroller>"), GRID_GAP = 8, MAX_TILE_WIDTH = 220, OVERSCAN_GROUPS = 4, NATIVE_SCROLL_SETTLE_MS = 250;
  function PreviewViewport(props) {
    let ctx = useScrollPreviewContext();
    return createComponent(Show, {
      get when() {
        return ctx.settings[0].direction;
      },
      keyed: !0,
      children: (_direction) => createComponent(Viewport, props)
    });
  }
  function Viewport(props) {
    let ctx = useScrollPreviewContext(), source = ctx.previewCache.source, direction = untrack(() => ctx.settings[0].direction), horizontal = direction !== "ttb", rightToLeft = direction === "rtl", initPage = untrack(ctx.currentPage), panel = ctx.refs.panel, pixelScale = useUiPixelScale(), estimatedAspectRatio = layoutAspectRatio(source.aspectRatio), referenceThumbnailCrossSize = medianSize(source.initialPreviewItems.map((item) => {
      let size = layoutThumbnailSize(item);
      return horizontal ? size.height : size.width;
    }), horizontal ? MAX_TILE_WIDTH * estimatedAspectRatio : MAX_TILE_WIDTH), scroller, [layout, setLayout] = createSignal(null), [scrollOffset, setScrollOffset] = createSignal(0), [ready, setReady] = createSignal(!1), [positionBarActive, setPositionBarActive] = createSignal(!1), [nativeScrolling, setNativeScrolling] = createSignal(!1), gestures = createPreviewGestures({
      scroller: () => scroller ?? null,
      panel: () => panel,
      preview: ctx,
      layout,
      scrollOffset
    }), maximumOffset = (layout2) => Math.max(0, layout2.totalMainSize - previewMainViewportSize(layout2)), readScrollOffset = () => {
      let current = layout();
      if (!current) return 0;
      let maximum = maximumOffset(current);
      return clamp(horizontal ? rightToLeft ? maximum - scroller.scrollLeft : scroller.scrollLeft : scroller.scrollTop, 0, maximum);
    }, restoreScrollOffset = () => {
      let current = layout();
      if (!current) return;
      let maximum = maximumOffset(current), offset = clamp(scrollOffset(), 0, maximum);
      horizontal ? scroller.scrollLeft = rightToLeft ? maximum - offset : offset : scroller.scrollTop = offset, setScrollOffset(offset);
    }, scrollToPage = (pageNum) => {
      let current = layout();
      current && (gestures.cancelMotion(), setScrollOffset(clamp(previewPageScrollOffset(current, pageNum, source.totalPages), 0, maximumOffset(current))));
    }, scrollFrame = null, scrollSettleTimer, reportScroll = () => {
      layoutFrame === null && (gestures.reportScroll(), setNativeScrolling(!0), window.clearTimeout(scrollSettleTimer), scrollSettleTimer = window.setTimeout(() => setNativeScrolling(!1), NATIVE_SCROLL_SETTLE_MS), scrollFrame === null && (scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = null, layoutFrame === null && setScrollOffset(untrack(readScrollOffset));
      })));
    }, metadataDirty = !1, layoutFrame = null, updateLayout = (preserveScreenPosition) => {
      if (!ctx.visible()) return;
      let previous = layout(), anchor = previous ? preserveScreenPosition ? previewPageAtCenter(previous, scrollOffset(), source.totalPages) : gestures.resizeAnchor() ?? previewZoomAnchor(previous, scrollOffset(), source.totalPages, ctx.progress.current()) : initPage, screenRatio = 0.5;
      if (previous && preserveScreenPosition) {
        let group = Math.floor((anchor - 1) / previous.crossCount);
        screenRatio = (groupOffsetAt(previous, group) + groupSizeAt(previous, group) / 2 - scrollOffset()) / previewMainViewportSize(previous);
      }
      panel.style.removeProperty("height");
      let next = calculatePreviewLayout({
        width: Math.max(1, scroller.clientWidth),
        height: Math.max(1, scroller.clientHeight),
        horizontal,
        totalImages: source.totalPages,
        pixelScale: pixelScale(),
        gap: GRID_GAP,
        estimatedAspectRatio,
        maxTileWidth: MAX_TILE_WIDTH,
        referenceThumbnailCrossSize,
        crossCountOverride: ctx.settings[0].crossCount,
        maximumCrossCount: horizontal ? Math.min(MAX_PREVIEW_CROSS_COUNT, source.totalPages) : MAX_PREVIEW_CROSS_COUNT,
        item: ctx.previewCache.item
      });
      if (ctx.fitContentHeight()) {
        let contentHeight = horizontal ? next.crossCount * next.tileCrossSize + (next.crossCount - 1) * next.gap : next.totalMainSize, height = Math.min(next.viewportHeight, contentHeight);
        panel.style.height = `${Math.ceil(panel.clientHeight - scroller.clientHeight + height)}px`, next.viewportHeight = height;
      }
      let offset = previewPageScrollOffset(next, anchor, source.totalPages) + (0.5 - screenRatio) * previewMainViewportSize(next);
      metadataDirty = !1, layoutFrame !== null && window.cancelAnimationFrame(layoutFrame), layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null, untrack(restoreScrollOffset), setReady(!0);
      }), batch(() => {
        setLayout(next), setScrollOffset(clamp(offset, 0, maximumOffset(next))), setReady(!1);
      });
    };
    onMount(() => {
      ctx.refs.bindViewport(reference), createEffect(on([ctx.visible, () => ctx.settings[0].crossCount, pixelScale, ctx.fitContentHeight], ([visible], previous) => {
        if (!visible) {
          setReady(!1);
          return;
        }
        updateLayout(previous !== void 0 && !previous[0]);
      })), createEffect(on([ctx.previewCache.version, () => gestures.active() || positionBarActive() || nativeScrolling(), ctx.visible], ([version, interacting, visible], previous) => {
        previous && version !== previous[0] && (metadataDirty = !0), metadataDirty && !interacting && visible && updateLayout(!0);
      })), createEffect(on(scrollOffset, (offset) => {
        layoutFrame === null && ctx.visible() && readScrollOffset() !== offset && restoreScrollOffset();
      }));
      let observer = new ResizeObserver(() => {
        let current = layout();
        current && Math.abs(scroller.clientWidth - current.viewportWidth) <= 1 && Math.abs(scroller.clientHeight - current.viewportHeight) <= 1 || updateLayout(!1);
      });
      observer.observe(scroller), onCleanup(() => {
        observer.disconnect(), window.clearTimeout(scrollSettleTimer), layoutFrame !== null && window.cancelAnimationFrame(layoutFrame), scrollFrame !== null && window.cancelAnimationFrame(scrollFrame), ctx.refs.bindViewport(null);
      });
    });
    let tiles = createMemo(() => {
      let current = layout();
      if (!current) return [];
      let lastGroup = Math.max(0, current.groupSizes.length - 1), first = clamp(groupAtOffset(current, scrollOffset()) - OVERSCAN_GROUPS, 0, lastGroup), last = clamp(groupAtOffset(current, scrollOffset() + previewMainViewportSize(current)) + OVERSCAN_GROUPS, first, lastGroup);
      return previewTilePlacements({
        layout: current,
        firstGroup: first,
        lastGroup: last,
        totalPages: source.totalPages,
        rightToLeft
      });
    }), currentPage = createMemo(() => {
      let current = layout();
      return current ? previewPageAtCenter(current, scrollOffset(), source.totalPages) : initPage;
    }), visiblePages = createMemo(() => {
      let current = layout();
      return current ? previewVisiblePages(current, scrollOffset(), source.totalPages) : null;
    }), reference = {
      currentPage,
      visiblePages,
      crossCount: () => layout()?.crossCount ?? 1,
      crossCountLimits: () => previewCrossCountLimits(layout(), source.aspectRatio, source.totalPages),
      ready,
      scrollToPage
    };
    return (() => {
      var _el$ = _tmpl$20(), _el$2 = _el$.firstChild;
      _el$2.addEventListener("scroll", reportScroll);
      var _ref$ = scroller;
      return typeof _ref$ == "function" ? use(_ref$, _el$2) : scroller = _el$2, _el$2.classList.toggle("ehpeek-preview-scroller--horizontal", !!horizontal), insert(_el$2, createComponent(Show, {
        get when() {
          return layout();
        },
        children: (current) => createComponent(PreviewGrid, {
          get contentSize() {
            return previewContentSize(current());
          },
          get tiles() {
            return tiles();
          },
          get maximumScale() {
            return current().itemScaleLimit;
          }
        })
      })), insert(_el$, createComponent(Show, {
        get when() {
          return layout();
        },
        children: (current) => createComponent(PreviewPositionBar, {
          layout: current,
          scrollOffset,
          rightToLeft,
          scrollTo: (offset) => {
            gestures.cancelMotion(), setScrollOffset(offset);
          },
          setInteracting: setPositionBarActive
        })
      }), null), createRenderEffect((_p$) => {
        var _v$ = `ehpeek-preview-viewport${props.class ? ` ${props.class}` : ""}`, _v$2 = props.style, _v$3 = ctx.close ? horizontal ? "pan-x" : "pan-y" : "pan-x pan-y", _v$4 = ctx.close ? "contain" : "auto";
        return _v$ !== _p$.e && className(_el$, _p$.e = _v$), _p$.t = style(_el$, _v$2, _p$.t), _v$3 !== _p$.a && setStyleProperty(_el$2, "touch-action", _p$.a = _v$3), _v$4 !== _p$.o && setStyleProperty(_el$2, "overscroll-behavior", _p$.o = _v$4), _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0,
        o: void 0
      }), _el$;
    })();
  }

  // ../../../ehpeek/packages/reader/dist/chunk-6EM47HUN.js
  var _tmpl$21 = /* @__PURE__ */ template("<section data-scroll-preview-instance>");
  function DefaultScrollPreview(props) {
    return createComponent(ScrollPreview.Root, mergeProps(props, {
      get children() {
        return [createComponent(ScrollPreview.Toolbar, {}), createComponent(ScrollPreview.Viewport, {})];
      }
    }));
  }
  var ScrollPreview = Object.assign(DefaultScrollPreview, {
    Root: PreviewRoot,
    Toolbar: PreviewToolbar,
    Viewport: PreviewViewport
  });
  function PreviewRoot(props) {
    let previewCache = untrack(() => props.previewCache), decodeCache = untrack(() => props.decodeCache), onResize = untrack(() => props.onResize), onClose = untrack(() => props.onClose), onSelectPage = untrack(() => props.onSelectPage), setRef = untrack(() => props.ref), onError = untrack(() => props.onError) ?? ((error) => console.error("[reader]", error)), visible = () => props.visible, disabled = () => props.disabled, leftHanded = () => props.leftHanded, totalPages = previewCache.source.totalPages;
    if (!Number.isSafeInteger(totalPages) || totalPages < 1)
      throw new RangeError("A Scroll Preview needs a positive, finite number of pages.");
    let publisher = createReadProgressPublisher(), [highlightedPage, setHighlightedPage] = createSignal(normalizeOptionalPage(untrack(() => props.initialProgress), totalPages)), retainedPage = normalizePage(untrack(() => props.initPage), totalPages), [viewport, setViewport] = createSignal(null), currentPage = createMemo(() => viewport()?.currentPage() ?? retainedPage), bindViewport = (next) => {
      next === null && (retainedPage = viewport()?.currentPage() ?? retainedPage), setViewport(next);
    }, loading = createPreviewLoading({
      centeredPageNum: currentPage,
      onLoadError: onError,
      previewCache,
      ready: () => visible() && viewport()?.ready() === !0
    }), panel, progress = {
      current: highlightedPage,
      subscribe: publisher.subscribe,
      setProgress(pageNum) {
        setHighlightedPage(normalizePage(pageNum, totalPages));
      }
    }, scrollToPage = (pageNum) => {
      viewport()?.scrollToPage(normalizePage(pageNum, totalPages));
    }, context = untrack(() => ({
      previewCache,
      decodeCache,
      progress,
      settings: props.settings,
      loading,
      visible,
      disabled,
      leftHanded,
      fitContentHeight: () => props.fitContentHeight ?? !1,
      refs: {
        viewport,
        get panel() {
          return panel;
        },
        bindViewport
      },
      currentPage,
      scrollToPage,
      locateHighlightedPage() {
        let pageNum = highlightedPage();
        pageNum !== null && scrollToPage(pageNum);
      },
      selectPage(pageNum) {
        let next = normalizePage(pageNum, totalPages);
        setHighlightedPage(next), publisher.publish(next), onSelectPage(next);
      },
      resize: onResize ? () => onResize(untrack(currentPage)) : void 0,
      close: onClose ? () => onClose(untrack(currentPage)) : void 0
    }));
    return setRef?.({
      progress,
      currentPage,
      scrollToPage
    }), untrack(() => bindInteractionGate(() => panel, disabled)), onMount(() => {
      let onKeydown = (event) => {
        event.key !== "Escape" || !visible() || disabled() || !context.close || (event.preventDefault(), event.stopImmediatePropagation(), context.close());
      };
      document.addEventListener("keydown", onKeydown, !0), onCleanup(() => document.removeEventListener("keydown", onKeydown, !0));
    }), onCleanup(() => setRef?.(null)), createComponent(ScrollPreviewContextKey.Provider, {
      value: context,
      get children() {
        var _el$ = _tmpl$21(), _ref$ = panel;
        return typeof _ref$ == "function" ? use(_ref$, _el$) : panel = _el$, insert(_el$, () => props.children), createRenderEffect((_p$) => {
          var _v$ = `ehpeek-preview-panel${props.class ? ` ${props.class}` : ""}`, _v$2 = props.style, _v$3 = !props.visible;
          return _v$ !== _p$.e && className(_el$, _p$.e = _v$), _p$.t = style(_el$, _v$2, _p$.t), _v$3 !== _p$.a && (_el$.hidden = _p$.a = _v$3), _p$;
        }, {
          e: void 0,
          t: void 0,
          a: void 0
        }), _el$;
      }
    });
  }
  function normalizePage(pageNum, totalPages) {
    return clamp(Number.isFinite(pageNum) ? Math.round(pageNum) : 1, 1, totalPages);
  }
  function normalizeOptionalPage(pageNum, totalPages) {
    return pageNum == null ? null : normalizePage(pageNum, totalPages);
  }

  // ../../../ehpeek/packages/reader/dist/chunk-5OWZ2GGT.js
  var PreviewDecodeCache = class {
    constructor(byteLimit, itemLimit, maxConcurrent = 3) {
      this.byteLimit = byteLimit, this.itemLimit = itemLimit, this.maxConcurrent = maxConcurrent, this.bytes = 0, this.activeLoads = 0, this.pending = [], this.entries = /* @__PURE__ */ new Map();
    }
    retain(url) {
      let entry = this.ensure(url);
      return entry.pins += 1, this.touch(url, entry), this.prune(), () => {
        let current = this.entries.get(url);
        current === entry && (current.pins = Math.max(0, current.pins - 1), this.prune());
      };
    }
    dispose() {
      for (let entry of this.entries.values())
        entry.image.onload = null, entry.image.onerror = null, entry.image.removeAttribute("src");
      this.entries.clear(), this.pending.length = 0, this.bytes = 0, this.activeLoads = 0;
    }
    ensure(url) {
      let cached = this.entries.get(url);
      if (cached)
        return cached;
      let image = new Image();
      image.decoding = "async";
      let entry = { bytes: 0, image, pins: 0, status: "queued" };
      return this.entries.set(url, entry), this.pending.push(url), this.pump(), entry;
    }
    /** Starts queued loads up to the concurrency limit, newest (last pinned) first. */
    pump() {
      for (; this.activeLoads < this.maxConcurrent && this.pending.length > 0; ) {
        let url = this.pending.pop(), entry = this.entries.get(url);
        if (!entry || entry.status !== "queued")
          continue;
        entry.status = "loading", this.activeLoads += 1;
        let { image } = entry;
        image.onload = () => {
          let bytes = Math.max(1, image.naturalWidth) * Math.max(1, image.naturalHeight) * 4;
          this.bytes += bytes - entry.bytes, entry.bytes = bytes, image.decode().catch(() => {
          }).finally(() => this.finishLoad(entry));
        }, image.onerror = () => {
          this.finishLoad(entry), entry.pins === 0 && this.evict(url, entry);
        }, image.src = url;
      }
    }
    /** Frees the load slot exactly once, then lets pruning/pumping continue. */
    finishLoad(entry) {
      entry.status === "loading" && (entry.status = "done", this.activeLoads = Math.max(0, this.activeLoads - 1), this.prune(), this.pump());
    }
    touch(url, entry) {
      this.entries.delete(url), this.entries.set(url, entry);
    }
    prune() {
      for (; this.entries.size > this.itemLimit || this.bytes > this.byteLimit; ) {
        let removable = Array.from(this.entries).find(([, entry]) => entry.pins === 0);
        if (!removable)
          break;
        this.evict(removable[0], removable[1]);
      }
    }
    evict(url, entry) {
      if (this.entries.get(url) === entry) {
        if (this.entries.delete(url), this.bytes = Math.max(0, this.bytes - entry.bytes), entry.status === "loading")
          this.activeLoads = Math.max(0, this.activeLoads - 1);
        else if (entry.status === "queued") {
          let index = this.pending.lastIndexOf(url);
          index !== -1 && this.pending.splice(index, 1);
        }
        entry.status = "done", entry.image.onload = null, entry.image.onerror = null, entry.image.removeAttribute("src"), this.pump();
      }
    }
  };

  // ../../node_modules/.pnpm/solid-js@1.9.21/node_modules/solid-js/store/dist/store.js
  var $RAW = /* @__PURE__ */ Symbol("store-raw"), $NODE = /* @__PURE__ */ Symbol("store-node"), $HAS = /* @__PURE__ */ Symbol("store-has"), $SELF = /* @__PURE__ */ Symbol("store-self");
  function wrap$1(value) {
    let p = value[$PROXY];
    if (!p && (Object.defineProperty(value, $PROXY, {
      value: p = new Proxy(value, proxyTraps$1)
    }), !Array.isArray(value))) {
      let keys = Object.keys(value), desc = Object.getOwnPropertyDescriptors(value), proto = Object.getPrototypeOf(value), isClass = proto !== null && value !== null && typeof value == "object" && !Array.isArray(value) && proto !== Object.prototype;
      if (isClass) {
        let descriptors = Object.getOwnPropertyDescriptors(proto);
        keys.push(...Object.keys(descriptors)), Object.assign(desc, descriptors);
      }
      for (let i = 0, l = keys.length; i < l; i++) {
        let prop = keys[i];
        isClass && prop === "constructor" || desc[prop].get && Object.defineProperty(value, prop, {
          configurable: !0,
          enumerable: desc[prop].enumerable,
          get: desc[prop].get.bind(p)
        });
      }
    }
    return p;
  }
  function isWrappable(obj) {
    let proto;
    return obj != null && typeof obj == "object" && (obj[$PROXY] || !(proto = Object.getPrototypeOf(obj)) || proto === Object.prototype || Array.isArray(obj));
  }
  function unwrap(item, set = /* @__PURE__ */ new Set()) {
    let result, unwrapped, v, prop;
    if (result = item != null && item[$RAW]) return result;
    if (!isWrappable(item) || set.has(item)) return item;
    if (Array.isArray(item)) {
      Object.isFrozen(item) ? item = item.slice(0) : set.add(item);
      for (let i = 0, l = item.length; i < l; i++)
        v = item[i], (unwrapped = unwrap(v, set)) !== v && (item[i] = unwrapped);
    } else {
      Object.isFrozen(item) ? item = Object.assign({}, item) : set.add(item);
      let keys = Object.keys(item), desc = Object.getOwnPropertyDescriptors(item);
      for (let i = 0, l = keys.length; i < l; i++)
        prop = keys[i], !desc[prop].get && (v = item[prop], (unwrapped = unwrap(v, set)) !== v && (item[prop] = unwrapped));
    }
    return item;
  }
  function getNodes(target, symbol) {
    let nodes = target[symbol];
    return nodes || Object.defineProperty(target, symbol, {
      value: nodes = /* @__PURE__ */ Object.create(null)
    }), nodes;
  }
  function getNode(nodes, property, value) {
    if (nodes[property]) return nodes[property];
    let [s, set] = createSignal(value, {
      equals: !1,
      internal: !0
    });
    return s.$ = set, nodes[property] = s;
  }
  function proxyDescriptor$1(target, property) {
    let desc = Reflect.getOwnPropertyDescriptor(target, property);
    return !desc || desc.get || !desc.configurable || property === $PROXY || property === $NODE || (delete desc.value, delete desc.writable, desc.get = () => target[$PROXY][property]), desc;
  }
  function trackSelf(target) {
    getListener() && getNode(getNodes(target, $NODE), $SELF)();
  }
  function ownKeys(target) {
    return trackSelf(target), Reflect.ownKeys(target);
  }
  var proxyTraps$1 = {
    get(target, property, receiver) {
      if (property === $RAW) return target;
      if (property === $PROXY) return receiver;
      if (property === $TRACK)
        return trackSelf(target), receiver;
      let nodes = getNodes(target, $NODE), tracked = nodes[property], value = tracked ? tracked() : target[property];
      if (property === $NODE || property === $HAS || property === "__proto__") return value;
      if (!tracked) {
        let desc = Object.getOwnPropertyDescriptor(target, property);
        getListener() && (typeof value != "function" || Object.prototype.hasOwnProperty.call(target, property)) && !(desc && desc.get) && (value = getNode(nodes, property, value)());
      }
      return isWrappable(value) ? wrap$1(value) : value;
    },
    has(target, property) {
      return property === $RAW || property === $PROXY || property === $TRACK || property === $NODE || property === $HAS || property === "__proto__" ? !0 : (getListener() && getNode(getNodes(target, $HAS), property)(), property in target);
    },
    set() {
      return !0;
    },
    deleteProperty() {
      return !0;
    },
    ownKeys,
    getOwnPropertyDescriptor: proxyDescriptor$1
  };
  function setProperty(state, property, value, deleting = !1) {
    if (property === "__proto__" || !deleting && state[property] === value) return;
    let prev = state[property], len = state.length;
    value === void 0 ? (delete state[property], state[$HAS] && state[$HAS][property] && prev !== void 0 && state[$HAS][property].$()) : (state[property] = value, state[$HAS] && state[$HAS][property] && prev === void 0 && state[$HAS][property].$());
    let nodes = getNodes(state, $NODE), node;
    if ((node = getNode(nodes, property, prev)) && node.$(() => value), Array.isArray(state) && state.length !== len) {
      for (let i = state.length; i < len; i++) (node = nodes[i]) && node.$();
      (node = getNode(nodes, "length", len)) && node.$(state.length);
    }
    (node = nodes[$SELF]) && node.$();
  }
  function mergeStoreNode(state, value) {
    let keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) {
      let key = keys[i];
      isUnsafeKey$1(key) || setProperty(state, key, value[key]);
    }
  }
  function isUnsafeKey$1(property) {
    return property === "__proto__" || property === "constructor" || property === "prototype";
  }
  function updateArray(current, next) {
    if (typeof next == "function" && (next = next(current)), next = unwrap(next), Array.isArray(next)) {
      if (current === next) return;
      let i = 0, len = next.length;
      for (; i < len; i++) {
        let value = next[i];
        current[i] !== value && setProperty(current, i, value);
      }
      setProperty(current, "length", len);
    } else mergeStoreNode(current, next);
  }
  function updatePath(current, path, traversed = []) {
    let part, prev = current;
    if (path.length > 1) {
      part = path.shift();
      let partType = typeof part, isArray = Array.isArray(current);
      if (partType === "string" && (part === "__proto__" || path.length > 1 && isUnsafeKey$1(part)))
        return;
      if (Array.isArray(part)) {
        for (let i = 0; i < part.length; i++)
          updatePath(current, [part[i]].concat(path), traversed);
        return;
      } else if (isArray && partType === "function") {
        for (let i = 0; i < current.length; i++)
          part(current[i], i) && updatePath(current, [i].concat(path), traversed);
        return;
      } else if (isArray && partType === "object") {
        let {
          from = 0,
          to = current.length - 1,
          by = 1
        } = part;
        for (let i = from; i <= to; i += by)
          updatePath(current, [i].concat(path), traversed);
        return;
      } else if (path.length > 1) {
        updatePath(current[part], path, [part].concat(traversed));
        return;
      }
      prev = current[part], traversed = [part].concat(traversed);
    }
    let value = path[0];
    typeof value == "function" && (value = value(prev, traversed), value === prev) || part === void 0 && value == null || (value = unwrap(value), part === void 0 || isWrappable(prev) && isWrappable(value) && !Array.isArray(value) ? mergeStoreNode(prev, value) : setProperty(current, part, value));
  }
  function createStore(...[store, options]) {
    let unwrappedStore = unwrap(store || {}), isArray = Array.isArray(unwrappedStore), wrappedStore = wrap$1(unwrappedStore);
    function setStore(...args) {
      batch(() => {
        isArray && args.length === 1 ? updateArray(unwrappedStore, args[0]) : updatePath(unwrappedStore, args);
      });
    }
    return [wrappedStore, setStore];
  }

  // ../../../ehpeek/packages/reader/dist/chunk-OA2ZFJ2O.js
  var _tmpl$30 = /* @__PURE__ */ template("<div class=ehpeek-preview-host data-embedded=false>"), _tmpl$212 = /* @__PURE__ */ template("<div class=ehpeek-preview-host data-embedded=true>"), _tmpl$38 = /* @__PURE__ */ template("<div class=ehpeek-preview-launcher>");
  function ReadingPreview(props) {
    let texts = useReaderTexts(), cache = untrack(() => props.previewCache), embeddedDisabled = () => props.disabled || props.embeddedDisabled, decodeCache = new PreviewDecodeCache(64 * 1024 * 1024, 160);
    onCleanup(() => decodeCache.dispose());
    let [embedded, setEmbedded] = createSignal(null), [overlay, setOverlay] = createSignal(null), [embeddedSettings, setEmbeddedSettings] = createStore({
      direction: untrack(() => props.embeddedDirection),
      crossCount: null
    }), [overlaySettings, setOverlaySettings] = createStore({
      direction: untrack(() => props.readDirection),
      crossCount: null
    });
    createEffect(on(() => props.embeddedDirection, (next) => setEmbeddedSettings("direction", next))), createEffect(on(() => props.readDirection, (next) => setOverlaySettings("direction", next))), createEffect(on(() => embeddedSettings.direction, (next) => props.onEmbeddedDirectionChange(next), {
      defer: !0
    })), createEffect(on(() => overlaySettings.direction, (next) => props.onReadDirectionChange(next), {
      defer: !0
    }));
    let [highlightedPage, setHighlightedPage] = createSignal(untrack(() => props.initialProgress ?? null)), publisher = createReadProgressPublisher(), progress = {
      current: highlightedPage,
      subscribe: publisher.subscribe,
      setProgress(pageNum) {
        setHighlightedPage(pageNum), embedded()?.progress.setProgress(pageNum), overlay()?.progress.setProgress(pageNum), props.openState || embedded()?.scrollToPage(pageNum);
      }
    }, selectPage = (pageNum) => {
      progress.setProgress(pageNum), publisher.publish(pageNum), props.onSelectPage(pageNum);
    };
    untrack(() => props.progressRef(progress)), onCleanup(() => props.progressRef(null)), createEffect(on([() => props.openState, embedded, overlay], ([view, inline, full]) => {
      if (view) (view.mode === "embedded" ? inline : full)?.scrollToPage(view.pageNum);
      else {
        let page = highlightedPage();
        page !== null && inline?.scrollToPage(page);
      }
    })), createEffect(() => {
      let view = props.openState, active = view?.mode === "embedded" ? embedded() : overlay();
      view && active && props.onReturnPageChange(active.currentPage());
    }), onMount(() => {
      let onKeydown = (event) => {
        event.key !== "Escape" || props.disabled || props.embeddedDisabled || props.openState?.mode !== "embedded" || (event.preventDefault(), event.stopImmediatePropagation(), props.onClose(embedded()?.currentPage() ?? props.openState.pageNum));
      };
      document.addEventListener("keydown", onKeydown, !0), onCleanup(() => document.removeEventListener("keydown", onKeydown, !0));
    });
    function OverlayPreview() {
      let initPage = untrack(() => props.openState.pageNum), host;
      return onCleanup(lockPageScroll()), onMount(() => {
        let horizontal = untrack(() => overlaySettings.direction !== "ttb"), animation = host.animate([{
          opacity: 0.72,
          transform: horizontal ? "translate3d(0, -32px, 0) scale(0.99)" : "translate3d(32px, 0, 0) scale(0.99)"
        }, {
          opacity: 1,
          transform: "translate3d(0, 0, 0) scale(1)"
        }], {
          duration: 120,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)"
        });
        animation.finished.catch(() => {
        }), onCleanup(() => animation.cancel());
      }), (() => {
        var _el$ = _tmpl$30(), _ref$ = host;
        return typeof _ref$ == "function" ? use(_ref$, _el$) : host = _el$, insert(_el$, createComponent(ScrollPreview, {
          previewCache: cache,
          decodeCache,
          settings: [overlaySettings, setOverlaySettings],
          initPage,
          get initialProgress() {
            return highlightedPage();
          },
          visible: !0,
          get disabled() {
            return props.disabled;
          },
          get leftHanded() {
            return props.leftHandedControls();
          },
          ref: setOverlay,
          onSelectPage: selectPage,
          get onClose() {
            return props.onClose;
          },
          get onError() {
            return props.onLoadError;
          }
        })), _el$;
      })();
    }
    return [createComponent(Show, {
      get when() {
        return props.replaceOriginalPreview;
      },
      get fallback() {
        return (() => {
          var _el$3 = _tmpl$38();
          return use((element) => bindInteractionGate(() => element, embeddedDisabled), _el$3), insert(_el$3, createComponent(LauncherButton, {
            icon: "grid",
            get label() {
              return texts.gallery.scrollPreview;
            },
            onClick: () => props.onOpenOverlay(highlightedPage() ?? 1)
          })), _el$3;
        })();
      },
      get children() {
        var _el$2 = _tmpl$212();
        return insert(_el$2, createComponent(ScrollPreview, {
          previewCache: cache,
          decodeCache,
          settings: [embeddedSettings, setEmbeddedSettings],
          get initPage() {
            return highlightedPage() ?? 1;
          },
          get initialProgress() {
            return highlightedPage();
          },
          visible: !0,
          get disabled() {
            return embeddedDisabled();
          },
          get leftHanded() {
            return props.leftHandedControls();
          },
          get fitContentHeight() {
            return !props.fillEmbeddedContainer();
          },
          ref: setEmbedded,
          onSelectPage: selectPage,
          get onResize() {
            return props.onOpenOverlay;
          },
          get onError() {
            return props.onLoadError;
          }
        })), _el$2;
      }
    }), createComponent(Show, {
      get when() {
        return props.openState?.mode === "overlay";
      },
      get children() {
        return createComponent(OverlayPortal, {
          get children() {
            return createComponent(OverlayPreview, {});
          }
        });
      }
    })];
  }

  // ../../../ehpeek/packages/reader/dist/chunk-TFGZUXXP.js
  var BATCH_SIZE = 40;
  function createPreviewCache(source) {
    let items = new Map(
      source.initialPreviewItems.map((item) => [item.pageNum, item])
    ), [version, setVersion] = createSignal(0), controller = new AbortController(), pending = /* @__PURE__ */ new Map(), maxBatch = Math.max(0, Math.ceil(source.totalPages / BATCH_SIZE) - 1);
    return {
      source,
      maxBatch,
      batchForPage: (page) => clamp(Math.floor((page - 1) / BATCH_SIZE), 0, maxBatch),
      pageForBatch: (index) => index * BATCH_SIZE + 1,
      version,
      item: (page) => (version(), items.get(page) ?? null),
      load: (index) => {
        let existing = pending.get(index);
        if (existing) return existing;
        let pages = Array.from(
          {
            length: Math.min(BATCH_SIZE, source.totalPages - index * BATCH_SIZE)
          },
          (_, offset) => index * BATCH_SIZE + offset + 1
        ).filter((page) => !items.has(page));
        if (pages.length === 0) return Promise.resolve();
        let request = source.getPreviewItems(pages, controller.signal).then((incoming) => {
          if (!controller.signal.aborted) {
            for (let item of incoming) items.set(item.pageNum, item);
            setVersion((v) => v + 1);
          }
        }).finally(() => pending.delete(index));
        return pending.set(index, request), request;
      },
      dispose: () => controller.abort()
    };
  }

  // ../../../ehpeek/packages/reader/dist/chunk-EMRZMIBK.js
  var theme_default = `.ehpeek-ui-root,
.ehpeek-ui-theme {
  --ehpeek-ui-font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  --color-site-page: #34353b;
  --color-site-surface: #4f535b;
  --color-site-elevated: #3f4249;
  --color-site-text: #f1f1f1;
  --color-site-accent: #f0b35a;
  --color-site-border: #8d7454;
  --color-background: var(--color-site-page);
  --color-surface: var(--color-site-surface);
  --color-elevated: var(--color-site-elevated);
  --color-text: var(--color-site-text);
  --color-accent: var(--color-site-accent);
  --color-danger: #ffb2a7;
  --color-state-on: #4ec46a;
  --color-state-off: #8c8f96;
  --color-shadow: #000000;
  --color-icon-button-text: var(--color-site-text);
  --color-icon-button-hover: var(--color-site-item-hover);

  --color-muted: color-mix(in srgb, var(--color-text) 72%, transparent);
  --color-border: var(--color-site-border);
  --color-track: color-mix(in srgb, var(--color-text) 34%, var(--color-background));
  --color-danger-soft: color-mix(in srgb, var(--color-danger) 12%, transparent);
  --color-danger-border: color-mix(in srgb, var(--color-danger) 64%, transparent);
  --color-control: color-mix(in srgb, var(--color-elevated) 88%, transparent);
  --color-badge: color-mix(in srgb, var(--color-background) 34%, transparent);
  --color-shadow-panel: color-mix(in srgb, var(--color-shadow) 32%, transparent);
  --color-shadow-elevated: color-mix(in srgb, var(--color-shadow) 38%, transparent);
  --color-shadow-control: color-mix(in srgb, var(--color-shadow) 40%, transparent);
  --color-shadow-floating: color-mix(in srgb, var(--color-shadow) 42%, transparent);

  --color-site-accent-hover: color-mix(in srgb, var(--color-site-accent) 12%, transparent);
  --color-site-border-subtle: color-mix(in srgb, var(--color-site-border) 16%, transparent);
  --color-site-item-hover: color-mix(in srgb, var(--color-site-text) 8%, transparent);
  --color-loading: color-mix(
    in srgb,
    color-mix(in srgb, var(--color-site-elevated) 80%, var(--color-site-surface)) 92%,
    transparent
  );
  --color-site-swipe-background: color-mix(in srgb, var(--color-site-elevated) 94%, transparent);
  --color-site-swipe-border: color-mix(in srgb, var(--color-site-border) 38%, transparent);
}

.ehpeek-ui-root [data-ui-dialog="reader"] {
  --color-dialog-background: var(--color-background);
  --color-dialog-border: var(--color-border);
  --color-dialog-divider: var(--color-border);
  --color-dialog-text: var(--color-text);
  --color-icon-button-text: var(--color-text);
  --color-icon-button-hover: var(--color-badge);
}

.ehpeek-ui-root [data-ui-dialog="site"] {
  --color-dialog-background: var(--color-site-elevated);
  --color-dialog-border: var(--color-site-border);
  --color-dialog-divider: var(--color-site-border-subtle);
  --color-dialog-text: var(--color-site-text);
  --color-icon-button-text: var(--color-site-text);
  --color-icon-button-hover: var(--color-site-item-hover);
}

#ehpeek-reader {
  --color-reader-background: #070707;
  --color-reader-surface: #151515;
  --color-reader-elevated: #232323;
  --color-reader-text: #f3f3f3;
  --color-reader-accent: #4da3ff;
  --color-reader-border: color-mix(in srgb, var(--color-reader-text) 18%, transparent);
  --color-reader-muted: color-mix(in srgb, var(--color-reader-text) 72%, transparent);
  --color-reader-scrollbar: color-mix(in srgb, var(--color-reader-text) 56%, transparent);
  --color-background: var(--color-reader-background);
  --color-surface: var(--color-reader-surface);
  --color-elevated: var(--color-reader-elevated);
  --color-text: var(--color-reader-text);
  --color-accent: var(--color-reader-accent);
  --color-border: color-mix(in srgb, var(--color-text) 18%, transparent);
  --color-muted: color-mix(in srgb, var(--color-text) 72%, transparent);
  --color-track: color-mix(in srgb, var(--color-text) 34%, var(--color-background));
  --color-control: color-mix(in srgb, var(--color-elevated) 88%, transparent);
  --color-badge: color-mix(in srgb, var(--color-background) 34%, transparent);
}
`, reader_default = `#ehpeek-reader,
#ehpeek-reader * {
  box-sizing: border-box;
}

#ehpeek-reader[data-navigation-mode="paged"][data-page-layout="double"]:not([data-read-direction="ttb"])
  .ehpeek-page {
  width: calc(50% - 1.5px);
  flex: 0 0 calc(50% - 1.5px);
}

.ehpeek-button {
  justify-content: center;
  border-width: 1px;
  border-color: var(--color-border);
  border-radius: var(--ui-radius-md);
  background-color: var(--color-control);
  color: var(--color-text);
  cursor: pointer;
}

.ehpeek-button--control {
  display: inline-flex;
  min-width: var(--ui-hit-size-md);
  height: var(--ui-hit-size-md);
  align-items: center;
  padding: 0 var(--ui-space-md);
  font-family: var(--ehpeek-ui-font-sans);
  font-size: var(--ui-font-size-md);
  font-weight: 700;
  line-height: 0.25rem;
}

.ehpeek-button--option {
  display: flex;
  width: 100%;
  min-height: var(--ui-hit-size-lg);
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ui-space-xs);
  padding: var(--ui-space-md) var(--ui-space-lg);
  text-align: left;
}

.ehpeek-button:disabled {
  opacity: 0.4;
  cursor: default;
}

.ehpeek-icon-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-width: 0;
  cursor: pointer;
}

.ehpeek-icon-action--sm {
  width: var(--ui-control-size-sm);
  height: var(--ui-control-size-sm);
}

.ehpeek-icon-action--md {
  width: var(--ui-control-size-md);
  height: var(--ui-control-size-md);
}

.ehpeek-icon-action--xl {
  width: var(--ui-control-size-xl);
  height: var(--ui-control-size-xl);
}

.ehpeek-icon-action--ghost {
  border-radius: var(--ui-radius-md);
  background-color: transparent;
  color: var(--color-icon-button-text);
}

.ehpeek-icon-action--subtle {
  border-radius: var(--ui-radius-md);
  background-color: transparent;
  color: var(--color-site-text);
  font-family: var(--ehpeek-ui-font-sans);
  font-size: var(--ui-font-size-sm);
  font-weight: 700;
  line-height: 0.25rem;
  opacity: 0.9;
  transition: opacity 160ms, background-color 160ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

.ehpeek-icon-action--subtle:focus-visible {
  opacity: 1;
}

.ehpeek-icon-action--surface {
  border-radius: var(--ui-radius-sm);
  background-color: var(--color-site-surface);
  color: var(--color-site-text);
}

.ehpeek-icon-action--surface:enabled:active {
  transform: scale(0.96);
}

html[data-reader-pointer="mouse"] .ehpeek-button--option:hover {
  background-color: var(--color-badge);
}

html[data-reader-pointer="mouse"] .ehpeek-icon-action--ghost:hover {
  background-color: var(--color-icon-button-hover);
}

html[data-reader-pointer="mouse"] .ehpeek-icon-action--subtle:hover {
  opacity: 1;
  background-color: var(--color-site-page);
}

.ehpeek-icon-action:disabled {
  opacity: 0.4;
  cursor: default;
}

.ehpeek-icon-action--ghost:disabled {
  opacity: 0.35;
}

html[data-reader-pointer="mouse"] .ehpeek-icon-action--ghost:disabled:hover {
  background-color: transparent;
}

.ehpeek-icon {
  display: block;
  flex: none;
}

.ehpeek-debug-overlay {
  all: initial;
  position: fixed;
  right: 8px;
  bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  left: 8px;
  z-index: 2147483647;
  box-sizing: border-box;
  max-height: 60dvh;
  overflow: auto;
  padding: 8px;
  border: 2px solid #ffcc00;
  border-radius: 4px;
  background: rgb(0 0 0 / 0.9);
  color: #fff;
  pointer-events: none;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font: 11px/1.35 ui-monospace, SFMono-Regular, Menlo, monospace;
  text-align: left;
  -webkit-text-size-adjust: none;
}

.ehpeek-launcher-button {
  display: inline-flex;
  min-height: var(--ui-control-size-xs);
  align-items: center;
  justify-content: center;
  gap: var(--ui-space-sm);
  padding-left: var(--ui-space-md);
  padding-right: var(--ui-space-md);
  border-width: 0;
  border-radius: var(--ui-radius-xl);
  background-color: var(--color-site-surface);
  color: var(--color-site-text);
  font-family: var(--ehpeek-ui-font-sans);
  font-size: var(--ui-font-size-sm);
  font-weight: 700;
  cursor: pointer;
  transition: background-color 120ms, transform 120ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

html[data-reader-pointer="mouse"] .ehpeek-launcher-button:hover {
  background-color: var(--color-site-item-hover);
}

.ehpeek-launcher-button:active {
  transform: scale(0.98);
}

.ehpeek-popover {
  z-index: 2100;
  overflow: hidden;
  border-width: 1px;
  border-color: var(--color-site-border);
  border-radius: var(--ui-radius-sm);
  background-color: var(--color-site-elevated);
  box-shadow: 0 8px 24px var(--color-shadow-elevated);
}

.ehpeek-dialog {
  position: fixed;
  inset: 0;
  z-index: 2400;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: var(--ui-space-lg);
  background-color: rgb(0 0 0 / 0.65);
  pointer-events: auto;
  font-family: var(--ehpeek-ui-font-sans);
}

.ehpeek-dialog__panel {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  max-height: min(calc(var(--ui-control-size-xl) * 12.75), calc(100dvh - var(--ui-space-lg) - var(--ui-space-lg)));
  flex-direction: column;
  overflow: hidden;
  border-width: 1px;
  border-color: var(--color-dialog-border);
  border-radius: var(--ui-radius-lg);
  background-color: var(--color-dialog-background);
  color: var(--color-dialog-text);
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
}

.ehpeek-dialog__panel--md {
  max-width: calc(var(--ui-control-size-xl) * 7.5);
}

.ehpeek-dialog__panel--lg {
  max-width: calc(var(--ui-control-size-xl) * 9.25);
}

.ehpeek-dialog__header {
  box-sizing: border-box;
  display: flex;
  min-height: var(--ui-control-size-lg);
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: var(--ui-space-md);
  padding: var(--ui-space-sm) var(--ui-space-sm) var(--ui-space-sm) var(--ui-space-lg);
  border-width: 0;
  border-bottom-width: 1px;
  border-bottom-color: var(--color-dialog-divider);
}

.ehpeek-dialog__title {
  margin: 0;
  font-size: var(--ui-font-size-lg);
  font-weight: 700;
}

.ehpeek-dialog__close {
  flex: none;
}

.ehpeek-dialog__body {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: var(--ui-space-lg);
}

.ehpeek-dialog__body > :last-child {
  border-bottom-width: 0 !important;
}

.ehpeek-position-bar {
  position: absolute;
  z-index: 2;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}

.ehpeek-position-bar[data-position="fixed"] {
  position: fixed;
}

.ehpeek-position-bar__track {
  position: absolute;
  background-color: var(--color-reader-border, var(--color-border));
}

.ehpeek-position-bar[data-track-visible="false"] .ehpeek-position-bar__track {
  background-color: transparent;
}

.ehpeek-position-bar__thumb {
  position: absolute;
  display: flex;
  cursor: default;
}

.ehpeek-position-bar[data-draggable="true"] .ehpeek-position-bar__thumb {
  cursor: grab;
}

.ehpeek-position-bar[data-draggable="true"] .ehpeek-position-bar__thumb:active {
  cursor: grabbing;
}

.ehpeek-position-bar__fill {
  display: block;
  background-color: var(--color-reader-scrollbar, var(--color-muted));
  box-shadow: 0 2px 10px var(--color-shadow-control);
}

/* UI scale changes the interaction surface, not the visual weight of the bar. */
.ehpeek-position-bar[data-axis="horizontal"] {
  inset: auto 0 0;
  height: var(--ui-space-xl);
}

.ehpeek-position-bar[data-axis="horizontal"] .ehpeek-position-bar__track {
  inset: auto 0 4px;
  height: 6px;
}

.ehpeek-position-bar[data-axis="horizontal"] .ehpeek-position-bar__thumb {
  bottom: 0;
  height: var(--ui-space-xl);
  align-items: flex-end;
}

.ehpeek-position-bar[data-axis="horizontal"] .ehpeek-position-bar__fill {
  width: 100%;
  height: 24px;
  border-radius: 0.375rem 0.375rem 0 0;
}

.ehpeek-position-bar[data-axis="horizontal"][data-thickness="narrow"] .ehpeek-position-bar__fill {
  height: 8px;
}

.ehpeek-position-bar[data-axis="vertical"] {
  --ehpeek-position-bar-thumb-min: calc(var(--ui-control-size-md) * 1.5);
  --ehpeek-position-bar-hit-width: var(--ui-space-xl);
  --ehpeek-position-bar-fill-width: 24px;
  inset: 0 0 0 auto;
  width: var(--ehpeek-position-bar-hit-width);
  opacity: 1;
  transition: width 160ms, opacity 160ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

.ehpeek-position-bar[data-axis="vertical"][data-expanded="true"] {
  --ehpeek-position-bar-hit-width: var(--ui-hit-size-sm);
  --ehpeek-position-bar-fill-width: 32px;
}

.ehpeek-position-bar[data-axis="vertical"][data-thickness="narrow"] {
  --ehpeek-position-bar-fill-width: 8px;
}

.ehpeek-position-bar[data-axis="vertical"][data-thickness="narrow"][data-expanded="true"] {
  --ehpeek-position-bar-fill-width: 16px;
}

.ehpeek-position-bar[data-visible="false"] {
  opacity: 0;
  pointer-events: none;
}

.ehpeek-position-bar[data-axis="vertical"] .ehpeek-position-bar__track {
  inset: 0 4px 0 auto;
  width: 6px;
}

.ehpeek-position-bar[data-axis="vertical"] .ehpeek-position-bar__thumb {
  right: 0;
  width: var(--ehpeek-position-bar-hit-width);
  align-items: center;
  justify-content: flex-end;
  transition: width 160ms, height 160ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

.ehpeek-position-bar[data-axis="vertical"] .ehpeek-position-bar__fill {
  width: var(--ehpeek-position-bar-fill-width);
  height: 100%;
  border-radius: 0.375rem 0 0 0.375rem;
  transition: width 160ms, opacity 160ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

.ehpeek-progress-bar {
  --progress-bar-fill: 0%;
  --progress-bar-track-direction: to right;
  width: 100%;
  height: 2.4em;
  margin: 0;
  padding: 0 0.6em;
  background-color: transparent;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-appearance: none;
  appearance: none;
  accent-color: var(--color-text);
}

.ehpeek-progress-bar:active {
  cursor: grabbing;
}

.ehpeek-progress-bar::-webkit-slider-runnable-track {
  height: 0.4em;
  border-radius: 9999px;
  background: linear-gradient(
    var(--progress-bar-track-direction),
    var(--color-accent) 0 var(--progress-bar-fill),
    var(--color-track) var(--progress-bar-fill) 100%
  );
}

.ehpeek-progress-bar::-webkit-slider-thumb {
  width: 1.4em;
  height: 1.4em;
  margin-top: -0.5em;
  border: 2px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-text);
  box-shadow: 0 2px 10px var(--color-shadow-control);
  appearance: none;
  -webkit-appearance: none;
}

.ehpeek-progress-bar::-moz-range-track,
.ehpeek-progress-bar::-moz-range-progress {
  height: 0.4em;
  border-radius: 9999px;
}

.ehpeek-progress-bar::-moz-range-track {
  background: var(--color-track);
}

.ehpeek-progress-bar::-moz-range-progress {
  background: var(--color-accent);
}

.ehpeek-progress-bar::-moz-range-thumb {
  width: 1.4em;
  height: 1.4em;
  border: 2px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-text);
  box-shadow: 0 2px 10px var(--color-shadow-control);
}

.ehpeek-swipe-indicator {
  position: fixed;
  top: 50%;
  z-index: 2100;
  display: flex;
  width: 42px;
  height: 108px;
  align-items: center;
  justify-content: center;
  border-width: 1px;
  border-color: var(--color-site-swipe-border);
  border-radius: 9999px;
  background-color: var(--color-site-swipe-background);
  color: var(--color-site-text);
  box-shadow: 0 6px 20px var(--color-shadow-floating);
  pointer-events: none;
  -webkit-user-select: none;
  user-select: none;
  backdrop-filter: blur(8px);
  transition: opacity 120ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* Reader layout and controls. State selectors belong to the component that owns them. */
.ehpeek-reading-view,
.ehpeek-reader-header,
.ehpeek-reader-tools {
  display: contents;
}
.ehpeek-reader-panel { z-index: 900; }
.ehpeek-reader {
  position: fixed;
  inset: 0;
  z-index: 2200;
  overflow: hidden;
  background: var(--color-reader-background);
  color: var(--color-reader-text);
  font-family: var(--ehpeek-ui-font-sans);
  font-size: var(--ui-font-size-sm);
  line-height: 1.4;
}
.ehpeek-reader-canvas { position: fixed; inset: 0; z-index: 1; }
.ehpeek-reader-toolbar {
  position: fixed;
  top: calc(10px + env(safe-area-inset-top, 0px));
  right: max(8px, env(safe-area-inset-right, 0px));
  z-index: 3;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}
.ehpeek-reader-toolbar-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--ui-space-md);
  pointer-events: auto;
}
.ehpeek-reader-toolbar-controls[hidden] { display: none; }
.ehpeek-reader-toolbar-row,
.ehpeek-reader-toolbar-more {
  display: flex;
  gap: var(--ui-space-md);
}
.ehpeek-reader-toolbar-more {
  width: calc(var(--ui-control-size-lg) * 4 + var(--ui-space-md) * 4);
  flex-wrap: wrap;
}
.ehpeek-reader-toolbar-button {
  width: var(--ui-control-size-lg) !important;
  min-width: 0 !important;
  padding-inline: var(--ui-space-sm) !important;
  flex: none;
}
.ehpeek-reader-floating-toolbar {
  position: fixed;
  right: max(12px, env(safe-area-inset-right, 0px));
  bottom: calc(var(--ui-control-size-lg) * 2 + var(--ui-font-size-lg) * 2.4 + env(safe-area-inset-bottom, 0px));
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: var(--ui-space-sm);
  transition: opacity 160ms ease-in-out, transform 160ms ease-in-out, visibility 160ms;
}
.ehpeek-reader-floating-chapters,
.ehpeek-reader-floating-actions { display: flex; flex-direction: column; gap: var(--ui-space-sm); }
.ehpeek-reader-floating-button {
  width: calc(var(--ui-control-size-lg) * 2) !important;
  min-width: var(--ui-control-size-lg) !important;
  height: var(--ui-control-size-lg) !important;
  padding-inline: 0;
  opacity: 0.85;
  transition: opacity 160ms;
}
.ehpeek-reader-floating-button:focus-visible,
html[data-reader-pointer="mouse"] .ehpeek-reader-floating-button:enabled:hover { opacity: 1; }
.ehpeek-reader-floating-button:disabled { opacity: 0.4; }
.ehpeek-reader-progress {
  position: fixed;
  right: max(12px, env(safe-area-inset-right, 0px));
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  left: max(12px, env(safe-area-inset-left, 0px));
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 0;
  transition: opacity 160ms ease-in-out, transform 160ms ease-in-out, visibility 160ms;
}
.ehpeek-reader-progress-input { font-size: var(--ui-font-size-lg); }
.ehpeek-reader-floating-toolbar[data-open="false"],
.ehpeek-reader-progress[data-open="false"] {
  opacity: 0;
  transform: translateY(calc(100% + 16px));
  pointer-events: none;
  /* Stop iOS Safari repainting the still-composited (blue) progress track while
     it is hidden — a page turn updates the value and would otherwise flash a
     thin accent line at the bottom safe-area edge. */
  visibility: hidden;
}
.ehpeek-reader-page-number,
.ehpeek-reader-fullscreen-status {
  position: fixed;
  top: calc(10px + env(safe-area-inset-top, 0px));
  left: max(8px, env(safe-area-inset-left, 0px));
  z-index: 3;
  padding: var(--ui-space-xs) var(--ui-space-md);
  border-radius: var(--ui-radius-md);
  background: var(--color-badge);
  color: var(--color-text);
  font: 600 var(--ui-font-size-md)/1.4 var(--ehpeek-ui-font-sans);
  white-space: nowrap;
  pointer-events: none;
}
.ehpeek-reader-page-number {
  right: auto;
  display: flex;
  align-items: center;
  gap: var(--ui-space-xs);
  min-width: 0;
  max-width: calc(100vw - 20px);
  text-align: left;
}
.ehpeek-reader-chapter-title {
  overflow: hidden;
  max-width: min(44vw, 260px);
  text-overflow: ellipsis;
}
.ehpeek-reader-chapter-sep { opacity: 0.65; }
.ehpeek-reader-fullscreen-status { display: flex; align-items: center; gap: var(--ui-space-sm); }
.ehpeek-reader-page-number[hidden],
.ehpeek-reader-fullscreen-status[hidden] { display: none; }
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-toolbar {
  left: max(8px, env(safe-area-inset-left, 0px));
  right: auto;
}
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-floating-toolbar {
  left: max(12px, env(safe-area-inset-left, 0px));
  right: auto;
  flex-direction: row-reverse;
}
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-toolbar-controls { align-items: flex-start; }
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-toolbar-row,
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-toolbar-more { flex-direction: row-reverse; }
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-page-number,
.ehpeek-reader-tools[data-left-handed="true"] .ehpeek-reader-fullscreen-status {
  right: max(8px, env(safe-area-inset-right, 0px));
  left: auto;
  text-align: right;
}
.ehpeek-reader-control-notice {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 2100;
  width: max-content;
  max-width: calc(100vw - 32px);
  transform: translate(-50%, -50%);
  pointer-events: none;
  padding: var(--ui-space-lg) var(--ui-space-xl);
  border-radius: var(--ui-radius-lg);
  background: var(--color-badge);
  color: var(--color-text);
  font: 700 var(--ui-font-size-lg)/1.3 var(--ehpeek-ui-font-sans);
  white-space: pre-line;
  text-align: center;
  box-shadow: 0 20px 25px -5px #0000001a, 0 8px 10px -6px #0000001a;
}
.ehpeek-reader-download-body { padding-top: var(--ui-space-lg); padding-inline: var(--ui-space-lg); }
.ehpeek-reader-download-options { font-size: var(--ui-font-size-md); font-family: var(--ehpeek-ui-font-sans); }
.ehpeek-reader-download-options,
.ehpeek-reader-download-page { display: grid; gap: var(--ui-space-md); }
.ehpeek-reader-download-title { font-size: var(--ui-font-size-md); font-weight: 700; }
.ehpeek-reader-download-filename,
.ehpeek-reader-download-detail { font-size: var(--ui-font-size-sm); opacity: 0.75; }
.ehpeek-reader-download-filename { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ehpeek-reader-download-summary { cursor: pointer; font-weight: 700; }
.ehpeek-reader-download-help { margin: var(--ui-space-sm) 0 0; line-height: 1.4; }
.ehpeek-reader-download-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ui-space-sm) var(--ui-space-md);
  margin-top: var(--ui-space-md);
}
.ehpeek-reader-download-link { color: var(--color-accent); }
html[data-reader-pointer="mouse"] .ehpeek-reader-download-link:hover { text-decoration: underline; }

/* Image scaling stays inside the reader's containing block. */
.ehpeek-reader-scale-gesture { position: absolute; inset: 0; z-index: 2; touch-action: none; user-select: none; }
.ehpeek-reader-scale-toolbar {
  position: fixed;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  left: 50%;
  z-index: 3;
  display: flex;
  width: min(680px, calc(100% - 24px));
  transform: translateX(-50%);
  flex-direction: column;
  align-items: center;
  gap: var(--ui-space-sm);
  padding: var(--ui-space-sm);
  border: 1px solid var(--color-reader-border);
  border-radius: var(--ui-radius-lg);
  background: var(--color-control);
  box-shadow: 0 20px 25px -5px #0000001a, 0 8px 10px -6px #0000001a;
  container-type: inline-size;
}
.ehpeek-reader-scale-slider-row,
.ehpeek-reader-scale-presets,
.ehpeek-reader-scale-actions {
  display: grid;
  width: 100%;
  justify-content: center;
  gap: var(--ui-space-sm);
}
.ehpeek-reader-scale-slider-row {
  grid-template-columns: max-content minmax(var(--ui-control-size-md), 1fr);
  align-items: center;
}
.ehpeek-reader-scale-label {
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  font: 600 var(--ui-font-size-sm)/1.05 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}
.ehpeek-reader-scale-input { width: 100%; min-width: 0; accent-color: var(--color-reader-accent); }
.ehpeek-reader-scale-presets { grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: stretch; }
.ehpeek-reader-scale-actions { max-width: 100%; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr); align-items: stretch; }
.ehpeek-reader-scale-presets > button,
.ehpeek-reader-scale-actions > button { width: 100%; }
.ehpeek-reader-scale-apply-all { white-space: normal; line-height: 1.1; }
.ehpeek-reader-zoom {
  position: fixed;
  inset: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--color-reader-background);
  color: var(--color-reader-text);
  pointer-events: none;
}
.ehpeek-reader-zoom-image {
  display: block;
  max-width: 100vw;
  max-height: 100vh;
  object-fit: contain;
  transform-origin: center;
  user-select: none;
  will-change: transform;
  -webkit-user-drag: none;
}

/* Page layouts use the viewport's mode and direction, not generated class fragments. */
.ehpeek-reader-scroller {
  width: 100%;
  height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  scroll-behavior: auto;
  cursor: grab;
  scrollbar-width: none;
  -ms-overflow-style: none;
  touch-action: none;
}
.ehpeek-reader-scroller::-webkit-scrollbar { display: none; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"] { overflow-anchor: none; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"][data-read-direction="ttb"][data-zoom-active="false"] { touch-action: pan-x pan-y; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"]:not([data-read-direction="ttb"])[data-zoom-active="false"] { touch-action: pan-x; }
.ehpeek-reader-scroller[data-dragging="true"] { cursor: grabbing; user-select: none; }
.ehpeek-reader-scroller[data-navigation-mode="paged"] { overflow: hidden; touch-action: none; user-select: none; }
.ehpeek-reader-page-strip { display: flex; }
.ehpeek-reader-scroller[data-navigation-mode="paged"] .ehpeek-reader-page-strip { width: auto; height: 100%; }
.ehpeek-reader-scroller[data-navigation-mode="paged"][data-read-direction="ttb"] .ehpeek-reader-page-strip {
  width: 100%;
  flex-direction: column;
}
.ehpeek-reader-scroller[data-navigation-mode="paged"][data-page-layout="double"] .ehpeek-reader-page-strip { gap: 3px; }
.ehpeek-reader-scroller[data-navigation-mode="paged"][data-read-direction="ttb"][data-page-layout="double"] .ehpeek-reader-page-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 100%;
  column-gap: 3px;
  row-gap: 0;
}
.ehpeek-reader-scroller[data-navigation-mode="scroll"][data-read-direction="ttb"] .ehpeek-reader-page-strip {
  flex-direction: column;
  min-height: 100%;
  margin-inline: auto;
  padding: 56px 0 0;
}
.ehpeek-reader-horizontal-spacer { display: none; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"]:not([data-read-direction="ttb"]) .ehpeek-reader-horizontal-spacer {
  display: block;
  width: var(--reader-horizontal-spacer-width);
  height: 1px;
  flex: 0 0 var(--reader-horizontal-spacer-width);
  order: -1;
}
.ehpeek-reader-vertical-spacer { display: none; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"][data-read-direction="ttb"] .ehpeek-reader-vertical-spacer {
  display: block;
  flex: 0 0 var(--reader-vertical-spacer-height);
  width: 1px;
}
.ehpeek-reader-scroller[data-navigation-mode="scroll"]:not([data-read-direction="ttb"]) .ehpeek-reader-page-strip {
  min-width: 100%;
  margin-block: auto;
  padding: 0 72px 0 56px;
}
.ehpeek-reader-scroller[data-navigation-mode="scroll"][data-read-direction="rtl"] .ehpeek-reader-page-strip { padding: 0 56px 0 72px; }
.ehpeek-page { display: flex; align-items: center; justify-content: center; height: 100%; }
.ehpeek-page[data-pair-side="left"] { justify-content: flex-end; }
.ehpeek-page[data-pair-side="right"] { justify-content: flex-start; }
.ehpeek-reader-scroller[data-navigation-mode="scroll"][data-read-direction="ttb"] .ehpeek-page {
  width: 100%;
  height: var(--reader-page-height);
  align-items: flex-start;
  padding-bottom: 8px;
}
.ehpeek-reader-scroller[data-navigation-mode="scroll"]:not([data-read-direction="ttb"]) .ehpeek-page {
  flex: 0 0 var(--reader-page-width);
  width: var(--reader-page-width);
  padding-right: 8px;
}
.ehpeek-reader-scroller[data-navigation-mode="paged"][data-page-layout="single"] .ehpeek-page { width: 100%; flex: 0 0 100%; }
.ehpeek-reader-scroller[data-navigation-mode="paged"][data-read-direction="ttb"][data-page-layout="double"] .ehpeek-page { width: 100%; }
.ehpeek-reader-page-frame {
  position: relative;
  display: flex;
  width: var(--reader-frame-width);
  height: var(--reader-frame-height);
  align-items: center;
  justify-content: center;
  overflow: hidden;
  container-type: size;
}
.ehpeek-reader-page-image { display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; -webkit-user-drag: none; }
.ehpeek-reader-page-loading,
.ehpeek-reader-placeholder-spinner {
  display: block;
  box-sizing: border-box;
  width: var(--ui-icon-size-xl);
  height: var(--ui-icon-size-xl);
  border: 2px solid var(--color-reader-border);
  border-top-color: var(--color-reader-accent);
  border-radius: 50%;
  animation: ehpeek-reader-spin 1s linear infinite;
}
.ehpeek-reader-page-loading {
  position: absolute;
  right: var(--ui-space-sm);
  bottom: var(--ui-space-sm);
  z-index: 1;
  pointer-events: none;
}
.ehpeek-reader-placeholder-spinner { flex: none; border-width: 4px; }
.ehpeek-reader-placeholder {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  background: var(--color-reader-surface);
  color: var(--color-reader-muted);
  text-align: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: min(25vw, 35cqi, 35cqb, 180px);
  font-weight: 850;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.ehpeek-reader-placeholder[data-kind="end"] {
  padding: var(--reader-end-padding);
  direction: ltr;
  font-family: inherit;
  font-size: min(var(--ui-font-size-xl), var(--reader-end-font-size));
  font-weight: 700;
  line-height: 1.3;
  unicode-bidi: plaintext;
}
.ehpeek-reader-end-chapter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ui-space-sm);
}
.ehpeek-reader-end-chapter-title {
  font-size: 0.72em;
  font-weight: 500;
  opacity: 0.8;
}
.ehpeek-reader-placeholder[data-state="error"] {
  flex-direction: column;
  gap: var(--ui-space-lg);
  padding: var(--ui-space-xl);
  color: var(--color-danger);
  font-family: inherit;
  font-size: var(--ui-font-size-md);
  font-weight: 700;
  line-height: 1;
}
.ehpeek-reader-placeholder-loading {
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ui-space-xl);
  overflow: hidden;
}
.ehpeek-reader-placeholder-number {
  display: block;
  max-width: 100%;
  flex: none;
  margin: 0;
  padding: 0;
  text-align: center;
  line-height: 1;
  white-space: nowrap;
  direction: ltr;
  unicode-bidi: plaintext;
}
.ehpeek-reader-page-reload {
  appearance: none;
  display: inline-flex;
  width: var(--ui-hit-size-xl);
  height: var(--ui-hit-size-xl);
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-radius: var(--ui-radius-md);
  background: var(--color-control);
  color: var(--color-text);
  cursor: pointer;
  font: 700 var(--ui-font-size-lg)/1 var(--ehpeek-ui-font-sans);
  touch-action: manipulation;
}
html[data-reader-pointer="mouse"] .ehpeek-reader-page-reload:hover { background: var(--color-badge); }
.ehpeek-reader-page-reload:active { transform: scale(0.96); }
.ehpeek-reader-page-error,
.ehpeek-reader-page-error-detail { max-width: min(86vw, 760px); overflow-wrap: anywhere; direction: ltr; unicode-bidi: plaintext; }
.ehpeek-reader-page-error-detail { opacity: 0.8; font-size: var(--ui-font-size-sm); font-weight: 500; line-height: 1.4; }

/* Embedded and overlay previews share the same tile and toolbar styles. */
.ehpeek-preview-host[data-embedded="false"] { position: fixed; inset: 0; z-index: 2300; touch-action: pan-x pan-y; }
.ehpeek-preview-host[data-embedded="true"] { display: contents; }
.ehpeek-preview-panel {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  flex-direction: column;
  overflow: hidden;
  color: var(--color-text);
  font: var(--ui-font-size-md)/1.4 var(--ehpeek-ui-font-sans);
}
.ehpeek-preview-panel[data-scroll-preview-instance] {
  position: relative;
  height: 100%;
  min-height: 0;
  background: var(--color-site-elevated);
}
.ehpeek-preview-host[data-embedded="true"] > .ehpeek-preview-panel {
  position: relative;
  height: var(--scroll-preview-height);
  max-height: 100svh;
  border: 1px solid var(--color-site-border-subtle);
  border-radius: var(--ui-radius-sm);
  background: var(--color-site-elevated);
}
.ehpeek-preview-panel[data-scroll-preview-instance][hidden] { display: none; }
/* Overlay and embedded previews share one compact, softly-bordered chrome; the
   former overlay-only full-width toolbar (strong border, large padding) has been
   dropped. The fullscreen overlay still clears device safe areas via the max()
   padding floor. */
.ehpeek-preview-toolbar {
  display: flex;
  min-height: var(--ui-control-size-sm);
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ui-space-sm);
  padding:
    max(var(--ui-space-xs), env(safe-area-inset-top, 0px))
    max(var(--ui-space-sm), env(safe-area-inset-right, 0px))
    var(--ui-space-xs)
    max(var(--ui-space-sm), env(safe-area-inset-left, 0px));
  border: 0;
  border-bottom: 1px solid var(--color-site-border-subtle);
  background: var(--color-site-elevated);
  color: var(--color-site-text);
  font-size: var(--ui-font-size-sm);
}
.ehpeek-preview-range {
  display: inline-flex;
  min-height: var(--ui-control-size-sm);
  flex: none;
  align-items: center;
  gap: var(--ui-space-xs);
  padding-inline: var(--ui-space-sm);
  border-radius: var(--ui-radius-sm);
  background: var(--color-site-surface);
  opacity: 0.75;
}
.ehpeek-preview-toolbar-actions {
  display: flex;
  min-width: 0;
  max-width: 100%;
  flex: 0 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ui-space-xs);
  margin-inline-start: auto;
}
.ehpeek-preview-toolbar[data-left-handed="true"],
.ehpeek-preview-toolbar[data-left-handed="true"] .ehpeek-preview-toolbar-actions { flex-direction: row-reverse; }
.ehpeek-preview-loading {
  display: block;
  box-sizing: border-box;
  width: var(--ui-icon-size-sm);
  height: var(--ui-icon-size-sm);
  border: 2px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: ehpeek-reader-spin 1s linear infinite;
}
.ehpeek-preview-viewport { position: relative; min-height: 0; width: 100%; flex: 1; }
.ehpeek-preview-scroller {
  position: absolute;
  inset: 0 4px 4px;
  box-sizing: border-box;
  background: var(--color-surface);
  cursor: grab;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: none;
}
.ehpeek-preview-scroller::-webkit-scrollbar { display: none; }
.ehpeek-preview-scroller[data-dragging="true"] { cursor: grabbing; user-select: none; }
.ehpeek-preview-scroller--horizontal { overflow-x: auto; overflow-y: hidden; bottom: calc(var(--ui-control-size-xs) / 2); }
.ehpeek-preview-canvas { position: relative; }
.ehpeek-preview-slot { position: absolute; }
.ehpeek-preview-launcher { display: flex; width: 100%; justify-content: center; margin-block: var(--ui-space-sm); }
.ehpeek-preview-tile {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 4px;
  background: var(--color-background);
}
.ehpeek-preview-placeholder {
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ui-space-sm);
  border: 0;
  background: transparent !important;
  color: var(--color-text);
  font-family: inherit;
  font-size: var(--ui-font-size-sm);
  cursor: default;
}
.ehpeek-preview-placeholder:enabled { cursor: pointer; }
.ehpeek-preview-image { pointer-events: none; display: block; flex: none; user-select: none; -webkit-user-drag: none; }
.ehpeek-preview-page-link { position: absolute; inset: 0; color: var(--color-text); text-decoration: none; }
.ehpeek-preview-page-link:hover,
.ehpeek-preview-page-link:active { text-decoration: none; }
.ehpeek-preview-highlight {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 1;
  box-sizing: border-box;
  border-radius: 4px;
  border: 6px solid var(--color-danger);
}
.ehpeek-help-body { padding: var(--ui-space-xl); }
.ehpeek-help { display: grid; gap: var(--ui-space-lg); text-align: left; font-size: var(--ui-font-size-md); line-height: 1.45; }
.ehpeek-help-title { margin: 0 0 var(--ui-space-sm); font-size: var(--ui-font-size-md); font-weight: 700; }
.ehpeek-help-list { margin: 0; padding-left: var(--ui-space-xl); }
.ehpeek-help-item { margin-bottom: var(--ui-space-xs); }
.ehpeek-help-item:last-child { margin-bottom: 0; }

#ehpeek-reader[inert] .ehpeek-reader-scroller,
.ehpeek-preview-panel[inert] .ehpeek-preview-scroller {
  overflow: hidden;
  touch-action: none;
}

@keyframes ehpeek-reader-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

[data-ehpeek-overlay-host="true"]:fullscreen {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--color-background);
}

[data-ehpeek-overlay-host="true"]:fullscreen .ehpeek-reader-fullscreen-status {
  top: 0;
  right: max(10px, env(safe-area-inset-right, 0px));
  left: auto;
  transform: translateY(50%);
}

[data-ehpeek-overlay-host="true"]:fullscreen .ehpeek-reader-page-number {
  top: 0;
  right: auto;
  left: max(10px, env(safe-area-inset-left, 0px));
  min-width: 0;
  transform: translateY(50%);
  text-align: left;
}

[data-ehpeek-overlay-host="true"]:fullscreen .ehpeek-reader-toolbar {
  top: calc(max(var(--ui-control-size-xs), env(safe-area-inset-top, 0px)) + 8px);
}

[data-ehpeek-overlay-host="true"]:fullscreen
  #ehpeek-reader[data-navigation-mode="scroll"][data-read-direction="ttb"]
  .ehpeek-reader-page-strip {
  padding-top: 0;
}
`;
  registerGlobalStyle("ehpeek-reader-theme", theme_default);
  registerGlobalStyle("ehpeek-reader-style", reader_default);
  document.addEventListener("pointerover", (event) => {
    document.documentElement.dataset.readerPointer = event.pointerType === "mouse" ? "mouse" : "touch";
  }, !0);

  // ../../../ehpeek/packages/reader/dist/ReadingView.js
  var _tmpl$31 = /* @__PURE__ */ template("<div>"), _tmpl$213 = /* @__PURE__ */ template('<div class="ehpeek-ui-root ehpeek-reading-view">');
  function assertValidSource(source) {
    if (!Number.isSafeInteger(source.totalPages) || source.totalPages < 1)
      throw new RangeError("A reader needs a positive, finite number of pages.");
  }
  function ReadingView(props) {
    let options = untrack(() => props.options);
    assertValidSource(options.source);
    let previewEnabled = options.preview !== !1, host = options.host ?? createOverlayHost(document.body, options.uiScale, options.texts), settings = createReaderSettings(options.settings, options.onSettingChange, options.onSettingsChange), [activeChapter, setActiveChapter] = createSignal({
      id: 0,
      source: options.source,
      cache: previewEnabled ? createPreviewCache(options.source) : null,
      info: options.chapters?.initial ?? null
    }), [chapterLoading, setChapterLoading] = createSignal(null), [progress, setProgress] = createSignal(options.initialProgress ?? null), [readerActions, setReaderActions] = createSignal(null), [previewProgress, setPreviewProgress] = createSignal(null), [fullscreenActive, setFullscreenActive] = createSignal(host.fullscreen.active()), onError = options.onError ?? ((error) => console.error("[reader]", error)), previewRoot, [readerView, setReaderView] = createSignal(null), [preview, setPreview] = createSignal(null), disposed = !1, chapterLoadController = null, chapterMountPage = null, closing = Promise.resolve(), pendingBack = null, previewReturnPage = options.source.initialPageNum, historyDepth = () => +(readerView() !== null) + +(preview() !== null), stopHistory = options.history?.subscribe((depth) => {
      let notifyReturn = pendingBack?.notifyReturn ?? !0;
      closing = closing.then(() => untrack(() => {
        if (depth < historyDepth()) return removeViews(depth < 1, notifyReturn);
      })).catch(onError).finally(() => {
        pendingBack?.resolve(), pendingBack = null;
      });
    }) ?? (() => {
    });
    async function removeViews(closeReader, notifyReturn) {
      disposed || (preview() && (setPreview(null), notifyReturn && (!closeReader || !readerView()) && options.onPreviewClosed?.(previewReturnPage)), closeReader && readerView() && (chapterLoadController?.abort(), chapterLoadController = null, setChapterLoading(null), setReaderView(null), options.onReaderMount?.(!1), await exitFullscreen(), disposed || await options.onReaderClosed?.()));
    }
    function closeViews(closeReader, notifyReturn) {
      if (disposed) return Promise.resolve();
      if (pendingBack) return pendingBack.done;
      if (!preview() && (!closeReader || !readerView())) return closing;
      if (options.history) {
        let resolve, done = new Promise((finish) => {
          resolve = finish;
        });
        return pendingBack = {
          done,
          resolve,
          notifyReturn
        }, options.history.back(closeReader ? historyDepth() : 1), done;
      }
      let completion = closing.then(() => untrack(() => removeViews(closeReader, notifyReturn)));
      return closing = completion.catch(onError), completion;
    }
    let opening = null, pendingMount = null;
    function openReader(pageNum, configuredFullscreen) {
      if (disposed) return Promise.resolve();
      if (opening)
        return opening.then(() => untrack(() => {
          disposed || readerActions()?.gotoPage(pageNum);
        }));
      let request = (async () => {
        options.beforeOpen && !await options.beforeOpen(pageNum) || disposed || await navi.openReader(pageNum, configuredFullscreen);
      })();
      return opening = request, request.finally(() => {
        opening = null;
      });
    }
    async function mountReader(pageNum, configuredFullscreen) {
      if (await (pendingBack?.done ?? closing), disposed) return;
      if (readerView()) {
        readerActions()?.gotoPage(pageNum);
        return;
      }
      let placement = options.placement?.() ?? null;
      if (!placement && configuredFullscreen && options.fullscreenOnOpen) {
        let canOpen = await enterFullscreen();
        if (disposed || !canOpen) return;
      }
      options.history?.push(1, "reader");
      try {
        options.onReaderOpen?.(pageNum, placement !== null), options.onReaderMount?.(!0), await new Promise((resolve, reject) => {
          pendingMount = {
            resolve,
            reject
          }, setReaderView({
            pageNum,
            placement
          });
        });
      } catch (error) {
        throw setReaderView(null), options.onReaderMount?.(!1), options.history?.back(1), await exitFullscreen(), error;
      } finally {
        pendingMount = null;
      }
    }
    let topPanel = () => disposed ? null : preview()?.mode === "overlay" ? "overlay-preview" : preview()?.mode === "embedded" ? "embedded-preview" : readerView() ? "reader" : null, navi = ReaderPreviewNavi({
      top: topPanel,
      previewMode: () => {
        let placement = readerView()?.placement;
        return placement?.coversPreview && placement.container.available() && !fullscreenActive() ? "embedded" : "overlay";
      },
      openReader: mountReader,
      openPreview(pageNum, mode) {
        disposed || !previewEnabled || (previewReturnPage = pageNum, preview() || options.history?.push(historyDepth() + 1, "preview"), setPreview({
          mode,
          pageNum
        }));
      },
      focusPreview: (pageNum) => previewProgress()?.setProgress(pageNum),
      closePreview: (notifyReturn) => closeViews(!1, notifyReturn),
      closeReader: () => closeViews(!0, !1),
      onError
    });
    createEffect(() => {
      let reader = readerActions(), target = previewProgress();
      if (!reader || !target) return;
      let syncer = new ReadProgressSyncer(reader.progress, target);
      onCleanup(() => syncer.dispose());
    }), createEffect(() => {
      previewRoot && applyUiScale(host.uiScale(), previewRoot);
    }), createEffect(() => {
      props.embeddedDirection !== void 0 && settings.embeddedPreviewDirection.set(props.embeddedDirection), props.leftHandedControls !== void 0 && settings.leftHandedControls.set(props.leftHandedControls);
    });
    function publishProgress(page) {
      page.pageNum && setProgress(page.pageNum), options.onProgress?.(page);
    }
    let embeddedPreviewDisabled = () => {
      if (preview()?.mode === "overlay") return !0;
      if (preview()?.mode === "embedded") return !1;
      let view = readerView();
      return !!(view && (fullscreenActive() || !view.placement || view.placement.coversPreview));
    }, preservingFullscreen = !1, stopFullscreen = host.fullscreen.subscribe((active) => untrack(() => {
      let wasFullscreen = fullscreenActive();
      setFullscreenActive(active), wasFullscreen && !active && !preservingFullscreen && options.exitOnFullscreenExit && readerView() && navi.closeAll();
    }));
    async function enterFullscreen() {
      if (document.fullscreenElement || !document.fullscreenEnabled || typeof host.element.requestFullscreen != "function") return !0;
      try {
        return await host.fullscreen.enter(), host.fullscreen.active();
      } catch (error) {
        return console.warn("[reader] Fullscreen request failed", error), !0;
      }
    }
    async function exitFullscreen() {
      preservingFullscreen = !0;
      try {
        await host.fullscreen.exit();
      } finally {
        preservingFullscreen = !1;
      }
    }
    function toggleFullscreen() {
      (host.fullscreen.active() ? exitFullscreen() : host.fullscreen.enter()).catch(onError);
    }
    async function switchChapter(direction) {
      let chapters = options.chapters;
      if (disposed || !chapters || chapterLoading() !== null) return !1;
      let current = untrack(activeChapter);
      if (direction === "prev" ? !current.info?.hasPrev : !current.info?.hasNext) return !1;
      let controller = new AbortController();
      chapterLoadController = controller, setChapterLoading(direction);
      try {
        let next = await chapters.loadChapter(direction, controller.signal);
        if (disposed || controller.signal.aborted || !next) return !1;
        assertValidSource(next.source);
        let nextPage = next.initialPageNum ?? (direction === "prev" ? next.source.totalPages : next.source.initialPageNum), nextCache = previewEnabled ? createPreviewCache(next.source) : null;
        return current.cache?.dispose(), chapterMountPage = nextPage, previewReturnPage = nextPage, setProgress(nextPage), setActiveChapter({
          id: current.id + 1,
          source: next.source,
          cache: nextCache,
          info: next.chapter
        }), chapters.onChapterChanged?.(next.chapter), !0;
      } catch (error) {
        return !disposed && !controller.signal.aborted && onError(error), !1;
      } finally {
        chapterLoadController === controller && (chapterLoadController = null, setChapterLoading(null));
      }
    }
    let chapterControl = options.chapters ? {
      info: () => activeChapter().info,
      loading: chapterLoading,
      goPrev: () => {
        switchChapter("prev");
      },
      goNext: () => {
        switchChapter("next");
      }
    } : void 0;
    function ReaderOverlay(view) {
      let container = untrack(() => view.placement?.container), [bounds, setBounds] = createSignal(null), updateBounds = () => setBounds(fullscreenActive() ? null : container?.bounds() ?? null);
      createEffect(updateBounds), onCleanup(lockPageScroll()), onCleanup(lockPageThemeColor("#070707")), container && onCleanup(container.listen({
        onBoundsChange: updateBounds
      })), onCleanup(() => setReaderActions(null));
      let element = (() => {
        var _el$ = _tmpl$31();
        return _el$.classList.toggle("ehpeek-reader-panel", container !== void 0), insert(_el$, createComponent(Show, {
          get when() {
            return activeChapter();
          },
          keyed: !0,
          children: (chapter) => {
            let initPage = chapterMountPage ?? view.pageNum;
            return chapterMountPage = null, createComponent(Reader, {
              get disabled() {
                return props.disabled || preview() !== null;
              },
              ref: setReaderActions,
              onClose: () => navi.back(),
              onProgress: publishProgress,
              onEnd: () => options.onEnd?.(),
              onOpenPreview: previewEnabled ? (pageNum) => navi.openPreview(pageNum, !0) : void 0,
              onToggleFullscreen: toggleFullscreen,
              settings,
              get customization() {
                return {
                  ...options.customization,
                  onOpenOriginalPage: options.customization?.onOpenOriginalPage ? (url, page) => {
                    exitFullscreen().then(() => options.customization?.onOpenOriginalPage?.(url, page)).catch(onError);
                  } : void 0
                };
              },
              get fullscreenActive() {
                return fullscreenActive();
              },
              get tapEndToExit() {
                return options.tapEndToExit;
              },
              initPage,
              get source() {
                return chapter.source;
              },
              chapter: chapterControl
            });
          }
        })), createRenderEffect((_$p) => style(_el$, {
          ...bounds() ? {
            height: `${bounds().height}px`,
            left: `${bounds().left}px`,
            overflow: "hidden",
            position: "fixed",
            top: `${bounds().top}px`,
            transform: "translateZ(0)",
            width: `${bounds().width}px`
          } : {},
          visibility: preview()?.mode === "embedded" ? "hidden" : void 0
        }, _$p)), _el$;
      })();
      return onMount(() => {
        pendingMount && queueMicrotask(pendingMount.resolve);
      }), element;
    }
    onCleanup(() => {
      disposed = !0, chapterLoadController?.abort(), chapterLoadController = null, stopFullscreen(), stopHistory(), pendingBack?.resolve(), pendingBack = null, pendingMount?.resolve(), pendingMount = null, options.onReaderMount?.(!1), untrack(activeChapter).cache?.dispose(), props.instanceRef?.(null), (async () => {
        await opening?.catch(onError), await exitFullscreen();
      })().catch(onError).finally(() => {
        options.host || host.element.remove();
      });
    });
    let instance = {
      settings,
      progress,
      chapter: () => activeChapter().info,
      get activeView() {
        let top = topPanel();
        return top === "overlay-preview" || top === "embedded-preview" ? "preview" : top;
      },
      open: (pageNum = untrack(activeChapter).source.initialPageNum, fullscreen = !1) => openReader(pageNum, fullscreen),
      openPreview: (pageNum = progress() ?? untrack(activeChapter).source.initialPageNum) => {
        previewEnabled && navi.openPreview(pageNum);
      },
      switchChapter
    };
    return onMount(() => {
      props.instanceRef?.(instance), options.autoOpen && openReader(options.initialProgress ?? untrack(activeChapter).source.initialPageNum, options.fullscreenOnOpen ?? !1).catch(onError);
    }), createComponent(OverlayHostProvider, {
      host,
      get children() {
        return [createComponent(Show, {
          when: previewEnabled,
          get children() {
            var _el$2 = _tmpl$213(), _ref$ = previewRoot;
            return typeof _ref$ == "function" ? use(_ref$, _el$2) : previewRoot = _el$2, insert(_el$2, createComponent(Show, {
              get when() {
                return activeChapter();
              },
              keyed: !0,
              children: (chapter) => createComponent(ReadingPreview, {
                get disabled() {
                  return props.disabled ?? !1;
                },
                get embeddedDisabled() {
                  return embeddedPreviewDisabled();
                },
                get openState() {
                  return preview();
                },
                progressRef: (port) => {
                  setPreviewProgress(port);
                  let page = progress();
                  page !== null && port?.setProgress(page);
                },
                get initialProgress() {
                  return options.initialProgress;
                },
                get embeddedDirection() {
                  return settings.embeddedPreviewDirection.value();
                },
                get fillEmbeddedContainer() {
                  return props.fillPreviewContainer ?? (() => !1);
                },
                get leftHandedControls() {
                  return settings.leftHandedControls.value;
                },
                onReturnPageChange: (pageNum) => {
                  previewReturnPage = pageNum;
                },
                onClose: (pageNum) => {
                  previewReturnPage = pageNum, navi.back();
                },
                onOpenOverlay: (pageNum) => navi.openPreview(pageNum),
                onSelectPage: (page) => {
                  openReader(page, !0).catch(onError);
                },
                onLoadError: onError,
                get onEmbeddedDirectionChange() {
                  return settings.embeddedPreviewDirection.set;
                },
                get onReadDirectionChange() {
                  return settings.previewDirection.set;
                },
                get previewCache() {
                  return chapter.cache;
                },
                get readDirection() {
                  return settings.previewDirection.value();
                },
                get replaceOriginalPreview() {
                  return props.embeddedPreview ?? !1;
                }
              })
            })), _el$2;
          }
        }), createComponent(Show, {
          get when() {
            return readerView();
          },
          keyed: !0,
          children: (view) => createComponent(ErrorBoundary, {
            fallback: (error) => (pendingMount ? pendingMount.reject(error) : queueMicrotask(() => untrack(() => {
              disposed || readerView() !== view || (onError(error), navi.closeAll());
            })), null),
            get children() {
              return createComponent(OverlayPortal, {
                get children() {
                  return createComponent(ReaderOverlay, view);
                }
              });
            }
          })
        })];
      }
    });
  }

  // ../shared/src/settingsMenu.ts
  var PANDA_PEEK_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><g fill="currentColor"><path d="M7.2 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/><path d="M16.8 3.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/><path d="M7.6 9.8c.5-1.2 1.6-1.8 2.6-1.3s1.3 1.8.8 3-1.6 1.8-2.6 1.3-1.3-1.8-.8-3Z"/><path d="M13.8 8.5c1-.5 2.1.1 2.6 1.3s.2 2.5-.8 3-2.1-.1-2.6-1.3-.2-2.5.8-3Z"/><path d="M10.9 13.6c0-.6.5-.9 1.1-.9s1.1.3 1.1.9-.5 1-1.1 1-1.1-.4-1.1-1Z"/><path d="M5.2 13.7a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z"/><path d="M18.8 14.1a2.8 1.9 0 1 0 0 3.8 2.8 1.9 0 0 0 0-3.8Z"/></g><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17c-.8-6.4 2.1-10.8 7-10.8s7.8 4.4 7 10.8"/><path d="M12 14.6v.7c0 .7-.6 1.2-1.3 1.2m1.3-1.2c0 .7.6 1.2 1.3 1.2"/><path d="M2 17h20"/></g></svg>', STYLES = `
:host {
  all: initial;
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483630;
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
  function mountSettingsMenu(options) {
    let host = document.createElement("div"), shadow = host.attachShadow({ mode: "open" }), style2 = document.createElement("style");
    style2.textContent = STYLES;
    let wrap = document.createElement("div");
    wrap.className = "wrap";
    let panel = document.createElement("div");
    panel.className = "panel", panel.setAttribute("role", "dialog"), panel.setAttribute("aria-label", options.title);
    let heading = document.createElement("div");
    heading.className = "title", heading.textContent = options.title;
    let list = document.createElement("div");
    list.className = "list";
    let state = { ...options.initial };
    for (let item of options.items) {
      if (item.type === "text" || item.type === "number") {
        let field = document.createElement("label");
        field.className = "field";
        let label2 = document.createElement("span");
        label2.className = "field-label", label2.textContent = item.label;
        let input2 = document.createElement("input");
        input2.type = item.type, input2.className = "field-input", input2.value = String(state[item.key] ?? ""), input2.spellcheck = !1, input2.autocomplete = "off", item.placeholder && (input2.placeholder = item.placeholder), item.type === "number" ? (input2.inputMode = "numeric", item.min !== void 0 && (input2.min = String(item.min)), item.max !== void 0 && (input2.max = String(item.max)), item.step !== void 0 && (input2.step = String(item.step)), input2.addEventListener("change", () => {
          let parsed = Number.parseInt(input2.value.trim(), 10);
          if (!Number.isFinite(parsed)) {
            input2.value = String(state[item.key]);
            return;
          }
          let clamped = parsed;
          if (item.min !== void 0 && (clamped = Math.max(item.min, clamped)), item.max !== void 0 && (clamped = Math.min(item.max, clamped)), input2.value = String(clamped), clamped === state[item.key]) return;
          let prev = state, next = { ...prev, [item.key]: clamped };
          state = next, options.onChange(next, prev);
        })) : input2.addEventListener("input", () => {
          let prev = state, next = { ...prev, [item.key]: input2.value };
          state = next, options.onChange(next, prev);
        }), field.append(label2, input2), list.append(field);
        continue;
      }
      let row = document.createElement("label");
      row.className = "row";
      let label = document.createElement("span");
      label.className = "label", label.textContent = item.label;
      let sw = document.createElement("span");
      sw.className = "switch";
      let input = document.createElement("input");
      input.type = "checkbox", input.checked = !!state[item.key], input.addEventListener("change", () => {
        let prev = state, next = { ...prev, [item.key]: input.checked };
        state = next, options.onChange(next, prev);
      });
      let track = document.createElement("span");
      track.className = "track", sw.append(input, track), row.append(label, sw), list.append(row);
    }
    panel.append(heading, list);
    let sectionRefreshers = [];
    for (let section of options.sections ?? []) {
      let block = document.createElement("div");
      block.className = "section";
      let head = document.createElement("div");
      head.className = "section-head";
      let title = document.createElement("span");
      title.className = "section-title", title.textContent = section.title;
      let sub = document.createElement("span");
      sub.className = "section-sub", head.append(title, sub);
      let refresh = async () => {
        section.getSubtitle && (sub.textContent = await section.getSubtitle());
      };
      section.getSubtitle && sectionRefreshers.push(refresh);
      let actions = document.createElement("div");
      actions.className = "actions";
      for (let action of section.actions) {
        let btn = document.createElement("button");
        btn.type = "button", btn.className = "action-btn", btn.textContent = action.label, action.danger && (btn.dataset.danger = "true"), action.fullWidth && (btn.dataset.full = "true"), btn.addEventListener("click", () => {
          btn.disabled = !0, Promise.resolve(action.onClick({ refresh })).finally(() => {
            btn.disabled = !1;
          });
        }), actions.append(btn);
      }
      block.append(head, actions), panel.append(block);
    }
    let fab = document.createElement("button");
    fab.type = "button", fab.className = "fab", fab.setAttribute("aria-label", options.title), fab.setAttribute("aria-expanded", "false"), fab.title = options.title, fab.innerHTML = PANDA_PEEK_SVG;
    let open = !1, setOpen = (next) => {
      if (open = next, panel.dataset.open = String(open), fab.setAttribute("aria-expanded", String(open)), host.style.zIndex = String(open ? 2147483645 : 2147483630), open)
        for (let refresh of sectionRefreshers) refresh();
    };
    fab.addEventListener("click", (event) => {
      event.stopPropagation(), setOpen(!open);
    }), GM.registerMenuCommand(options.menuLabel ?? "设置", () => {
      setOpen(!0);
    });
    let onOutsidePointer = (event) => {
      open && (event.composedPath().includes(host) || setOpen(!1));
    }, onKeydown = (event) => {
      open && event.key === "Escape" && (event.stopPropagation(), setOpen(!1));
    };
    document.addEventListener("pointerdown", onOutsidePointer, !0), document.addEventListener("keydown", onKeydown, !0), wrap.append(panel, fab), shadow.append(style2, wrap), document.body.append(host);
  }

  // ../shared/src/index.tsx
  var TOP_Z_INDEX = 2147483640;
  async function readGmJson(key, fallback) {
    let raw = await GM.getValue(key, null);
    return raw ? JSON.parse(raw) : fallback;
  }
  function writeGmJson(key, value) {
    return GM.setValue(key, JSON.stringify(value));
  }
  function deleteGmValue(key) {
    return GM.deleteValue(key);
  }
  function listGmKeys() {
    return GM.listValues();
  }
  async function loadGmReaderSettings(storageKey) {
    return {
      settings: await readGmJson(storageKey, {}),
      onSettingsChange: (snapshot) => {
        writeGmJson(storageKey, snapshot);
      }
    };
  }
  function createGmCustomization(onDownloadError) {
    return {
      download: (url, name) => {
        let onerror = (error) => {
          console.error("[peeks] Download failed", error), onDownloadError?.(error);
        };
        return Promise.resolve(GM.download({
          url,
          name,
          onerror
        })).catch(onerror), !0;
      }
    };
  }
  function defaultUiScale() {
    return window.matchMedia("(pointer: coarse)").matches ? "xlarge" : "small";
  }
  async function mountUserscriptReadingView(id, options) {
    let gmSettings = await loadGmReaderSettings(`${id}:reader-settings`), texts = options.texts ?? readerLocales["zh-CN"], host = options.host ?? createOverlayHost(document.body, options.uiScale ?? defaultUiScale(), texts, {
      zIndex: TOP_Z_INDEX
    }), reportError = options.onError ?? ((error) => {
      console.error(`[${id}]`, error), window.alert(error instanceof Error ? error.message : texts.errors.loadFailed);
    }), mountNode = document.createElement("div");
    document.body.append(mountNode);
    let gmCustomization = createGmCustomization(() => reportError(new Error(texts.errors.downloadFailed))), mergedOptions = {
      ...options,
      host,
      texts,
      settings: {
        ...gmSettings.settings,
        ...options.settings
      },
      onSettingsChange: (snapshot) => {
        gmSettings.onSettingsChange?.(snapshot), options.onSettingsChange?.(snapshot);
      },
      customization: {
        ...gmCustomization,
        ...options.customization
      },
      onError: reportError
    };
    render(() => createComponent(OverlayHostProvider, {
      host,
      get children() {
        return createComponent(ReadingView, {
          options: mergedOptions
        });
      }
    }), mountNode);
  }

  // src/history.ts
  var HISTORY_KEY_PREFIX = "copypeek:history:", MAX_HISTORY_COMICS = 5e3, cp1252Chars = new TextDecoder("windows-1252").decode(
    Uint8Array.from({ length: 32 }, (_, i) => 128 + i)
  ), CP1252_TO_BYTE = new Map(
    [...cp1252Chars].map((ch, i) => [ch.charCodeAt(0), 128 + i])
  ), utf8Decoder = new TextDecoder("utf-8", { fatal: !0 });
  function normalizeTitle(raw) {
    let trimmed = (raw ?? "").trim();
    if (!trimmed) return "";
    let bytes = new Uint8Array(trimmed.length), hasHighByte = !1;
    for (let i = 0; i < trimmed.length; i++) {
      let code = trimmed.charCodeAt(i), byte = code <= 255 ? code : CP1252_TO_BYTE.get(code);
      if (byte === void 0) return trimmed;
      byte >= 128 && (hasHighByte = !0), bytes[i] = byte;
    }
    if (!hasHighByte) return trimmed;
    try {
      return utf8Decoder.decode(bytes).trim();
    } catch {
      return trimmed;
    }
  }
  function normalizeRecord(record) {
    return {
      ...record,
      comicTitle: normalizeTitle(record.comicTitle),
      chapterTitle: normalizeTitle(record.chapterTitle)
    };
  }
  var knownComics = /* @__PURE__ */ new Set();
  function historyKey(comicPath) {
    return `${HISTORY_KEY_PREFIX}${comicPath}`;
  }
  async function listHistoryKeys() {
    return (await listGmKeys()).filter((key) => key.startsWith(HISTORY_KEY_PREFIX));
  }
  async function countLocalComicHistory() {
    return (await listHistoryKeys()).length;
  }
  async function exportLocalComicHistory() {
    let keys = await listHistoryKeys(), entries = (await Promise.all(
      keys.map(async (key) => {
        let record = await readGmJson(key, null);
        return record ? [key.slice(HISTORY_KEY_PREFIX.length), normalizeRecord(record)] : null;
      })
    )).filter((pair) => pair !== null).sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    return Object.fromEntries(entries);
  }
  async function clearLocalComicHistory() {
    let keys = await listHistoryKeys();
    await Promise.all(keys.map((key) => deleteGmValue(key))), knownComics.clear();
  }
  async function getLocalComicHistory(comicPath) {
    let record = await readGmJson(historyKey(comicPath), null);
    return record ? (knownComics.add(comicPath), normalizeRecord(record)) : null;
  }
  async function saveLocalComicHistory(comicPath, record) {
    let key = historyKey(comicPath), isNewComic = !knownComics.has(comicPath) && await readGmJson(key, null) === null;
    await writeGmJson(
      key,
      normalizeRecord({ ...record, updatedAt: record.updatedAt ?? Date.now() })
    ), knownComics.add(comicPath), isNewComic && await pruneExcessHistory();
  }
  async function syncCloudHistory(items) {
    let updated = [];
    for (let item of items) {
      let local = await getLocalComicHistory(item.comicPath);
      !local || local.chapterUuid !== item.chapterUuid ? (await saveLocalComicHistory(item.comicPath, {
        comicTitle: item.comicTitle || local?.comicTitle || "",
        chapterUuid: item.chapterUuid,
        chapterTitle: item.chapterTitle,
        pageNum: null,
        totalPages: null
      }), updated.push(item.comicPath)) : (item.chapterTitle && !local.chapterTitle || item.comicTitle && !local.comicTitle) && (await saveLocalComicHistory(item.comicPath, {
        ...local,
        comicTitle: local.comicTitle || item.comicTitle,
        chapterTitle: local.chapterTitle || item.chapterTitle
      }), updated.push(item.comicPath));
    }
    return updated;
  }
  async function pruneExcessHistory() {
    let keys = await listHistoryKeys(), excess = keys.length - MAX_HISTORY_COMICS;
    if (excess <= 0) return;
    let entries = await Promise.all(
      keys.map(async (key) => ({
        key,
        updatedAt: (await readGmJson(key, null))?.updatedAt ?? 0
      }))
    );
    entries.sort((a, b) => a.updatedAt - b.updatedAt);
    for (let { key } of entries.slice(0, excess))
      await deleteGmValue(key), knownComics.delete(key.slice(HISTORY_KEY_PREFIX.length));
  }

  // src/site/protocol.ts
  var CHAPTER_PATH_RE = /^\/comic\/([^/]+)\/chapter\/([^/?#]+)/, COMIC_PATH_RE = /^\/comic\/([^/?#]+)\/?$/, H5_COMIC_PATH_RE = /^\/h5\/details\/(?:comic|1)\/([^/?#]+)\/?$/, H5_CHAPTER_PATH_RE = /^\/h5\/comicContent\/[^/]+\/[^/?#]+\/?$/;
  function isH5Path(pathname) {
    return pathname === "/h5" || pathname.startsWith("/h5/");
  }
  function isH5ChapterPath(pathname) {
    return H5_CHAPTER_PATH_RE.test(pathname);
  }
  function isH5BrowseHistoryPath(pathname) {
    return pathname === "/h5/personal/personalRecord" || pathname === "/h5/personal/personalRecord/";
  }
  function getBrowseHistoryPath(pathname) {
    return isH5Path(pathname) ? "/h5/personal/personalRecord" : "/web/person/liulan";
  }
  function parseComicUrl(rawUrl) {
    let parsed = new URL(rawUrl, window.location.href), pc = parsed.pathname.match(COMIC_PATH_RE);
    if (pc?.[1])
      return { mode: "pc", origin: parsed.origin, comicPath: decodeURIComponent(pc[1]), href: parsed.href };
    let h5 = parsed.pathname.match(H5_COMIC_PATH_RE);
    return h5?.[1] ? { mode: "h5", origin: parsed.origin, comicPath: decodeURIComponent(h5[1]), href: parsed.href } : null;
  }
  function parseChapterUrl(rawUrl) {
    let parsed = new URL(rawUrl, window.location.href), match = parsed.pathname.match(CHAPTER_PATH_RE);
    return !match?.[1] || !match[2] ? null : {
      origin: parsed.origin,
      comicPath: decodeURIComponent(match[1]),
      chapterUuid: decodeURIComponent(match[2]),
      href: parsed.href
    };
  }
  function buildPcChapterUrl(targetDomain, comicPath, chapterUuid) {
    return `https://${targetDomain}/comic/${encodeURIComponent(comicPath)}/chapter/${encodeURIComponent(chapterUuid)}`;
  }
  function resolveAdjacentChapterUrl(anchor, baseUrl) {
    if (!anchor || anchor.classList.contains("prev-null") || anchor.classList.contains("next-null"))
      return null;
    let rawHref = anchor.getAttribute("href")?.trim();
    return rawHref ? parseChapterUrl(new URL(rawHref, baseUrl).href)?.href ?? null : null;
  }
  async function decryptChapterImagesFromDocument(doc) {
    let { cct, contentKey } = extractChapterPayload(doc), encoder = new TextEncoder(), cryptoKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode(cct),
      { name: "AES-CBC" },
      !1,
      ["decrypt"]
    ), plainBuffer = await crypto.subtle.decrypt(
      { name: "AES-CBC", iv: encoder.encode(contentKey.slice(0, 16)) },
      cryptoKey,
      hexToBytes(contentKey.slice(16))
    );
    return JSON.parse(new TextDecoder().decode(plainBuffer)).map((entry) => entry.url).filter((url) => !!url);
  }
  function extractChapterPayload(doc) {
    let cct = "", contentKey = "";
    for (let script of doc.scripts)
      if (!(script.src || !script.textContent) && (cct || (cct = script.textContent.match(/\bcct\s*=\s*(['"])([^'"]+)\1/)?.[2] ?? ""), contentKey || (contentKey = script.textContent.match(/\bcontentKey\s*=\s*(['"])([^'"]+)\1/)?.[2] ?? ""), cct && contentKey))
        return { cct, contentKey };
    throw new Error("Could not find chapter image payload on this page.");
  }
  function hexToBytes(hex) {
    let bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
    for (let i = 0; i < bytes.length; i += 1)
      bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return bytes;
  }

  // src/settings.ts
  var SETTINGS_STORAGE_KEY = "copypeek:site-settings", DEFAULT_READER_DOMAINS = [
    "www.mangacopy.com",
    "www.2026copy.com"
  ], DEFAULT_READER_DOMAINS_TEXT = DEFAULT_READER_DOMAINS.join(", "), DEFAULT_SETTINGS = {
    readerEnabled: !0,
    h5OpenInOtherDomain: !0,
    hideH5Notice: !0,
    readerDomains: ""
  };
  async function loadCopyPeekSettings() {
    let saved = await readGmJson(SETTINGS_STORAGE_KEY, {});
    return { ...DEFAULT_SETTINGS, ...saved };
  }
  function saveCopyPeekSettings(settings) {
    return writeGmJson(SETTINGS_STORAGE_KEY, settings);
  }
  function mountCopyPeekSettings(initial, onChange, onHistoryCleared) {
    mountSettingsMenu({
      id: "copypeek",
      title: "CopyPeek",
      initial,
      items: [
        { key: "hideH5Notice", label: "隐藏公告" },
        { key: "readerEnabled", label: "阅读器" },
        { key: "h5OpenInOtherDomain", label: "H5 下用其他域名阅读" },
        {
          type: "text",
          key: "readerDomains",
          label: "阅读器域名列表（逗号分隔）",
          placeholder: DEFAULT_READER_DOMAINS_TEXT
        }
      ],
      sections: [
        {
          title: "本地历史",
          getSubtitle: async () => `${await countLocalComicHistory()} 条`,
          actions: [
            {
              label: "手动拉取云端（打开后翻页）",
              fullWidth: !0,
              onClick: () => {
                window.open(getBrowseHistoryPath(window.location.pathname), "_blank", "noopener");
              }
            },
            {
              label: "导出",
              onClick: async () => {
                let data = await exportLocalComicHistory(), stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "");
                downloadJsonFile(`copypeek-history-${stamp}.json`, data);
              }
            },
            {
              label: "清空",
              danger: !0,
              onClick: async ({ refresh }) => {
                let count = await countLocalComicHistory();
                count !== 0 && window.confirm(`确定清空全部 ${count} 条本地历史记录吗？`) && (await clearLocalComicHistory(), await refresh(), onHistoryCleared?.());
              }
            }
          ]
        }
      ],
      onChange: (next, prev) => {
        saveCopyPeekSettings(next), onChange(next, prev);
      }
    });
  }
  function downloadJsonFile(filename, data) {
    let blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8"
    }), url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url, link.download = filename, document.body.append(link), link.click(), link.remove(), window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function resolveOtherReaderDomain(domainsText, currentHost) {
    let parsed = domainsText.split(/[,，\s]+/).map(normalizeHost).filter(Boolean), candidates = parsed.length > 0 ? parsed : DEFAULT_READER_DOMAINS, currentBare = stripWww(normalizeHost(currentHost));
    return candidates.find((domain) => stripWww(domain) !== currentBare) ?? null;
  }
  function normalizeHost(raw) {
    return raw.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0] ?? "";
  }
  function stripWww(host) {
    return host.startsWith("www.") ? host.slice(4) : host;
  }

  // src/site/chapter.ts
  async function parseChapterDocument(doc, pageUrl) {
    let identity = parseChapterUrl(pageUrl);
    if (!identity)
      throw new Error("Not a CopyManga chapter page.");
    let images = await decryptChapterImagesFromDocument(doc);
    if (images.length === 0)
      throw new Error("Chapter contains no images.");
    let headerText = doc.querySelector("h4.header")?.textContent?.trim() ?? "", slashIndex = headerText.indexOf("/"), comicTitle = slashIndex > 0 ? headerText.slice(0, slashIndex).trim() : headerText, chapterTitle = slashIndex > 0 ? headerText.slice(slashIndex + 1).trim() : headerText || identity.chapterUuid;
    return {
      url: identity.href,
      comicPath: identity.comicPath,
      chapterUuid: identity.chapterUuid,
      comicTitle,
      chapterTitle,
      documentTitle: doc.title?.trim() || `${comicTitle} - ${chapterTitle}`,
      prevUrl: resolveAdjacentChapterUrl(
        doc.querySelector(".comicContent-prev:not(.index):not(.list) a"),
        identity.href
      ),
      nextUrl: resolveAdjacentChapterUrl(
        doc.querySelector(".comicContent-next a"),
        identity.href
      ),
      images
    };
  }
  async function fetchChapter(chapterUrl, signal) {
    let response = await fetch(chapterUrl, {
      credentials: "include",
      signal
    });
    if (!response.ok)
      throw new Error(`Failed to load chapter (${response.status}).`);
    let html = await response.text(), doc = new DOMParser().parseFromString(html, "text/html");
    return parseChapterDocument(doc, response.url || chapterUrl);
  }

  // src/site/vue.ts
  function getPageWindow() {
    return unsafeWindow;
  }
  function getVueInstance(el) {
    return el?.__vue__ ?? null;
  }
  function watchRouteChanges(onRoute) {
    let lastHref = window.location.href, check = () => {
      window.location.href !== lastHref && (lastHref = window.location.href, onRoute());
    };
    window.addEventListener("popstate", check), window.addEventListener("hashchange", check), new MutationObserver(check).observe(document.getElementById("app") ?? document.body, {
      childList: !0,
      subtree: !0
    });
  }

  // src/site/cloudSync.ts
  var BROWSE_API_RE = /\/api\/(?:kb\/web\/browses|v3\/member\/browse\/comics)(?:\?|$)/, COLLECT_API_RE = /\/api\/v3\/member\/(?:collect\/comics|collects\/comic\/list)(?:\?|$)/, COMIC_QUERY_API_RE = /\/api\/v3\/comic2\/([^/?#]+)\/query(?:\?|$)/;
  function isPersonPath(pathname) {
    return pathname.startsWith("/web/person/");
  }
  function watchCloudBrowseResponses(onItems) {
    let pageWin = getPageWindow();
    hookXhr(pageWin, onItems), hookFetch(pageWin, onItems);
  }
  function hookXhr(pageWin, onItems) {
    let proto = pageWin.XMLHttpRequest.prototype, origOpen = proto.open, origSend = proto.send, urls = /* @__PURE__ */ new WeakMap();
    proto.open = function(method, url, ...rest) {
      return urls.set(this, String(url)), origOpen.call(this, method, url, ...rest);
    }, proto.send = function(body) {
      let url = urls.get(this) ?? "";
      return isWatchedUrl(url) && this.addEventListener("load", () => {
        this.status === 200 && ingest(url, this.responseText, onItems);
      }), origSend.call(this, body);
    };
  }
  function hookFetch(pageWin, onItems) {
    let origFetch = pageWin.fetch.bind(pageWin);
    pageWin.fetch = async (input, init) => {
      let response = await origFetch(input, init), url = typeof input == "string" ? input : input instanceof URL ? input.href : input.url;
      return response.ok && isWatchedUrl(url) && response.clone().text().then((text) => ingest(url, text, onItems)), response;
    };
  }
  function isWatchedUrl(url) {
    return BROWSE_API_RE.test(url) || COLLECT_API_RE.test(url) || COMIC_QUERY_API_RE.test(url);
  }
  function ingest(url, text, onItems) {
    let results;
    try {
      results = JSON.parse(text).results;
    } catch {
      return;
    }
    if (!results) return;
    let queryMatch = url.match(COMIC_QUERY_API_RE);
    if (queryMatch) {
      let browse = results.browse, comic = results.comic, comicPath = browse?.path_word || decodeURIComponent(queryMatch[1] ?? ""), chapterUuid = browse?.chapter_uuid || browse?.chapter_id || "";
      comicPath && chapterUuid && onItems([
        {
          comicPath,
          comicTitle: (comic?.name || browse?.comic_name || "").trim(),
          chapterUuid,
          chapterTitle: browse?.chapter_name?.trim() ?? ""
        }
      ]);
      return;
    }
    let list = results.list;
    if (!Array.isArray(list)) return;
    let isCollect = COLLECT_API_RE.test(url), items = [];
    for (let row of list) {
      let comic = row.comic, comicPath = comic?.path_word;
      if (!comicPath) continue;
      let comicTitle = (comic?.name || "").trim();
      if (isCollect) {
        let last = row.last_browse, chapterUuid = last?.last_browse_id || last?.chapter_uuid || last?.chapter_id || "";
        if (!chapterUuid) continue;
        items.push({
          comicPath,
          comicTitle,
          chapterUuid,
          chapterTitle: (last?.last_browse_name || last?.chapter_name || "").trim()
        });
      } else {
        let chapterUuid = String(row.last_chapter_id || row.last_chapter_uuid || "");
        if (!chapterUuid) continue;
        items.push({
          comicPath,
          comicTitle,
          chapterUuid,
          chapterTitle: String(row.last_chapter_name || "").trim()
        });
      }
    }
    items.length > 0 && onItems(items);
  }

  // src/site/comicPage.ts
  var STYLE_ID = "copypeek-comic-page-style", CONTINUE_ATTR = "data-copypeek-continue", CURRENT_CHAPTER_ATTR = "data-copypeek-current-chapter", CHAPTERS_PER_PAGE = 50, COMIC_PAGE_CSS = `
a[${CONTINUE_ATTR}="true"] {
  background: #2f7d4b !important;
  border-color: #2f7d4b !important;
  color: #fff !important;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
a[${CONTINUE_ATTR}="true"]:hover {
  background: #25663c !important;
  border-color: #25663c !important;
}
a[${CURRENT_CHAPTER_ATTR}="true"] li {
  border-color: #2f7d4b !important;
  background: rgba(47, 125, 75, 0.14) !important;
  color: #1f5c35 !important;
  font-weight: 700 !important;
}
`;
  function mountComicPage(comic, options = {}) {
    return comic.mode === "h5" ? mountH5ComicPage(comic.comicPath, options) : mountPcComicPage();
  }
  function mountPcComicPage() {
    injectComicPageStyle();
    let activeProgress = null, pagedByPane = /* @__PURE__ */ new WeakMap(), readBtn = document.querySelector("a.comicParticulars-botton");
    readBtn?.addEventListener("click", (event) => {
      if (!activeProgress || readBtn.getAttribute(CONTINUE_ATTR) !== "true") return;
      let targetLink = findChapterLinkInDom(activeProgress.chapterUuid);
      targetLink && (event.preventDefault(), targetLink.click());
    });
    let observer = new MutationObserver(() => renderProgress()), renderProgress = () => {
      if (!activeProgress) return;
      let { chapterUuid } = activeProgress, matchedLink = highlightCurrentChapter(chapterUuid);
      readBtn && matchedLink && updateReadButton(readBtn, activeProgress, matchedLink), revealChapterInActivePanes(chapterUuid, pagedByPane), observer.takeRecords();
    };
    return observer.observe(document.querySelector(".table-default") ?? document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["class"]
    }), {
      setProgress: (progress) => {
        activeProgress = progress, renderProgress();
      },
      dispose: () => {
        observer.disconnect();
      }
    };
  }
  function injectComicPageStyle() {
    if (document.getElementById(STYLE_ID)) return;
    let style2 = document.createElement("style");
    style2.id = STYLE_ID, style2.textContent = COMIC_PAGE_CSS, document.head.append(style2);
  }
  function findChapterLinkInDom(chapterUuid) {
    let suffix = `/chapter/${CSS.escape(chapterUuid)}`;
    return document.querySelector(`.tab-pane.active a[href*="${suffix}"]`) ?? document.querySelector(`.tab-content a[href*="${suffix}"]`);
  }
  function updateReadButton(readBtn, progress, matchedLink) {
    readBtn.getAttribute(CONTINUE_ATTR) !== "true" && readBtn.setAttribute(CONTINUE_ATTR, "true");
    let matchedHref = matchedLink.getAttribute("href");
    matchedHref && readBtn.getAttribute("href") !== matchedHref && readBtn.setAttribute("href", matchedHref);
    let pageSuffix = progress.pageNum ? progress.totalPages ? ` (${progress.pageNum}/${progress.totalPages})` : ` (P.${progress.pageNum})` : "", chapterLabel = progress.chapterTitle || matchedLink.textContent?.trim() || "", nextTitle = chapterLabel ? `${chapterLabel}${pageSuffix}` : "";
    readBtn.textContent !== "繼續閱讀" && (readBtn.textContent = "繼續閱讀"), readBtn.title !== nextTitle && (readBtn.title = nextTitle);
  }
  function highlightCurrentChapter(chapterUuid) {
    for (let marked of document.querySelectorAll(`a[${CURRENT_CHAPTER_ATTR}]`))
      marked.getAttribute("href")?.includes(`/chapter/${chapterUuid}`) || marked.removeAttribute(CURRENT_CHAPTER_ATTR);
    let links = document.querySelectorAll(
      `.tab-content a[href*="/chapter/${CSS.escape(chapterUuid)}"]`
    );
    for (let link of links)
      link.setAttribute(CURRENT_CHAPTER_ATTR, "true");
    return findChapterLinkInDom(chapterUuid);
  }
  function revealChapterInActivePanes(chapterUuid, pagedByPane) {
    let needle = `/chapter/${chapterUuid}`;
    for (let pane of document.querySelectorAll(".tab-pane.active")) {
      if (pagedByPane.get(pane) === chapterUuid) continue;
      let index = Array.from(pane.querySelectorAll('ul a[href*="/chapter/"]')).findIndex((link) => link.getAttribute("href")?.includes(needle));
      if (index === -1) continue;
      let targetPage = Math.floor(index / CHAPTERS_PER_PAGE) + 1, pageAll = pane.querySelector(":scope > .page-all");
      if (!pageAll) {
        pagedByPane.set(pane, chapterUuid);
        continue;
      }
      let activeItem = pageAll.querySelector(".page-all-item.active");
      if (!activeItem?.classList.contains("pageDisabled")) continue;
      (Number.parseInt(activeItem.textContent?.trim() ?? "1", 10) === targetPage || jumpPaginatorToPage(pageAll, targetPage)) && pagedByPane.set(pane, chapterUuid);
    }
  }
  function jumpPaginatorToPage(pageAll, targetPage) {
    let targetText = String(targetPage);
    for (let item of pageAll.querySelectorAll(".page-all-item"))
      if (item.style.display !== "none" && item.textContent?.trim() === targetText)
        return item.click(), !0;
    let input = pageAll.querySelector(".page-skip input"), goBtn = pageAll.querySelector("a.go");
    return input && goBtn ? (input.value = targetText, goBtn.click(), !0) : !1;
  }
  function mountH5ComicPage(comicPath, options) {
    let activeProgress = null, observer = new MutationObserver(() => renderProgress()), renderProgress = () => {
      if (!activeProgress) return;
      let detailsVm = getDetailsVue(), targets = [];
      detailsVm?.paramsPathWord === comicPath && targets.push(detailsVm);
      for (let listEl of getPageWindow().document.querySelectorAll("main.details .chapterList")) {
        let listVm = getChapterListVue(listEl);
        listVm && targets.push(listVm);
      }
      for (let vm of targets)
        !vm.lastBrowse || vm.lastBrowse.hasLastRead && vm.lastBrowse.chapter_uuid === activeProgress.chapterUuid || (vm.lastBrowse = {
          hasLastRead: !0,
          path_word: comicPath,
          chapter_uuid: activeProgress.chapterUuid,
          comic_uuid: vm.details?.comic?.uuid ?? vm.lastBrowse.comic_uuid ?? "",
          chapter_name: activeProgress.chapterTitle || vm.lastBrowse.chapter_name || ""
        });
      observer.takeRecords();
    }, onClick = (event) => {
      if (!options.onH5OpenChapter || !(event.target instanceof Element)) return;
      let chapterItem = event.target.closest(".chapterList .chapterItem");
      if (chapterItem) {
        if (chapterItem.id === "disabled") return;
        let uuid = resolveClickedChapterUuid(chapterItem);
        uuid && options.onH5OpenChapter(uuid) && (event.preventDefault(), event.stopImmediatePropagation());
        return;
      }
      let readButton = event.target.closest(
        ".detailsTextContentItem button.publicBackgroundColor"
      );
      if (readButton && !readButton.disabled) {
        let uuid = resolveDetailReadButtonUuid(readButton, activeProgress);
        uuid && options.onH5OpenChapter(uuid) && (event.preventDefault(), event.stopImmediatePropagation());
      }
    };
    return document.addEventListener("click", onClick, !0), observer.observe(document.getElementById("app") ?? document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["class"],
      characterData: !0
    }), {
      setProgress: (progress) => {
        activeProgress = progress, renderProgress();
      },
      dispose: () => {
        observer.disconnect(), document.removeEventListener("click", onClick, !0);
      }
    };
  }
  function getDetailsVue() {
    return getVueInstance(getPageWindow().document.querySelector("main.details"));
  }
  function getChapterListVue(listEl) {
    let vm = getVueInstance(listEl.closest("main:not(.details)"));
    return vm?.pageData ? vm : null;
  }
  function resolveClickedChapterUuid(chapterItem) {
    let listEl = chapterItem.closest(".chapterList");
    if (!listEl) return null;
    let index = Array.from(listEl.querySelectorAll(".chapterItem")).indexOf(chapterItem), entry = getChapterListVue(listEl)?.pageData?.list?.[index];
    return entry?.uuid && entry.size !== 0 ? entry.uuid : null;
  }
  function resolveDetailReadButtonUuid(readButton, progress) {
    if (progress?.chapterUuid) return progress.chapterUuid;
    let vm = getVueInstance(readButton.closest("main.details")) ?? getDetailsVue();
    return vm?.lastBrowse?.chapter_uuid || vm?.list?.list?.[0]?.uuid || null;
  }

  // src/site/h5Notice.ts
  var NOTICE_SELECTOR = "#systemConfirm", CONTENT_SELECTOR = ".van-dialog__content > div", BUTTON_SELECTOR = ".van-dialog__content button";
  function watchH5Notice(handlers) {
    let boundButtons = /* @__PURE__ */ new WeakSet(), autoDismissed = !1, readVisibleNotice = () => {
      let dialog = document.querySelector(NOTICE_SELECTOR);
      if (!dialog || dialog.style.display === "none") return null;
      let content = dialog.querySelector(CONTENT_SELECTOR), button = dialog.querySelector(BUTTON_SELECTOR), text = content?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      return !text || !button ? null : { text, button };
    }, check = () => {
      let notice = readVisibleNotice();
      if (!notice) {
        autoDismissed = !1;
        return;
      }
      boundButtons.has(notice.button) || (boundButtons.add(notice.button), notice.button.addEventListener("click", (event) => {
        if (!event.isTrusted) return;
        let current = readVisibleNotice();
        current && handlers.onUserDismiss(current.text);
      }, !0)), !autoDismissed && handlers.shouldAutoDismiss(notice.text) && (autoDismissed = !0, notice.button.click());
    };
    return new MutationObserver(check).observe(document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["style"]
    }), check(), { check };
  }

  // src/site/h5RecordPage.ts
  function mountH5RecordPage() {
    let apply = () => {
      let comic = getVueInstance(document.querySelector("main.personalRecord"))?.dataV2?.comic;
      return comic ? (comic.contentShow = !1, !0) : !1;
    };
    if (apply()) return () => {
    };
    let observer = new MutationObserver(() => {
      apply() && observer.disconnect();
    });
    return observer.observe(document.querySelector("#app") ?? document.body, {
      childList: !0,
      subtree: !0
    }), () => observer.disconnect();
  }

  // src/index.ts
  function sanitizeFilePart(value) {
    return value.replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "") || "chapter";
  }
  function chapterInfo(chapter) {
    return {
      title: chapter.chapterTitle || chapter.comicTitle,
      hasPrev: chapter.prevUrl !== null,
      hasNext: chapter.nextUrl !== null
    };
  }
  function chapterSource(chapter) {
    let safeComic = sanitizeFilePart(chapter.comicPath), safeChapter = sanitizeFilePart(chapter.chapterTitle || chapter.chapterUuid);
    return createImageListSource({
      images: chapter.images,
      pageUrl: chapter.url,
      fileName: (pageNum, _url, ext) => `${safeComic}-${safeChapter}-p${pageNum}.${ext}`
    });
  }
  function injectChapterReader() {
    (async () => {
      let current = await parseChapterDocument(document, window.location.href), pending = null, saved = await getLocalComicHistory(current.comicPath), resumedPage = saved?.chapterUuid === current.chapterUuid && saved.pageNum ? saved.pageNum : 1, recordProgress = (chapter, pageNum) => {
        saveLocalComicHistory(chapter.comicPath, {
          comicTitle: chapter.comicTitle,
          chapterUuid: chapter.chapterUuid,
          chapterTitle: chapter.chapterTitle,
          pageNum,
          totalPages: chapter.images.length
        });
      };
      recordProgress(current, resumedPage), await mountUserscriptReadingView("copypeek", {
        source: chapterSource(current),
        preview: !1,
        autoOpen: !0,
        tapEndToExit: !1,
        initialProgress: resumedPage,
        onProgress: (page) => {
          page.pageNum && recordProgress(current, page.pageNum);
        },
        onEnd: () => {
          recordProgress(current, current.images.length);
        },
        chapters: {
          initial: chapterInfo(current),
          loadChapter: async (direction, signal) => {
            let targetUrl = direction === "prev" ? current.prevUrl : current.nextUrl;
            if (!targetUrl) return null;
            let loaded = await fetchChapter(targetUrl, signal);
            return signal?.aborted ? null : (pending = { chapter: loaded, direction }, { source: chapterSource(loaded), chapter: chapterInfo(loaded) });
          },
          onChapterChanged: () => {
            if (!pending) return;
            let { chapter, direction } = pending;
            current = chapter, pending = null, window.history.replaceState(window.history.state, "", current.url), current.documentTitle && (document.title = current.documentTitle), recordProgress(current, direction === "prev" ? current.images.length : 1);
          }
        }
      });
    })().catch((error) => {
      console.error("[copypeek] Failed to initialize chapter reader", error);
    });
  }
  function injectComicPage(comic, onH5OpenChapter) {
    let page = mountComicPage(comic, { onH5OpenChapter }), refresh = () => {
      getLocalComicHistory(comic.comicPath).then((progress) => page.setProgress(progress));
    }, refreshOnReturn = () => window.setTimeout(refresh, 200), onVisibility = () => {
      document.visibilityState === "visible" && refreshOnReturn();
    };
    return refresh(), document.addEventListener("visibilitychange", onVisibility), window.addEventListener("focus", refreshOnReturn), window.addEventListener("pageshow", refreshOnReturn), {
      refresh,
      dispose: () => {
        document.removeEventListener("visibilitychange", onVisibility), window.removeEventListener("focus", refreshOnReturn), window.removeEventListener("pageshow", refreshOnReturn), page.dispose();
      }
    };
  }
  function mountH5ChapterTip() {
    let host = document.createElement("div"), shadow = host.attachShadow({ mode: "open" }), style2 = document.createElement("style");
    style2.textContent = `
    :host {
      all: initial;
      position: fixed;
      left: 16px;
      right: 66px;
      bottom: 16px;
      z-index: 2147483625;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
    }
    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 12px;
      border: 1px solid rgba(0, 0, 0, 0.1);
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
      color: #1d1d1f;
      font-size: 12px;
      line-height: 1.4;
    }
    button {
      flex: none;
      width: 22px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.08);
      color: #1d1d1f;
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
    }
  `;
    let bar = document.createElement("div");
    bar.className = "bar";
    let text = document.createElement("span");
    text.textContent = "CopyPeek 不支持 H5 阅读，请在浏览器切换为「请求桌面网站」";
    let closeBtn = document.createElement("button");
    return closeBtn.type = "button", closeBtn.textContent = "×", closeBtn.addEventListener("click", () => host.remove()), bar.append(text, closeBtn), shadow.append(style2, bar), document.body.append(host), () => host.remove();
  }
  function whenDomReady(run) {
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run, { once: !0 }) : run();
  }
  var SEEN_H5_NOTICE_KEY = "copypeek:seen-h5-notice", activeComicPath = null, refreshActiveComic = null;
  (isPersonPath(window.location.pathname) || isH5Path(window.location.pathname)) && watchCloudBrowseResponses((items) => {
    syncCloudHistory(items).then((updated) => {
      activeComicPath && updated.includes(activeComicPath) && refreshActiveComic?.();
    });
  });
  whenDomReady(() => {
    (async () => {
      let settings = await loadCopyPeekSettings(), readerMounted = !1, checkH5Notice = null, startReader = () => {
        readerMounted || (readerMounted = !0, injectChapterReader());
      };
      if (mountCopyPeekSettings(
        settings,
        (next, prev) => {
          settings = next, next.hideH5Notice && !prev.hideH5Notice && checkH5Notice?.(), parseChapterUrl(window.location.href) && next.readerEnabled && !prev.readerEnabled && startReader();
        },
        () => refreshActiveComic?.()
      ), isH5Path(window.location.pathname)) {
        let seenNotice = await readGmJson(SEEN_H5_NOTICE_KEY, "");
        checkH5Notice = watchH5Notice({
          shouldAutoDismiss: (text) => settings.hideH5Notice && text === seenNotice,
          onUserDismiss: (text) => {
            seenNotice = text, writeGmJson(SEEN_H5_NOTICE_KEY, text);
          }
        }).check;
        let activeKey = null, disposeActive = null, openChapterInOtherDomain = (comicPath, chapterUuid) => {
          if (!settings.h5OpenInOtherDomain) return !1;
          let targetDomain = resolveOtherReaderDomain(settings.readerDomains, window.location.host);
          return targetDomain ? (window.open(buildPcChapterUrl(targetDomain, comicPath, chapterUuid), "_blank", "noopener"), !0) : !1;
        }, syncH5 = () => {
          if (isH5ChapterPath(window.location.pathname)) {
            if (activeKey === "h5-chapter") return;
            disposeActive?.(), activeComicPath = null, refreshActiveComic = null, activeKey = "h5-chapter", disposeActive = mountH5ChapterTip();
            return;
          }
          if (isH5BrowseHistoryPath(window.location.pathname)) {
            if (activeKey === "h5-record") return;
            disposeActive?.(), activeComicPath = null, refreshActiveComic = null, activeKey = "h5-record", disposeActive = mountH5RecordPage();
            return;
          }
          let comic2 = parseComicUrl(window.location.href), nextKey = comic2 ? `h5-comic:${comic2.comicPath}` : null;
          if (nextKey !== activeKey)
            if (disposeActive?.(), activeKey = nextKey, comic2) {
              let handle = injectComicPage(
                comic2,
                (chapterUuid) => openChapterInOtherDomain(comic2.comicPath, chapterUuid)
              );
              activeComicPath = comic2.comicPath, refreshActiveComic = handle.refresh, disposeActive = handle.dispose;
            } else
              activeComicPath = null, refreshActiveComic = null, disposeActive = null;
        };
        syncH5(), watchRouteChanges(syncH5);
        return;
      }
      if (parseChapterUrl(window.location.href)) {
        settings.readerEnabled && startReader();
        return;
      }
      let comic = parseComicUrl(window.location.href);
      if (comic) {
        let handle = injectComicPage(comic);
        activeComicPath = comic.comicPath, refreshActiveComic = handle.refresh;
      }
    })();
  });
})();
/*! Bundled license information:

lucide-solid/dist/esm/defaultAttributes.mjs:
lucide-solid/dist/esm/context.mjs:
lucide-solid/dist/esm/shared/src/utils/hasA11yProp.mjs:
lucide-solid/dist/esm/shared/src/utils/mergeClasses.mjs:
lucide-solid/dist/esm/shared/src/utils/toKebabCase.mjs:
lucide-solid/dist/esm/shared/src/utils/toCamelCase.mjs:
lucide-solid/dist/esm/shared/src/utils/toPascalCase.mjs:
lucide-solid/dist/esm/Icon.mjs:
lucide-solid/dist/esm/icons/arrow-down.mjs:
lucide-solid/dist/esm/icons/arrow-left.mjs:
lucide-solid/dist/esm/icons/arrow-right.mjs:
lucide-solid/dist/esm/icons/arrow-up.mjs:
lucide-solid/dist/esm/icons/book-open.mjs:
lucide-solid/dist/esm/icons/check.mjs:
lucide-solid/dist/esm/icons/chevron-left.mjs:
lucide-solid/dist/esm/icons/chevron-right.mjs:
lucide-solid/dist/esm/icons/columns-2.mjs:
lucide-solid/dist/esm/icons/copy.mjs:
lucide-solid/dist/esm/icons/download.mjs:
lucide-solid/dist/esm/icons/ellipsis-vertical.mjs:
lucide-solid/dist/esm/icons/external-link.mjs:
lucide-solid/dist/esm/icons/file.mjs:
lucide-solid/dist/esm/icons/grid-2x2.mjs:
lucide-solid/dist/esm/icons/heart.mjs:
lucide-solid/dist/esm/icons/history.mjs:
lucide-solid/dist/esm/icons/house.mjs:
lucide-solid/dist/esm/icons/hand.mjs:
lucide-solid/dist/esm/icons/info.mjs:
lucide-solid/dist/esm/icons/locate-fixed.mjs:
lucide-solid/dist/esm/icons/maximize.mjs:
lucide-solid/dist/esm/icons/minimize.mjs:
lucide-solid/dist/esm/icons/move-horizontal.mjs:
lucide-solid/dist/esm/icons/move-vertical.mjs:
lucide-solid/dist/esm/icons/palette.mjs:
lucide-solid/dist/esm/icons/panel-top.mjs:
lucide-solid/dist/esm/icons/panel-top-dashed.mjs:
lucide-solid/dist/esm/icons/pencil.mjs:
lucide-solid/dist/esm/icons/play.mjs:
lucide-solid/dist/esm/icons/refresh-cw.mjs:
lucide-solid/dist/esm/icons/rows-3.mjs:
lucide-solid/dist/esm/icons/scan-line.mjs:
lucide-solid/dist/esm/icons/search.mjs:
lucide-solid/dist/esm/icons/settings.mjs:
lucide-solid/dist/esm/icons/sparkles.mjs:
lucide-solid/dist/esm/icons/star.mjs:
lucide-solid/dist/esm/icons/x.mjs:
lucide-solid/dist/esm/icons/zoom-in.mjs:
lucide-solid/dist/esm/icons/zoom-out.mjs:
  (**
   * @license lucide-solid v1.26.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
