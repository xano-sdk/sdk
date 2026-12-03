/**
 * Which engine release channel this SDK follows: `stable`, `dev` or `stage` (DEV-10470).
 *
 * Xano's dev and stage environments run engine builds that are not released yet. Release CI
 * publishes them as prereleases (`v0.2.22-dev.1`, `v0.2.22-stage.1`) to their own folders on
 * the release CDN, `releases/engine-dev/` and `releases/engine-stage/`, each with its own
 * `index.json`. The public `releases/engine/` index, which the docs pages read, never lists
 * one.
 *
 * An SDK published to a channel follows it by default: `@xano/sdk@dev` is `1.0.35-dev.1`, so
 * its engine `latest` is the newest of the dev and stable releases. A stable SDK reads only
 * the stable index. {@link ENGINE_CHANNEL_ENV} overrides the default either way.
 *
 * Node-only, like the rest of the deploy layer.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readEnvVar } from "../util/env.js";

/** The engine version shape after the leading `v`: a release, or a dev or stage prerelease. */
export const ENGINE_VERSION_BODY = String.raw`\d+\.\d+\.\d+(?:-(?:dev|stage)\.\d+)?`;

export type EngineChannel = "stable" | "dev" | "stage";

const CHANNELS: readonly EngineChannel[] = ["stable", "dev", "stage"];

/** Picks the engine channel, overriding the one the SDK's own version implies. */
export const ENGINE_CHANNEL_ENV = "XANOSDK_ENGINE_CHANNEL";

/** The channel a version belongs to: `1.0.35-dev.1` and `v0.2.22-dev.1` are dev, `1.0.34` stable. */
export function channelOfVersion(version: string): EngineChannel {
  const m = /^v?\d+\.\d+\.\d+-(dev|stage)\.\d+$/.exec(version.trim());
  return m === null ? "stable" : (m[1] as EngineChannel);
}

let cachedSdkVersion: string | null | undefined;

/**
 * This installation's own `@xano/sdk` version, or `null` when it cannot be found.
 *
 * Walks up from this module (`dist/deploy/…` or `src/deploy/…`) as the CLI's `readVersion`
 * does, matching on the package name so an ancestor `package.json` cannot shadow it. The
 * deploy layer does not import the CLI's modules, hence its own copy. Memoized.
 */
export function sdkPackageVersion(): string | null {
  if (cachedSdkVersion !== undefined) return cachedSdkVersion;
  cachedSdkVersion = null;
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i++) {
    const p = join(dir, "package.json");
    if (existsSync(p)) {
      try {
        const pkg = JSON.parse(readFileSync(p, "utf8")) as { name?: unknown; version?: unknown };
        if (pkg.name === "@xano/sdk" && typeof pkg.version === "string") {
          cachedSdkVersion = pkg.version;
          break;
        }
      } catch {
        /* unreadable or not JSON: keep walking up */
      }
    }
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return cachedSdkVersion;
}

/**
 * The channel to resolve `latest` from: {@link ENGINE_CHANNEL_ENV} when set, else the
 * channel of this SDK's own version (`sdkVersion` is a test seam).
 */
export function engineChannel(
  env: NodeJS.ProcessEnv = process.env,
  sdkVersion: string | null = sdkPackageVersion(),
): EngineChannel {
  const set = readEnvVar(ENGINE_CHANNEL_ENV, env)?.trim().toLowerCase();
  if (set !== undefined && set !== "") {
    if ((CHANNELS as readonly string[]).includes(set)) return set as EngineChannel;
    throw new Error(
      `${ENGINE_CHANNEL_ENV} is "${set}", and an engine channel is stable, dev or stage. Nothing was downloaded.\n` +
        `Set it to one of those, or unset it to follow this SDK's own channel.`,
    );
  }
  return sdkVersion === null ? "stable" : channelOfVersion(sdkVersion);
}
