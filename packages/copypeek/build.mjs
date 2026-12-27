import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildUserscript } from "@peeks/shared/build";

const packageDir = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));

await buildUserscript({
  name: "CopyPeek",
  version: pkg.version,
  description: "CopyManga reader powered by EhPeek/reader",
  descriptionZh: "基于 EhPeek reader 的拷贝漫画阅读器",
  entry: path.join(packageDir, "src/index.ts"),
  outfile: path.resolve(packageDir, "../../dist/copypeek.user.js"),
  installUrl: process.env.COPYPEEK_INSTALL_URL?.trim(),
  matches: [
    "*://mangacopy.com/comic/*/chapter/*",
    "*://*.mangacopy.com/comic/*/chapter/*",
    "*://copy20.com/comic/*/chapter/*",
    "*://*.copy20.com/comic/*/chapter/*",
    "*://*.2025copy.com/comic/*/chapter/*",
    "*://*.2026copy.com/comic/*/chapter/*",
    "*://*.copymanga.tv/comic/*/chapter/*",
    "*://*.copymanga.site/comic/*/chapter/*",
    "*://*.copymanga.org/comic/*/chapter/*",
  ],
});
