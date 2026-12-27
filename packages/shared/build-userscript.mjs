import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { solidPlugin } from "esbuild-plugin-solid";

const sharedDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(sharedDir, "../..");
const require = createRequire(import.meta.url);
const gm4Polyfill = readFileSync(require.resolve("gm4-polyfill"), "utf8");

export async function buildUserscript(config) {
  const debugBuild = process.env.PEEKS_DEBUG === "true";
  const releaseBuild = process.env.PEEKS_RELEASE_BUILD === "true";
  const baseVersion = commitTimeVersion(config.version);
  const version = releaseBuild ? baseVersion : `${baseVersion}-dev.${devTimeStamp()}`;
  const installUrl = userscriptInstallUrl(config, releaseBuild);
  const grants = [
    "GM.getValue",
    "GM.setValue",
    "GM.deleteValue",
    "GM.listValues",
    "GM.registerMenuCommand",
    "GM.download",
    "GM_getValue",
    "GM_setValue",
    "GM_deleteValue",
    "GM_listValues",
    "GM_registerMenuCommand",
    "GM_download",
    ...(config.extraGrants ?? []),
  ];

  const metadata = [
    "// ==UserScript==",
    `// @name         ${config.name}`,
    `// @namespace    https://github.com/yamipot/peeks`,
    `// @version      ${version}`,
    `// @description  ${config.description}`,
    ...(config.descriptionZh ? [`// @description:zh-CN  ${config.descriptionZh}`] : []),
    "// @license      MIT",
    ...config.matches.map((pattern) => `// @match        ${pattern}`),
    ...grants.map((grant) => `// @grant        ${grant}`),
    `// @run-at       ${config.runAt ?? "document-end"}`,
    "// @noframes",
    `// @updateURL    ${installUrl}`,
    `// @downloadURL  ${installUrl}`,
    "// ==/UserScript==",
    "",
  ].join("\n");

  mkdirSync(path.dirname(config.outfile), { recursive: true });

  await build({
    entryPoints: [config.entry],
    bundle: true,
    format: "iife",
    target: "es2020",
    charset: "utf8",
    loader: { ".css": "text" },
    plugins: [dedupeSolidPlugin(), solidPlugin()],
    minifySyntax: !debugBuild,
    sourcemap: releaseBuild ? false : "linked",
    banner: { js: `${metadata}\n${gm4Polyfill}` },
    outfile: config.outfile,
  });

  console.log(`[${config.name.toLowerCase()}] built ${path.relative(workspaceDir, config.outfile)}`);
}

function commitTimeVersion(fallback) {
  try {
    return (
      execFileSync("git", ["log", "-1", "--format=%cd", "--date=format-local:%y%m%d.%H%M"], {
        cwd: workspaceDir,
        encoding: "utf-8",
        env: { ...process.env, TZ: "Etc/GMT+4" },
      }).trim() || fallback
    );
  } catch {
    return fallback;
  }
}

function userscriptInstallUrl(config, releaseBuild) {
  if (config.installUrl) return config.installUrl;
  if (releaseBuild && process.env.PEEKS_REPOSITORY) {
    return `https://github.com/${process.env.PEEKS_REPOSITORY}/raw/build-master/${path.basename(config.outfile)}`;
  }
  return pathToFileURL(config.outfile).href;
}

function devTimeStamp() {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Etc/GMT+4",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map((part) => [part.type, part.value]),
  );
  return `${parts.year}${parts.month}${parts.day}.${parts.hour}${parts.minute}`;
}

/** Ensures linked @ehpeek/reader resolves to peeks' single SolidJS runtime. */
function dedupeSolidPlugin() {
  return {
    name: "peeks-dedupe-solid",
    setup(buildApi) {
      buildApi.onResolve({ filter: /^solid-js(\/.*)?$/ }, (args) => {
        if (args.resolveDir.startsWith(workspaceDir)) {
          return undefined;
        }
        return buildApi.resolve(args.path, {
          kind: args.kind,
          resolveDir: sharedDir,
        });
      });
    },
  };
}
