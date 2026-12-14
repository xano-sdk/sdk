/**
 * Bring a Git-synced site's repository into a project, so the project becomes
 * the site's source: the work behind `xanosdk site adopt <site> --from-git`,
 * and `adoptSite` in `@xano/sdk/node`, which Xano Studio calls in-process
 * (DEV-10121).
 *
 * A site that syncs from Git builds from its own repository: Xano clones the
 * repository's default branch and deploys it. Adopting it does three things:
 *
 * 1. Reads the site's repository from Xano (a repository the caller names
 *    wins, and so does a branch; Xano stores no branch, so the default is the
 *    repository's own default branch, the one the sync clones).
 * 2. Brings the repository into `frontend/<site>/`. In a project that is a git
 *    repository this is a subtree merge, as `git subtree add` makes it: the
 *    repository's history joins the project's, and `git subtree pull` works on
 *    it later. A project that is not a git repository gets a plain copy. A flat
 *    `frontend/` (one app) is split into `frontend/<its site>/` first, as
 *    `xanosdk frontend split` does, and in a git project the split is its own
 *    commit.
 * 3. Turns Sync from Git off for the site, so the repository and the project
 *    no longer replace each other's builds.
 *
 * A `frontend/<site>/` that is already there is kept unless `force`. In a git
 * project every commit this makes is its own: the project must have no
 * uncommitted changes to tracked files, or they would ride along.
 *
 * Nothing here prints, prompts or signs in, like `sites-api.ts`. The one
 * exception is a split's build, whose build script writes its own output.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve, sep } from "node:path";
import type { StaticHostRow } from "../deploy/static-host.js";
import { FRONTEND_DIR, frontendApps, isSiteName } from "./frontend-apps.js";
import type { BuildRunner } from "./static-sites.js";
import { SiteNotFoundError, type SiteTarget } from "./sites-api.js";

/** What {@link adoptSite} does. */
export interface AdoptSiteOptions {
  target: SiteTarget;
  /** The project to bring the site into. */
  projectDir: string;
  /** The site, by name. */
  site: string;
  /** The repository to bring in (default: the one the site syncs from). */
  repo?: string;
  /** The branch (or tag) to bring in (default: the repository's default branch). */
  ref?: string;
  /** Replace a `frontend/<site>/` that is already there (default: keep it, and throw). */
  force?: boolean;
  /** Plan only: read everything, write nothing, change nothing on Xano. */
  dryRun?: boolean;
  /** Asked with the plan before anything is written. `false` writes nothing (`declined: true`). Without it the adopt goes ahead. */
  confirm?: (plan: SiteAdoptReport) => boolean | Promise<boolean>;
  /** Runs a split app's build script (default: the package manager's `run build`). */
  run?: BuildRunner;
}

/** What {@link adoptSite} planned, and what it did. */
export interface SiteAdoptReport {
  site: string;
  /** The repository brought in. */
  repo: string;
  /** The branch or tag brought in. */
  ref: string;
  /** The commit brought in, once it was. */
  commit: string | null;
  /** The app folder, relative to the project: `frontend/<site>`. */
  dir: string;
  /** `subtree`: merged with its history into the project's git repository. `copy`: the files only. */
  mode: "subtree" | "copy";
  /** The flat `frontend/` moved aside first, when there was one. */
  split: { site: string; to: string } | null;
  /** Whether `dir` was already there and is replaced (`force`). */
  replaces: boolean;
  /** Whether the site synced from Git when this started. */
  syncWasOn: boolean;
  /** Whether this turned Sync from Git off. */
  syncOff: boolean;
  /** Why Sync from Git could not be turned off, when it could not: the code is in, the site still syncs. */
  syncError: string | null;
  /** Whether `dir` is an app `publish` can build (a package.json with a build script, or an index.html). */
  app: boolean;
  applied: boolean;
  declined: boolean;
}

/** A site that cannot be adopted as asked. Nothing was written. */
export class SiteAdoptError extends Error {
  override readonly name = "SiteAdoptError";
  constructor(
    message: string,
    readonly exitCode = 1,
  ) {
    super(message);
  }
}

const GIT_TIMEOUT_MS = 300_000;

function git(cwd: string, args: readonly string[], input?: string, env: NodeJS.ProcessEnv = gitEnv()): string {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    timeout: GIT_TIMEOUT_MS,
    env,
    ...(input === undefined ? {} : { input }),
  }).trim();
}

/** A private repository asks for credentials on a terminal; here it fails, and says why. */
function gitEnv(): NodeJS.ProcessEnv {
  return { ...process.env, GIT_TERMINAL_PROMPT: "0" };
}

/**
 * The environment for a command that reaches the repository (`ls-remote`,
 * `fetch`, `clone`). With no terminal, as in Xano Studio, ssh cannot ask about
 * an unknown host key or a key's passphrase, and would wait out the timeout
 * instead of failing: it runs in batch mode there, so it fails at once and says
 * why. Only when nothing names an ssh command of its own (`GIT_SSH_COMMAND`,
 * `GIT_SSH`, `core.sshCommand`), which this never overrides; on a terminal ssh
 * may still ask.
 */
function remoteGitEnv(cwd: string): NodeJS.ProcessEnv {
  const env = gitEnv();
  if (process.stdin.isTTY === true || env.GIT_SSH_COMMAND !== undefined || env.GIT_SSH !== undefined) return env;
  let configured = "";
  try {
    configured = git(cwd, ["config", "--get", "core.sshCommand"], undefined, env);
  } catch {
    // Unset: `git config --get` exits 1.
  }
  return configured === "" ? { ...env, GIT_SSH_COMMAND: "ssh -o BatchMode=yes" } : env;
}

/** A failed git command, in words: its own stderr when it said something. */
function gitFailure(what: string, err: unknown): SiteAdoptError {
  const e = err as { code?: unknown; stderr?: unknown; message?: unknown };
  if (e.code === "ENOENT") return new SiteAdoptError(`${what}: git is not installed, or not on PATH.`);
  const said = typeof e.stderr === "string" && e.stderr.trim() !== "" ? e.stderr.trim() : String(e.message ?? err);
  return new SiteAdoptError(`${what}: ${said}`);
}

/** Where the project sits in its git repository: the repository's root, and the project's path inside it (`""` or `app/`). */
interface GitProject {
  top: string;
  prefix: string;
}

/** The project's place in its git repository, or `undefined` when it is not in one. */
function gitProject(projectDir: string): GitProject | undefined {
  try {
    const top = git(projectDir, ["rev-parse", "--show-toplevel"]);
    const prefix = git(projectDir, ["rev-parse", "--show-prefix"]);
    return { top, prefix };
  } catch (err) {
    if ((err as { code?: unknown }).code === "ENOENT") throw gitFailure("Bringing the repository in", err);
    return undefined;
  }
}

/** The branch a repository's HEAD names: the one Xano's sync clones. */
function defaultBranch(cwd: string, repo: string): string {
  let out: string;
  try {
    out = git(cwd, ["ls-remote", "--symref", "--", repo, "HEAD"], undefined, remoteGitEnv(cwd));
  } catch (err) {
    throw gitFailure(`Reading ${repo}`, err);
  }
  const m = /^ref:\s+refs\/heads\/(\S+)\s+HEAD$/m.exec(out);
  if (m === null || !isSafeRef(m[1]!)) throw new SiteAdoptError(`Reading ${repo}: it names no default branch. Name one with \`--ref <branch>\`.`);
  return m[1]!;
}

/**
 * A repository or branch git reads as an option is refused: the repository is
 * whatever the site's settings in Xano hold, and `--upload-pack=<cmd>` there
 * would run a command on this machine.
 */
function assertNotOption(what: string, value: string): void {
  if (value.startsWith("-")) throw new SiteAdoptError(`"${value}" is not a ${what}: it starts with "-". Nothing was written.`);
}

/**
 * The repository forms a site's settings accept (`https://…`, or SSH as
 * `git@host:path` / `ssh://…`). A repository read from Xano in any other form
 * (a local path, `file://`, `ext::`) is refused unless the caller names it: it
 * would copy files from this machine into the project.
 */
function isRemoteRepo(repo: string): boolean {
  return /^https:\/\/[^\s]+$/.test(repo) || /^ssh:\/\/[^\s]+$/.test(repo) || /^[\w.-]+@[\w.-]+:[^\s]+$/.test(repo);
}

/**
 * Whether an address carries a credential: any password, or an https user
 * (`https://<token>@github.com/…` signs in with the token as the user). An SSH
 * user (`ssh://git@host/…`) is a login name, not a secret.
 */
function hasCredentials(repo: string): boolean {
  try {
    const url = new URL(repo);
    return url.password !== "" || (url.protocol === "https:" && url.username !== "");
  } catch {
    return false;
  }
}

/** A branch or tag name git accepts, and not one it would read as an option. */
function isSafeRef(ref: string): boolean {
  return !ref.startsWith("-") && /^[\w./-]+$/.test(ref) && !ref.includes("..");
}

function isNonEmptyDir(path: string): boolean {
  try {
    return readdirSync(path).length > 0;
  } catch {
    return false;
  }
}

/** Plan the adopt: every check that can refuse runs here, before anything is written. */
async function planAdopt(opts: AdoptSiteOptions): Promise<{ report: SiteAdoptReport; row: StaticHostRow; repoAt: GitProject | undefined }> {
  // The site's name becomes a folder name: one that is not a plain name could point outside frontend/.
  if (!isSiteName(opts.site)) {
    throw new SiteAdoptError(`"${opts.site}" is not a site name: lowercase letters and digits only, like "default" or "shop". Nothing was written.`);
  }
  const { listStaticHosts } = await import("../deploy/static-host.js");
  const projectDir = resolve(opts.projectDir);
  const rows = await listStaticHosts(opts.target);
  const row = rows.find((r) => r.name === opts.site);
  if (row === undefined) throw new SiteNotFoundError([opts.site], rows.map((r) => r.name));
  const repo = opts.repo ?? row.repo;
  if (repo === undefined || repo === "") {
    throw new SiteAdoptError(
      `The site "${opts.site}" does not sync from Git, so there is no repository to bring in. ` +
        `Name one: \`xanosdk site adopt ${opts.site} --from-git <repo>\`. Nothing was written.`,
    );
  }

  assertNotOption("repository", repo);
  if (opts.repo === undefined && !isRemoteRepo(repo)) {
    throw new SiteAdoptError(
      `The site "${opts.site}" names ${repo} as its repository, which is not an https:// or SSH address. ` +
        `To bring it in anyway, name it yourself: \`xanosdk site adopt ${opts.site} --from-git <repo>\`. Nothing was written.`,
    );
  }
  if (hasCredentials(repo)) {
    throw new SiteAdoptError(
      `The repository address carries a password or token, which would land in this project's commit messages. ` +
        `Use the address without it, and let git's credential helper sign in. Nothing was written.`,
    );
  }
  if (opts.ref !== undefined && !isSafeRef(opts.ref)) {
    throw new SiteAdoptError(`"${opts.ref}" is not a branch or tag name. Nothing was written.`);
  }

  const dir = `${FRONTEND_DIR}/${opts.site}`;
  const layout = frontendApps(projectDir);
  const flatSite = layout.layout === "flat" ? layout.apps[0]!.site : undefined;
  const replaces = flatSite === opts.site || isNonEmptyDir(join(projectDir, FRONTEND_DIR, opts.site));
  if (replaces && opts.force !== true) {
    const what = flatSite === opts.site ? `${FRONTEND_DIR}/ is already the app for "${opts.site}"` : `${dir}/ is already there`;
    throw new SiteAdoptError(`${what} and was kept. Add \`--force\` to replace it with ${repo}. Nothing was written.`);
  }

  const repoAt = gitProject(projectDir);
  if (repoAt !== undefined) {
    let dirty: string;
    try {
      dirty = git(projectDir, ["status", "--porcelain", "--untracked-files=no"]);
    } catch (err) {
      throw gitFailure("Reading the project's git status", err);
    }
    if (dirty !== "") {
      throw new SiteAdoptError(
        `The project has uncommitted changes, and bringing ${repo} in with its history makes commits that would take them along. ` +
          `Commit or stash them first. Nothing was written.`,
      );
    }
  }
  const ref = opts.ref ?? defaultBranch(projectDir, repo);
  const report: SiteAdoptReport = {
    site: opts.site,
    repo,
    ref,
    commit: null,
    dir,
    mode: repoAt === undefined ? "copy" : "subtree",
    split: flatSite === undefined ? null : { site: flatSite, to: `${FRONTEND_DIR}/${flatSite}` },
    replaces,
    syncWasOn: row.repo !== undefined,
    syncOff: false,
    syncError: null,
    app: false,
    applied: false,
    declined: false,
  };
  return { report, row, repoAt };
}

/** The tracked files under `rel` (relative to the project), relative to the repository root. */
function trackedUnder(projectDir: string, rel: string): string[] {
  const out = git(projectDir, ["ls-files", "--full-name", "-z", "--", rel]);
  return out === "" ? [] : out.split("\0").filter((p) => p !== "");
}

/**
 * Stage exactly these paths (relative to the repository root), whether they
 * changed or are gone. Named one by one: a directory pathspec git tracks
 * nothing under fails the whole command. `-f` because they were tracked, and
 * a moved file an ignore rule now matches is still the project's.
 */
function stagePaths(top: string, paths: readonly string[]): void {
  for (let i = 0; i < paths.length; i += 200) git(top, ["add", "-A", "-f", "--", ...paths.slice(i, i + 200)]);
}

/** Commit what is staged, if anything is. */
function commitStaged(projectDir: string, message: string): void {
  if (git(projectDir, ["diff", "--cached", "--name-only"]) === "") return;
  git(projectDir, ["commit", "-q", "--no-verify", "-F", "-"], message);
}

/** The app folder, absolute; refused when it would not be inside `frontend/`. */
function appDir(projectDir: string, report: SiteAdoptReport): string {
  const target = join(projectDir, ...report.dir.split("/"));
  if (!target.startsWith(join(projectDir, FRONTEND_DIR) + sep)) throw new SiteAdoptError(`Refusing to write outside ${FRONTEND_DIR}/: ${report.dir}`);
  return target;
}

/** The commit to bring in, fetched into the project's repository. */
function fetchRev(report: SiteAdoptReport, repoAt: GitProject): string {
  try {
    git(repoAt.top, ["fetch", "--no-tags", "-q", "--", report.repo, report.ref], undefined, remoteGitEnv(repoAt.top));
    return git(repoAt.top, ["rev-parse", "FETCH_HEAD^{commit}"]);
  } catch (err) {
    throw gitFailure(`Fetching ${report.ref} from ${report.repo}`, err);
  }
}

/** A shallow clone of the repository in `scratch`. */
function cloneRepo(report: SiteAdoptReport, scratch: string): string {
  const clone = join(scratch, "repo");
  try {
    git(scratch, ["clone", "-q", "--depth", "1", `--branch=${report.ref}`, "--", report.repo, clone], undefined, remoteGitEnv(scratch));
    return clone;
  } catch (err) {
    throw gitFailure(`Cloning ${report.ref} of ${report.repo}`, err);
  }
}

/** Split a flat frontend into `frontend/<its site>/`, committing the move in a git project. */
async function applySplit(report: SiteAdoptReport, projectDir: string, repoAt: GitProject | undefined, run: BuildRunner | undefined): Promise<void> {
  const { splitFrontend } = await import("./frontend-command.js");
  const site = report.split!.site;
  // Only tracked files are staged: an untracked file the split carries stays untracked.
  const before = repoAt === undefined ? [] : trackedUnder(projectDir, FRONTEND_DIR);
  const pkg = repoAt === undefined ? [] : trackedUnder(projectDir, "package.json");
  await splitFrontend(projectDir, { site, ...(run === undefined ? {} : { run }) });
  if (repoAt === undefined) return;
  const frontendFull = `${repoAt.prefix}${FRONTEND_DIR}/`;
  const moved = before.map((p) => `${frontendFull}${site}/${p.slice(frontendFull.length)}`);
  stagePaths(repoAt.top, [...before, ...moved, ...pkg]);
  commitStaged(projectDir, `Move ${FRONTEND_DIR}/ into ${FRONTEND_DIR}/${site}/ before adopting the site "${report.site}"`);
}

/** Remove the app folder being replaced, committing the removal in a git project. */
function applyRemove(report: SiteAdoptReport, projectDir: string, repoAt: GitProject | undefined): void {
  const target = appDir(projectDir, report);
  if (!existsSync(target)) return;
  const tracked = repoAt === undefined ? [] : trackedUnder(projectDir, report.dir);
  rmSync(target, { recursive: true, force: true });
  if (repoAt === undefined || tracked.length === 0) return;
  stagePaths(repoAt.top, tracked);
  commitStaged(projectDir, `Remove ${report.dir}/ to adopt the site "${report.site}" from ${report.repo}`);
}

/** Merge the fetched commit into `dir` with its history: what `git subtree add` does. */
function applySubtree(report: SiteAdoptReport, repoAt: GitProject, rev: string): void {
  const prefix = `${repoAt.prefix}${report.dir}`;
  let head: string | undefined;
  try {
    head = git(repoAt.top, ["rev-parse", "--verify", "-q", "HEAD"]);
  } catch {
    head = undefined; // A repository with no commit yet.
  }
  git(repoAt.top, ["read-tree", `--prefix=${prefix}/`, "-u", rev]);
  const tree = git(repoAt.top, ["write-tree"]);
  // The message `git subtree add` writes, so `git subtree pull --prefix` finds the join later.
  const message =
    `Add '${prefix}/' from commit '${rev}'\n\n` +
    `Adopt the site "${report.site}" from ${report.repo} (${report.ref}).\n\n` +
    `git-subtree-dir: ${prefix}\n` +
    (head === undefined ? "" : `git-subtree-mainline: ${head}\n`) +
    `git-subtree-split: ${rev}\n`;
  const parents = head === undefined ? ["-p", rev] : ["-p", head, "-p", rev];
  const commit = git(repoAt.top, ["commit-tree", tree, ...parents, "-F", "-"], message);
  git(repoAt.top, ["update-ref", "-m", `xanosdk site adopt ${report.site}`, "HEAD", commit]);
  report.commit = rev;
}

/** Copy the clone's files (not its `.git`) into `dir`, symlinks as they are. */
function applyCopy(report: SiteAdoptReport, projectDir: string, clone: string): void {
  report.commit = git(clone, ["rev-parse", "HEAD"]);
  cpSync(clone, appDir(projectDir, report), {
    recursive: true,
    verbatimSymlinks: true,
    filter: (src) => relative(clone, src).split(sep)[0] !== ".git",
  });
}

/**
 * Bring a Git-synced site's repository into a project and turn the site's
 * Sync from Git off: the work behind `xanosdk site adopt <site> --from-git`.
 *
 * ```ts
 * import { adoptSite } from "@xano/sdk/node";
 *
 * const report = await adoptSite({
 *   target: { baseUrl: "https://x1.xano.io", workspaceId: 12, accessToken },
 *   projectDir: "/path/to/project",
 *   site: "firstsite",
 *   confirm: (plan) => !plan.replaces,
 * });
 * // { dir: "frontend/firstsite", mode: "subtree", ref: "main", applied: true, syncOff: true, … }
 * ```
 *
 * See the module note for what it does, in order. Throws, with nothing written,
 * {@link SiteNotFoundError} for a site the workspace does not have, and
 * {@link SiteAdoptError} for a site with no repository (and none named), a
 * folder already there without `force`, a git project with uncommitted
 * changes, or a repository or branch git cannot read (it is fetched before
 * anything is written). When the code is in but Sync from
 * Git could not be turned off, it does not throw: `syncError` says why.
 */
export async function adoptSite(opts: AdoptSiteOptions): Promise<SiteAdoptReport> {
  const { report, row, repoAt } = await planAdopt(opts);
  if (opts.dryRun === true) return report;
  if (opts.confirm !== undefined && !(await opts.confirm(structuredClone(report)))) {
    report.declined = true;
    return report;
  }
  const projectDir = resolve(opts.projectDir);
  const scratch = mkdtempSync(join(tmpdir(), "xanosdk-adopt-"));
  try {
    // The repository is read before anything is written: a wrong ref, a sign-in or a network failure leaves the project as it was.
    const source = repoAt === undefined ? cloneRepo(report, scratch) : fetchRev(report, repoAt);
    const done: string[] = [];
    try {
      if (report.split !== null) {
        await applySplit(report, projectDir, repoAt, opts.run);
        done.push(`moved ${FRONTEND_DIR}/ into ${report.split.to}/`);
      }
      if (report.replaces) {
        applyRemove(report, projectDir, repoAt);
        done.push(`removed ${report.dir}/`);
      }
      if (repoAt === undefined) applyCopy(report, projectDir, source);
      else applySubtree(report, repoAt, source);
    } catch (err) {
      const failure = err instanceof SiteAdoptError ? err : gitFailure(`Bringing ${report.repo} into ${report.dir}/`, err);
      if (done.length === 0) throw failure;
      const where = repoAt === undefined ? "" : ", each in its own commit (`git log` shows them)";
      throw new SiteAdoptError(`${failure.message}\nBefore that, the adopt ${done.join(" and ")}${where}.`);
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
  report.applied = true;
  report.app = frontendApps(projectDir).apps.some((a) => a.site === opts.site && a.dir === report.dir);

  if (report.syncWasOn) {
    const { turnOffStaticHostGitSync } = await import("../deploy/static-host.js");
    try {
      await turnOffStaticHostGitSync(opts.target, row);
      report.syncOff = true;
    } catch (err) {
      report.syncError = err instanceof Error ? err.message : String(err);
    }
  }
  return report;
}
