/**
 * The engine's license, accepted before a local engine starts.
 *
 * The engine does not serve until its license (the Xano Studio & Xano Engine
 * End User License Agreement) is accepted. On a terminal it would ask, but an
 * engine this tool starts has none: its stdin is ignored and its output is a
 * log. So the question is asked HERE, on the developer's terminal, once per
 * license text, and the answer goes to the engine as
 * `XANO_ENGINE_ACCEPT_LICENSE=<that text's version>`.
 *
 * - A variable the developer (or a tool that runs the deploy, such as Xano
 *   Studio) already set is theirs: it passes through untouched
 *   ({@link ENGINE_LICENSE_ENV}) and nothing is asked.
 * - The engine says whether it needs the acceptance, and for which text, in
 *   the engine's `--version --json` (`license.accept_required`,
 *   `license.text_version`, `license.url`). An engine that does not say (one
 *   from before the question existed) is started as it always was.
 * - A yes is remembered in `<local home>/license-accepted.json`, keyed by the
 *   text version, so a release that carries new text asks again.
 * - Off a terminal (CI, a script, `--json` into a pipe) nothing can answer: the
 *   start is refused before the engine runs, naming the variable that accepts.
 *
 * Node-only.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { atomicWrite } from "../util/atomic-write.js";
import { confirm } from "../emit/prompt.js";
import { pauseProgress } from "../emit/ui.js";
import { localEngineHome } from "./local-engine-config.js";
import { isInteractive } from "./local-engine-update-check.js";

/** The variable that accepts the license, as the engine reads it. */
export const ACCEPT_LICENSE_ENV = "XANO_ENGINE_ACCEPT_LICENSE";

/** Where the license is published, when the engine does not say. */
export const ENGINE_LICENSE_URL = "https://docs.xano.com/legal/studio-and-engine-license";

/** What the engine's `--version --json` says about accepting its license. */
export interface EngineLicenseTerms {
  /** The engine refuses to serve until the license is accepted. */
  acceptRequired: boolean;
  /** The `sha256:` version of the license text it carries. */
  textVersion: string;
  url: string;
}

/**
 * The license terms in an engine's `--version --json` output, or `undefined`
 * when the output is not that document or predates the fields (an engine from
 * before the question existed, which never refuses on it).
 */
export function parseEngineLicenseTerms(versionJson: string): EngineLicenseTerms | undefined {
  let doc: unknown;
  try {
    doc = JSON.parse(versionJson);
  } catch {
    return undefined;
  }
  const license = (doc as { license?: unknown } | null)?.license;
  if (typeof license !== "object" || license === null) return undefined;
  const l = license as Record<string, unknown>;
  if (typeof l.accept_required !== "boolean" || typeof l.text_version !== "string" || l.text_version === "") {
    return undefined;
  }
  return {
    acceptRequired: l.accept_required,
    textVersion: l.text_version,
    url: typeof l.url === "string" && l.url !== "" ? l.url : ENGINE_LICENSE_URL,
  };
}

const acceptedPath = (env: NodeJS.ProcessEnv) => join(localEngineHome(env), "license-accepted.json");

/** The recorded acceptances: text version to the time it was accepted. Read defensively. */
function readAccepted(env: NodeJS.ProcessEnv): Record<string, string> {
  try {
    const doc = JSON.parse(readFileSync(acceptedPath(env), "utf8")) as { accepted?: unknown };
    const accepted = doc.accepted;
    if (typeof accepted !== "object" || accepted === null || Array.isArray(accepted)) return {};
    return Object.fromEntries(
      Object.entries(accepted as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === "string"),
    );
  } catch {
    return {};
  }
}

/** Whether this text version was accepted on this machine. */
export function licenseAccepted(textVersion: string, env: NodeJS.ProcessEnv = process.env): boolean {
  return readAccepted(env)[textVersion] !== undefined;
}

/** Remembers an acceptance. A failure to write is not fatal: the next start asks again. */
export function recordLicenseAccepted(textVersion: string, env: NodeJS.ProcessEnv = process.env, now = new Date()): void {
  try {
    const accepted = { ...readAccepted(env), [textVersion]: now.toISOString() };
    mkdirSync(localEngineHome(env), { recursive: true, mode: 0o700 });
    atomicWrite(acceptedPath(env), `${JSON.stringify({ accepted }, null, 2)}\n`);
  } catch {
    /* the acceptance still applies to this start */
  }
}

/** What the terminal shows before the question. */
export function licensePromptText(url: string): string {
  return (
    `The Xano Engine is licensed under the Xano Studio & Xano Engine End User License Agreement:\n` +
    `  ${url}\n` +
    `It starts once you accept it. You are asked once, and again only when the license changes.\n`
  );
}

/** Why a start was refused off a terminal. */
export function licenseRefusalText(url: string): string {
  return (
    `The Xano Engine needs its license accepted before it starts: the Xano Studio & Xano Engine End User License Agreement, ${url}\n` +
    `Run this again in a terminal to answer, or set ${ACCEPT_LICENSE_ENV}=yes to accept it. Setting it means you agree to its terms.`
  );
}

export interface AcceptEngineLicenseInput {
  /** The engine's `--version --json` output, or `undefined` when it could not be read. */
  versionJson: string | undefined;
  env?: NodeJS.ProcessEnv;
  /** Whether a question can be asked. Defaults to {@link isInteractive}. */
  interactive?: boolean;
  /** Asks the question; defaults to the CLI's `(y/N)` confirm. */
  ask?: (question: string) => Promise<boolean>;
  /** Where the explanation is written; defaults to stderr. */
  write?: (text: string) => void;
}

/**
 * The environment to add to the engine's so its license is accepted, asking
 * when it has to. `{}` when nothing is needed: the developer set the variable,
 * the engine does not need it, or it predates the question. Rejects when the
 * license is declined or cannot be asked for.
 */
export async function acceptEngineLicense(input: AcceptEngineLicenseInput): Promise<Record<string, string>> {
  const env = input.env ?? process.env;
  if ((env[ACCEPT_LICENSE_ENV] ?? "").trim() !== "") return {};
  const terms = input.versionJson === undefined ? undefined : parseEngineLicenseTerms(input.versionJson);
  if (terms === undefined || !terms.acceptRequired) return {};
  const accepted = { [ACCEPT_LICENSE_ENV]: terms.textVersion };
  if (licenseAccepted(terms.textVersion, env)) return accepted;

  const interactive = input.interactive ?? isInteractive({ machineOutput: false, env });
  if (!interactive) throw new Error(licenseRefusalText(terms.url));
  const write = input.write ?? ((text: string) => void process.stderr.write(text));
  const ask =
    input.ask ??
    ((question: string) =>
      confirm(question, {
        flag: `${ACCEPT_LICENSE_ENV}=yes`,
        refusal: { details: { started: false }, rerun: `${ACCEPT_LICENSE_ENV}=yes <this command>` },
      }));
  // Asked inside the deploy's "Preparing the Xano Engine…" spinner: held still
  // across the text AND the question, so neither is drawn over (DEV-10566).
  const resume = pauseProgress();
  let yes: boolean;
  try {
    write(licensePromptText(terms.url));
    yes = await ask("Do you accept its terms?");
  } finally {
    resume();
  }
  if (!yes) {
    throw new Error(
      `The license was not accepted, so the engine was not started. Accept it to start a local engine: ${terms.url}`,
    );
  }
  recordLicenseAccepted(terms.textVersion, env);
  return accepted;
}
