import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildUserscript } from "@peeks/shared/build";

const packageDir = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8"));

const COPYMANGA_HOSTS = [
  "mangacopy.com",
  "*.mangacopy.com",
  "2026copy.com",
  "*.2026copy.com",
  "2025copy.com",
  "*.2025copy.com",
  "copy20.com",
  "*.copy20.com",
  "copy5000.com",
  "*.copy5000.com",
  "*.copymanga.tv",
  "*.copymanga.site",
  "*.copymanga.org",
  "copymanga.com",
  "*.copymanga.com",
];

const COPYMANGA_PATHS = ["/comic/*", "/web/person/*", "/h5", "/h5/*"];

const matches = COPYMANGA_HOSTS.flatMap((host) =>
  COPYMANGA_PATHS.map((routePath) => `*://${host}${routePath}`),
);

await buildUserscript({
  name: "CopyPeek",
  version: pkg.version,
  description: "CopyManga reader powered by EhPeek/reader",
  descriptionZh: "基于 EhPeek reader 的拷贝漫画阅读器",
  entry: path.join(packageDir, "src/index.ts"),
  outfile: path.resolve(packageDir, "../../dist/copypeek.user.js"),
  installUrl: process.env.COPYPEEK_INSTALL_URL?.trim(),
  runAt: "document-start",
  extraGrants: ["unsafeWindow"],
  matches,
});
