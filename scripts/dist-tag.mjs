#!/usr/bin/env node
/**
 * The npm dist-tag a version is published under.
 *
 * A final version (`1.0.35`) goes to `latest`. A dev or stage build
 * (`1.0.35-dev.12`, `1.0.35-stage.3`) goes to the tag its prerelease names, so
 * `npm install @xano/sdk` never picks one up and `@xano/sdk@dev` always does.
 * Any other prerelease is refused: npm 11 will not publish one without a tag,
 * and guessing would move a tag someone relies on.
 *
 * Plain Node with no dependencies, because it runs in the public repository's
 * `publish.yml`, which has no dev dependencies installed when it decides.
 *
 *   node scripts/dist-tag.mjs 1.0.35-dev.12   # prints "dev"
 */
import process from "node:process";
import { pathToFileURL } from "node:url";

/** The prerelease channels CI publishes, each to its own dist-tag. */
export const PRERELEASE_CHANNELS = ["dev", "stage"];

/** `latest`, or the channel of a dev or stage build. Throws on anything else. */
export function distTag(version) {
  const match = /^\d+\.\d+\.\d+(?:-([0-9A-Za-z.-]+))?$/.exec(String(version));
  if (!match) throw new Error(`"${version}" is not a semver version`);
  if (match[1] === undefined) return "latest";
  const [channel, build, ...rest] = match[1].split(".");
  if (!PRERELEASE_CHANNELS.includes(channel) || !/^\d+$/.test(build ?? "") || rest.length > 0) {
    throw new Error(
      `"${version}" is a prerelease CI does not publish; it publishes only <x.y.z>-<${PRERELEASE_CHANNELS.join("|")}>.<build>`,
    );
  }
  return channel;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.stdout.write(`${distTag(process.argv[2])}\n`);
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  }
}
