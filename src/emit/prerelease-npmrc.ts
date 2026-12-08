import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { detectPackageManager } from "./package-manager.js";
import { parseSemver } from "./semver.js";
import { info } from "./ui.js";

/**
 * The comment above the line this file writes. It is how a later run knows
 * the line is the SDK's to take away: a `legacy-peer-deps` the user set
 * themselves is never touched.
 */
export const PEER_DEPS_MARKER =
  "# Added by @xano/sdk: a dev or stage SDK is outside the @xano-sdk/* modules' peer range. Removed when the SDK is a release again.";
const PEER_DEPS_LINE = "legacy-peer-deps=true";

/** What {@link syncPrereleasePeerDeps} did to the project's `.npmrc`. */
export type PeerDepsChange = "added" | "removed" | null;

/**
 * Keep the project's `.npmrc` in step with its SDK's channel.
 *
 * The `@xano-sdk/*` modules declare `@xano/sdk >=1.0.16 <2.0.0` as a peer, and
 * a semver range never matches a prerelease. So a project on a dev or stage
 * SDK (`1.0.35-dev.8`) that has a module installs only with
 * `--legacy-peer-deps`: the CLI's own installs retry with it, but a plain
 * `npm install` or `npm ci` (a teammate, CI) stops with ERESOLVE.
 *
 * - A prerelease SDK and at least one module: adds `legacy-peer-deps=true`
 *   under {@link PEER_DEPS_MARKER}, unless `.npmrc` already sets the key.
 * - A release SDK: removes that line and its marker, and the file if nothing
 *   else is left in it. A line without the marker is the user's and stays.
 *
 * npm only: the setting is npm's, and pnpm, yarn and bun do not stop on a
 * peer range. Returns what changed, or null.
 */
export function syncPrereleasePeerDeps(dir: string, sdkVersion: string | undefined): PeerDepsChange {
  const parsed = sdkVersion === undefined ? null : parseSemver(sdkVersion);
  if (parsed === null) return null;
  const path = join(dir, ".npmrc");
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  const lines = text.split(/\r?\n/);
  const at = lines.findIndex((line, i) => line.trim() === PEER_DEPS_MARKER && lines[i + 1]?.trim() === PEER_DEPS_LINE);

  if (parsed.pre.length === 0) {
    if (at < 0) return null;
    lines.splice(at, 2);
    const rest = lines.join("\n");
    if (rest.trim() === "") unlinkSync(path);
    else writeFileSync(path, rest);
    return "removed";
  }

  if (at >= 0) return null;
  if (lines.some((line) => /^\s*legacy-peer-deps\s*=/.test(line))) return null;
  if (!hasModule(dir)) return null;
  if (detectPackageManager(dir) !== "npm") return null;
  const lead = text === "" || text.endsWith("\n") ? "" : "\n";
  writeFileSync(path, `${text}${lead}${PEER_DEPS_MARKER}\n${PEER_DEPS_LINE}\n`);
  return "added";
}

/** {@link syncPrereleasePeerDeps}, said on stderr when it changed something. Never throws. */
export function syncPrereleasePeerDepsAndSay(dir: string, sdkVersion: string | undefined): PeerDepsChange {
  let change: PeerDepsChange;
  try {
    change = syncPrereleasePeerDeps(dir, sdkVersion);
  } catch {
    // A courtesy: an unwritable .npmrc leaves the project as npm would.
    return null;
  }
  if (change === "added") {
    info(
      `Added \`legacy-peer-deps=true\` to .npmrc: @xano/sdk ${sdkVersion} is a dev or stage build, which the @xano-sdk/* modules' peer range excludes. ` +
        "A plain `npm install` works again; the line goes when the SDK is a release.",
    );
  } else if (change === "removed") {
    info(`Removed the \`legacy-peer-deps=true\` the SDK had added to .npmrc: @xano/sdk ${sdkVersion} is a release.`);
  }
  return change;
}

/** Whether the project's package.json depends on any `@xano-sdk/*` module. */
function hasModule(dir: string): boolean {
  try {
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as Record<string, unknown>;
    return ["dependencies", "devDependencies", "optionalDependencies"].some((block) => {
      const deps = pkg[block];
      return typeof deps === "object" && deps !== null && Object.keys(deps).some((name) => name.startsWith("@xano-sdk/"));
    });
  } catch {
    return false;
  }
}
