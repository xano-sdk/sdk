# Pulling an existing workspace

What `npx @xano/sdk init --from` writes, how faithful the pull is, and how to read its report.

## Running it

A pull is `init` with `xano/` filled from an existing backend instead of the empty starter,
so it is the scaffold command with one extra flag:

```bash
npx @xano/sdk init my-app --from workspace          # your real workspace (the one your login is scoped to)
npx @xano/sdk init my-app --from ephemeral:my-env   # a named ephemeral environment
npx @xano/sdk init my-app --from local:<name> # a running Xano Engine (`local list`) — no login
npx @xano/sdk init my-app --from ./ws.json          # a bundle already on disk — offline, no login
```

`--from` takes any backend in [the CLI's one grammar](cli.md#naming-a-backend) —
`workspace`, `ephemeral[:<name>]`, `local[:<name>]`, `tenant:<name>`, `release:<name>` —
or a bundle path. Unlike most commands it has no default: a pull names its source.

A Xano Engine **export bundle** (the `.tar.gz` a workspace downloads as at the end of a hosted
trial) is a source too, and the one that carries the data: `init --from <bundle.tar.gz>` writes
the code as above and puts the workspace's records, stored files and instance secrets in
`xano/data/`, which `deploy --local` then runs the engine on
([From a workspace exported from Xano](deploying.md#from-a-workspace-exported-from-xano)).
It needs no Xano login. With no directory named, the project is written to a new one named
after the exported workspace, never the current directory. A target whose `xano/data/` already
holds data is refused rather than written over, and so are `--branch`, `--with-sites` and
`--profile`, which do not apply to one workspace's data. When the export left some stored files
out, the run warns: those still read from the hosted storage, which goes with the hosted
instance.

Everything else about the project is unchanged: `--framework` (`react`, `svelte` or `none`), the
theme flags, `--no-agents-md` and `--web` mean the same thing here as they do without `--from`.
The flags that describe the pull itself — `--report`, `--skip-roundtrip`, `--branch`,
`--no-secrets`, `--exclude`, `--no-sites`, `--with-sites` and `--origin` — are refused without
it rather than silently ignored, as is `--yes` without `--from` or `--force`.

The target directory decides what is written around `xano/`, as it does for a plain
[`init`](scaffold.md#no-frontend-and-existing-apps):

- **Empty or missing:** a new project, with the frontend `--framework` names (`none` for the
  backend alone).
- **A previous pull** (`xano/.xanosdk-codegen.json` is there): `xano/` is refreshed in place —
  see [Verification, and the decode report](#verification-and-the-decode-report) below.
- **Anything else:** an existing app, which gets the backend only. The decoded `xano/` is
  written, and the `xano:*` scripts and the backend's dependencies are merged into its
  `package.json`. An existing `xano/`, a file the pull would write, or a `xano:*` script with
  another command is a clash: all of them are listed and nothing is read or written unless
  `--force`. `--framework react|svelte` and the frontend-only flags are refused.

```bash
cd my-existing-app && npx @xano/sdk init --from workspace   # add the pulled backend to this app
```

### The sites too

`init --from workspace` brings each of the workspace's sites' live code into `frontend/` after the
backend, as `npx @xano/sdk site pull` does on its own (see "Pulling a site's live code" in
[deploying](deploying.md)): one site is `frontend/` with the site named in `package.json`, several
are `frontend/<site>/`. It lists what it will write and confirms, keeps an app folder that is
already there, and never touches `xano/`. `--no-sites` skips it (`--with-sites` is still accepted).
When the sites will be pulled and the workspace has any, a new project gets no starter app:
`frontend/` holds the sites' live code instead, and the run says so. `--framework` or a
frontend-only flag asks for the starter anyway, and `--no-sites` writes the starter and no sites.
Off a terminal without `--yes` the backend is pulled and the sites are skipped with a note to run
`site pull`. Other sources have no sites.

`pull` refreshes the backend only, unless `--with-sites`. After a pull from the workspace it names
each site the project keeps whose live build its frontend does not hold, and changes nothing:

```text
i shop is live on build 136 (published from commit 011765b), which isn't in this frontend. Run `xanosdk site pull shop --force` to bring it down, replacing frontend/shop/.
```

A build is accounted for when its description names a commit in the project's git history (with no
uncommitted changes), or when it is the build the last site pull here recorded in
`.xano/sites.json`. When the sites cannot be read, the hint is skipped.

```bash
npx @xano/sdk init my-app --from workspace --yes   # the backend, then every site's app
npx @xano/sdk init my-app --from workspace --no-sites   # the backend only
npx @xano/sdk pull --with-sites                    # refresh the backend, then pull sites not in frontend/ yet
```

### Just the tree: `generate`

`npx @xano/sdk generate <source>` writes the same decoded tree `init --from` puts in `xano/`, and nothing
else — no `package.json`, no frontend, no round-trip check. Use it to drop a backend into a repo
that already has its own shell, or to read one.

```bash
npx @xano/sdk generate workspace                    # → ./xano
npx @xano/sdk generate release:v1 --out ./backend   # a stored release
npx @xano/sdk generate ephemeral:my-env             # also tenant:<name>, local[:<name>]
npx @xano/sdk generate ./ws.json                    # a bundle on disk — offline, no login
npx @xano/sdk generate workspace --branch staging   # --branch applies to `workspace` only
```

The output directory must be new, empty, or a tree an earlier decode wrote — `generate` and
`init --from` both leave `.xanosdk-codegen.json` in it, and that marker is the proof. Replacing a tree
needs `--force`, and keeps its `.env` and `.secrets.json`; a non-empty directory
without the marker, or the working directory itself, is refused even with `--force`. Env var names
land in `.env.example`; the values a bundle carries land in the tree's `.env` — owner-only and
gitignored, as `init --from` writes them — unless `--no-secrets` declines them, and an existing
`.env` is kept. `--json` names them under `env` (names only). `xano.lock` is reconciled the way `pull` does it:
an entry survives only when the source still carries an object with that name and identity, so
generating a different backend into a tree cannot carry its old identities forward.

### Pulling a branch

`--branch <label>` reads that branch instead of the live one:

```bash
npx @xano/sdk init review-staging --from workspace --branch staging
npx @xano/sdk pull workspace --branch staging              # refresh that tree from the same branch
npx @xano/sdk workspace export --branch staging --path -   # the raw bundle, same selector
```

Only logic differs. Tables and microservices are shared by every branch, so the schema in the
tree is the same one live has — a branch pull changes the APIs, functions and tasks around it.

Three things are refused rather than quietly worked around, because each would otherwise hand
back a plausible tree built from something other than what was asked for:

- **A label the workspace does not have**, answered with the labels it does have.
- **An instance too old to honor the selector.** Such an instance accepts the branch, ignores
  it, and returns the live branch with a success status — so the SDK asks it about a branch
  that cannot exist first, and refuses to read at all if it gets an archive back instead of a
  refusal.
- **`--branch` on a source with no branches to choose between** — an ephemeral carries the
  logic it was deployed with, and a bundle file is one archive already exported from one
  branch. Re-export, or deploy from the branch you want, instead.

### Leaving microservices out

`--exclude microservice` on `init --from`, `pull` or `generate` leaves the workspace's
microservices out of the tree. `init --from` and `pull` record the choice in `package.json`:

```json
{ "xanosdk": { "@xano/sdk": { "exclude": ["microservice"] } } }
```

From then on every pull, `workspace diff` and release reads the workspace without them, so
they are neither reported as unexpected nor touched: a merge leaves the workspace's own
microservices as they are. `XANOSDK_EXCLUDE=microservice` does the same for every command run
with it, without recording anything.

- A compile leaves out any microservice the tree still registers (one pulled before the
  exclusion), with a notice naming them. It is not a `--strict` failure.
- `--prune` and `--replace` are refused while the project excludes a kind: both delete what
  the release does not carry, which would include the workspace's own microservices.
- `--exclude` takes only `microservice`; any other value is refused.

## The generated tree

Inside, `xano/` is shaped the way the workspace is: one directory per kind, with each
object under its parent — queries under the API group that owns them, triggers under
what they fire on. Each table gets its own `table/<name>.ts`, settings sit in `xano/workspace.ts`,
`_shared.ts` holds anything else referenced from more than one file, and `xano/README.md`
lists anything that did not translate cleanly.
Object identities (`guid`) are preserved, so cross-references stay intact. A statement
this SDK does not model yet round-trips verbatim rather than breaking the pull.

Pulled objects are authored the same way you would write them by hand — `table({...})`,
`query({...})`, `defineFunction({...})` — so the generated tree keeps its types. A pulled
table's columns still check on `fieldName`/`output`/`sortBy`, `InferInput<typeof q>` still
resolves a pulled query's payload, and a pulled agent still types `s.ai.agent.run`.

A pull states what the source workspace actually holds and leaves out what the SDK would
put back anyway. A table's `primary(id)` / `created_at` / `gin(xdo)` indexes are the
engine's standard set, so only the indexes someone created are listed. A trigger comes back
through the factory that built it (`tableTrigger`, `realtimeTrigger`, …) rather than a bare
`satisfies TriggerDef`, which keeps its typed stack handle; the two realtime types that bind
a def handle are the exception, since a stored trigger carries two guids with no way to know
they agree. And two objects that reference each other — a pair of tables joined both ways,
two functions that call each other — can't both be declared first, so the second reference
is a `{name, guid}` const hoisted to the top of the file (`const OrdersRef = {…}`) instead of
an import that would close a cycle. Only the guid is ever read, so it binds exactly.

An **audited table** comes back with its `audit` setting (`enabled: false` when auditing is off
but the log is kept, so the next deploy does not delete it). Its `<table>_audit` log is not
written as a table: every reference to it prints as `auditLog(<table>)`, and the log's identity
is pinned in `xano.lock`, so a deploy keeps the live log. A `mask` or `exclude` name left over
from a removed field is dropped and reported, and a log whose table was deleted, or that Xano
renamed because another table took its name, is reported as a workspace problem with the fix.

`xano/README.md` also lists objects that were **already empty in the source** — an
endpoint someone created and never filled in pulls as a def with no `stack`, which looks
identical to a decode that gave up. The report is what tells the two apart.

A few options exist only so a pull can be *faithful*, and reading them in generated code
is the only time you should see them: `table: null` / `fn: null` (a statement whose target
was deleted or never bound), `merge` / `hidden` on a field, `paging: { enabled }` on a
query, `c.blank(tag)` (the editor's unconfigured value box — **not** a zero or an
empty collection; the engine reads `""` and `"0"` differently, so tidying one into the
other changes what the workspace stores), and `c.null("const:obj")` (the object-typed null
a `db.*` statement's `@meta` slot carries — different stored bytes from `c.obj(null)`,
which is the blank object, though both evaluate to null). They describe what the source workspace actually
stored — a pulled `table: null` is a defect to fix upstream, not a shape to copy — and
each carries that warning at the call site. A blank binding also reports, because a
statement wired to a table or function that no longer exists is worth seeing even though
it round-trips exactly.

## Verification, and the decode report

Then it checks its own work: the project it just wrote is loaded, exported, and diffed
against the workspace it came from. A mismatch names the object and fails the command
(`--skip-roundtrip` opts out). So "it compiled" and "it means the same thing" are separate
claims, and you get both.

A tree that passes gets its `xano/xano.lock` from that same export, so the lock is committed
with the first commit rather than written by the first deploy. As with a plain `init`, the
project is pinned in `xano.profile.json` to the profile the pull ran under. Under `--json` the
command answers with the project — `dir`, `name`, `pinnedProfile`, `lock`, `verified` — and
the findings under `report`.

The findings above are printed either way. Verification runs after decoding is finished,
so whether it passes, disagrees, or cannot run at all, the report describing the decode is
rendered first — and a tree that was written but does not re-export exits **2**, distinct
from the **1** you get when nothing was written at all. A tree that fails verification is
reported as unverified rather than ready, and the deploy next steps are withheld: the check
exists precisely because re-exporting that tree does not reproduce the workspace it came
from.

**A source that carries one object twice.** An export can repeat a stored object — the same
guid appearing on several records, differing only in generated editor ids. Those are merged
into one definition keeping the original guid, and the merge is reported as a notice, so a
tree holding fewer objects than the archive has records is explained rather than merely
smaller. Records that share a guid but genuinely differ are refused before anything is
written (exit **1**), naming both records and the fields they disagree on: one guid cannot
describe two objects, and renaming one or pinning a fresh guid would repoint every
reference that resolves through it.

**Reading the report.** It opens with a headline (`27 distinct issues across 424 findings;
3 need your attention`) and splits into three sections, most actionable first: *problems in
your workspace*, *things Xano SDK could not model*, and the things stated only so the output
is not ambiguous. That split is the question a reader actually has — a `raw()` passthrough
is ours to close, a lambda reading an unbound name is theirs to fix, and an empty object is
neither. Findings that repeat the same sentence across objects collapse to one line with a
count and a collapsed object list, and each names the generated file it landed in.
`--report full` prints every site instead; `--report json` prints the findings as data (piped
or under `--json`, as the `report` field of the command's one JSON document), and the same data is written into `xano/.xanosdk-codegen.json` on every pull, so parity is
trackable release over release and gateable in CI without scraping output.

Re-pulling is a real workflow: a second `init --from` into the same directory refreshes
`xano/` and leaves the rest of the project — your `package.json`, your `frontend/` —
exactly as you left it. No `--force` needed, because the tree carries a marker saying it
was decoded. It and `npx @xano/sdk pull` share one planner: before any write it lists the files it
will delete and the files it will rewrite — telling a file you edited since the last decode
from one only the source changed — refuses a `xano/` git reports as dirty, and asks; without
a terminal, `--yes` answers. It removes only files the previous decode wrote; one you added
beside them is kept and named. `xano.lock` is reconciled against the source (dropped entries
are listed), then updated from the new tree, so `export --check` passes after it. `--force`
over a `xano/` no decode wrote follows the same rules.

> ⚠️ **`xano/` is your source once pulled — commit it.** A refresh overwrites the files it
> decodes, so commit before one (an existing `xano/` that isn't a previous pull is a clash, and
> needs `--force`).
> Pulled from a running backend or a bundle `.json`, it carries schema only — no table rows or
> stored files (an export `.tar.gz` is the source that brings data, into `xano/data/`).
> `npx @xano/sdk deploy` sends it to the Xano Engine on this machine (`--ephemeral`: a disposable
> ephemeral environment) as a *full replace*, unless `--keep-data` (which `npm run xano:deploy`
> passes) — and a project with its own data in `xano/data/` is always merged into, never
> replaced; `npx @xano/sdk promote <release>` or `npx @xano/sdk deploy --to workspace` merges it
> into your real workspace. Workspace env vars are declared by name in committed source; the
> values the source carries land only in the gitignored `xano/.env` (and documentation tokens in
> `xano/.secrets.json`), and `--no-secrets` writes neither.

---
