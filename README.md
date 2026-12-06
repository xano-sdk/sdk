<div align="center">

# Xano SDK

### Write your backend in TypeScript. Run it anywhere.

**The official TypeScript SDK for [Xano](https://xano.com), one platform to build, run and
govern AI-built software. Your coding agent writes the database, the APIs, even AI agents.
Run it on your own machine on the Xano Engine, with no account and no network. When it's
ready, one command puts the same code live on Xano.**

[![npm](https://img.shields.io/npm/v/@xano/sdk?color=%230055FF&label=%40xano%2Fsdk)](https://www.npmjs.com/package/@xano/sdk)
[![node](https://img.shields.io/node/v/@xano/sdk)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/@xano/sdk)](LICENSE)

[What is Xano](#what-is-xano) ·
[Why](#why-xano-sdk) ·
[Quickstart](#quickstart) ·
[Xano Engine](#xano-on-your-machine) ·
[The model](#the-model) ·
[Typed frontend](#a-type-safe-frontend-for-free) ·
[Already on Xano?](#already-have-a-xano-workspace) ·
[Agent skill](#the-agent-skill) ·
[Deploying](#deploying) ·
[Reference](#reference) ·
[SDK docs](https://sdk.docs.xano.com)

</div>

```bash
npx @xano/sdk init my-app && cd my-app   # 1. scaffold your backend + frontend
npm run xano:deploy                      # 2. run the backend on the Xano Engine, on your machine
npm run dev                              # 3. start the frontend, already wired to it
```

```
→ Deploying ./xano/index.ts → Xano Engine
✓ Xano Engine xanosdk-4f2a91 deployed
! New Xano Engine URL:
    http://127.0.0.1:53358                                  ← your backend, on your machine
  Pointed .env.local at this deploy (VITE_XANO_HOST)        ← the frontend, wired in
```

<div align="center">

**From an empty folder to a running full-stack app, without signing up.**

Every command is `npx @xano/sdk <cmd>`: inside a project it runs the installed SDK, anywhere else the latest release.

</div>

---

## What is Xano?

[Xano](https://xano.com) is **one backend platform to build, run and govern AI-built
software**. Your coding agent writes the database, APIs, MCP servers and agents in TypeScript
with the Xano SDK; you run them on the Xano Engine on your machine, then deploy them to Xano,
where one set of rules governs every release. It's built for business-critical systems in
production, not prototypes: Postgres, REST APIs, auth, background tasks, realtime, file
storage, MCP servers and AI agents in one place, with nothing to assemble, on Kubernetes with
SOC 2 Type II, ISO 27001, HIPAA and GDPR coverage ([trust center](https://security.xano.com)).

[Docs](https://docs.xano.com) ·
[Community](https://community.xano.com) ·
[YouTube](https://www.youtube.com/@XanoHQ) ·
[X](https://x.com/xanohq) ·
[Status](https://status.xano.com) ·
[Pricing](https://www.xano.com/pricing)

---

## Why Xano SDK

- **🤖 Write with AI.** Your agent writes well-typed TypeScript that always compiles to a
  valid, importable workspace. The package ships machine-readable grounding (`llms.txt` and
  its topic files), `init` drops an `AGENTS.md` brief into every project, and the
  [agent skill](#the-agent-skill) teaches Claude Code, Codex and Cursor the rules.

- **💻 Run locally.** The Xano Engine is your whole backend on your laptop: no account, no
  network, starts in seconds, keeps your rows, and opens the Xano editor so you can see what
  got built. Its version is pinned in `package.json` ([details](#xano-on-your-machine)).

- **🚀 Deploy to Xano.** One `npx @xano/sdk deploy` ships the same code, backend **and** static
  frontend, to an **ephemeral** on Xano's cloud, then a release takes it to your **workspace**.

- **🛤️ Guardrails ahead of every change.** One set of rules for every person and every agent:
  `export --strict` fails CI on any warning, `deploy --test` stops on a failing suite, and
  `promote` refuses anything missing.

- **📦 TypeScript is the source of truth.** Tables, endpoints, functions, triggers, tasks,
  middleware, AI toolsets: typed TS in your repo. Review it in PRs, diff it, roll it back.
  Re-running a deploy never duplicates objects, and `xano.lock` keeps renames as renames.

- **🧩 The types flow to your frontend.** A generated route manifest types every call, so a
  backend rename is a compile error, not a 404.

- **🔁 It works both ways.** Already have a workspace? `init --from workspace` reads it back
  as real, readable TypeScript, then deploys.

---

## Quickstart

**1. Scaffold.** No sign-in needed. `init` writes a Vite frontend under `frontend/` (React 19 +
shadcn/ui by default, SvelteKit with `--framework svelte`, none with `--framework none`), a Xano
SDK backend under `xano/`, and the `xano:deploy*` scripts already wired.

```bash
npx @xano/sdk init my-app && cd my-app
```

Theme it with a flag (`--theme zinc-blue --dark toggle`) or pick everything in a browser with
`--web`. The starter backend is empty but already deploys: grow it from `xano/EXAMPLE.md`.
Flags, presets, theming and add-ons: [The scaffolded project](https://github.com/xano-sdk/sdk/blob/main/guides/scaffold.md).

**Already have an app?** Run `init` inside it. In a directory that already has files, `init`
adds only the backend, with no prompt: it writes `xano/`, merges the `xano:*` scripts and
dependencies into your `package.json`, and writes no frontend. Anything it would overwrite is
listed and refused unless you pass `--force`
([details](https://github.com/xano-sdk/sdk/blob/main/guides/scaffold.md#no-frontend-and-existing-apps)).

**2. Run it on the Xano Engine.** The first deploy downloads the engine for your platform and
pins its version in `package.json`; every one after starts in seconds, offline.

```bash
npm run xano:deploy  # typecheck, then deploy the backend to an engine on this machine
npm run dev          # the frontend, pointed at it through .env.local
```

The deploy prints the backend URL and a link that opens the Xano editor on the engine.
That's the dev loop: edit `xano/`, redeploy, and keep `npm run dev` running. Redeploys keep
your rows (`--keep-data`); `-- --reset` gives a clean, re-seeded slate.

**3. Put it on Xano's cloud.** When you want a URL to share, sign in once and deploy to a
disposable **ephemeral**, a real Xano environment with its own address. The deploy prints
the backend and frontend URLs and bakes the backend one into your build as
`window.XANO_HOST`, so the frontend never needs to know it ahead of time.

```bash
npx @xano/sdk login            # OAuth in your browser, no API keys to copy around
npm run xano:deploy:ephemeral  # build the frontend, ship both → live URLs
```

> No browser on this machine (a container, a Codespace, CI)? `npx @xano/sdk login --paste`
> prints the URL to open anywhere, and a token from your instance's settings works headless.
> See [Signing in & deploying](https://github.com/xano-sdk/sdk/blob/main/guides/deploying.md).

**4. Release it to your workspace:** `deploy --ephemeral --test`, `release create v1`, `promote v1` ([Deploying](#deploying)).

**Prefer to wire it by hand?** Install `@xano/sdk` in an ESM project and deploy
`xano/index.ts` with `npx @xano/sdk deploy ./xano/index.ts`; [Project structure](https://github.com/xano-sdk/sdk/blob/main/guides/project-structure.md)
has the two-line setup and the one rule that bites.

---

## Xano, on your machine

The **Xano Engine** is the whole Xano backend,
packaged to run on your laptop: a single binary with Postgres built in. `npx @xano/sdk deploy`
brings one up and deploys into it; it is where a deploy goes by default.

- **No account, no network.** A Xano Engine needs no sign-in, a cached one deploys offline,
  and every import runs on your machine. Your coding agent iterates against a real backend
  without credentials.
- **Your data stays put across redeploys.** `--keep-data` merges each deploy into what the last
  one left, so rows you entered through the app survive the edit. Rows survive only in tables
  and columns that keep their names; an engine restart or update starts empty (the next deploy
  seeds) unless the project runs on its own `xano/data`. `--reset` starts over and re-seeds.
- **The Xano editor, locally.** Every deploy prints a sign-in link to the Xano editor running
  on the engine, so you can browse your tables and see what your code compiled to in Canvas
  View and the Function Stack.
- **The whole stack.** `--static ./frontend/dist` has the engine serve your built frontend
  too, and a SvelteKit app built with `@xano/sdk/sveltekit` renders on the server there.
- **Pinned, like a dependency.** The first run pins the engine version in `package.json`;
  commit it and every checkout runs the same engine. Newer ones are offered, never forced.
- **Every command reaches it.** After a local deploy, `test run-all`, `tables`, `env set`
  and `status` target the engine without a flag, and with no account.
- **An MCP server for your agent.** `init` connects Claude Code and Cursor to it: they read tables and
  rows, seed data, and run functions and tests. Code still changes in `xano/` and ships with a deploy.
- **Xano AI, from your sign-in.** Signed in with `xanosdk login`, each deploy gives the engine's agents a
  Xano AI credential that lasts as long as the engine (a day at most), billed to you (`--ai-billing instance`: the instance owner). Signed out,
  the deploy still works and says how to turn Xano AI on.

```bash
npx @xano/sdk local list          # the engines running on this machine
npx @xano/sdk local mcp           # how a coding agent connects to the engine's MCP server
npx @xano/sdk local stop <name>   # stop one
npx @xano/sdk local update        # move the pin to the latest engine
npx @xano/sdk local cache fetch   # download an engine now, to deploy offline later
npx @xano/sdk local cache clear   # reclaim the disk space
```

Where it keeps its data, serving a frontend, trying an engine build without moving the pin:
[Deploying locally](https://github.com/xano-sdk/sdk/blob/main/guides/deploying.md#deploying-locally).

---

## The model

You author declarative def-objects, register them on one `Xano` instance, and Xano SDK
compiles the whole thing into Xano's importable bundle.

```ts
import { workspace, table, query, apiGroup, f, input, s, inp, ref, c, expr, col } from "@xano/sdk";

// A database table. `id` + `created_at` auto-inject, so declare only your own columns.
const user = table({
  name: "user",
  auth: true,
  schema: {
    email: f.email({ required: true, methods: ["trim", "lower"] }),
    name:  f.text(),
  },
});

export const post = table({
  name: "post",
  schema: {
    title:     f.text({ required: true }),
    body:      f.text(),
    published: f.bool({ default: false }),
    author:    f.tableRef(user),          // a real foreign key, type-checked
  },
});

// A public API group + endpoint. This query def is also the contract your frontend imports.
const blog = apiGroup({ name: "blog", canonical: "blog" });

const listPosts = query({
  verb: "GET",
  apiGroup: blog,
  name: "list_posts",
  stack: [
    s.db.query({ table: post, where: expr(col("published"), "=", c.bool(true)), as: "rows" }),
  ],
  response: ref("rows"),
});

const createPost = query({
  verb: "POST", apiGroup: blog, name: "posts",
  input: { title: input.text({ required: true }), body: input.text() },
  stack: [s.db.add({ table: post, row: { title: inp("title"), body: inp("body") }, as: "row" })],
  response: ref("row"),
});

export default workspace("blog")
  .registerApiGroups([blog])
  .registerTables([user, post])
  .registerQueries([listPosts, createPost]);
```

Tab-complete `s.` to discover the entire statement catalog: `s.db.*`, `s.math.*`,
`s.array.*`, `s.text.*`, `s.storage.*`, `s.api.*`, `s.cloud.*`, control flow, Xano AI
(`s.ai.text.generate`, image, video, speech, embeddings, rerank), AI agent runs, and more. **All 227 engine statement surfaces are authorable**: every field name matches
the Xano engine, and the emitted shape is checked against bytes a real engine stored. Where
a surface has no stored instance behind it, it is built from the engine's own schema;
[Coverage](https://github.com/xano-sdk/sdk/blob/main/guides/coverage.md) says which is which.

Give a table a `seed` array and those rows ship into the database on deploy, so a fresh
environment comes up with its lookup tables and fixtures already in place. A file column or an
MCP icon takes `hostedFile("./logo.png", import.meta.url)`: the file ships with the deploy. `audit: {}` on a table records every change to it in a read-only history read with `auditLog()`.

`knowledge()` is markdown shared by every AI that builds this backend: Xano's AI builder,
people authoring in XanoScript, and your coding agent, which reads the same `.md` files here:

```ts
knowledge({
  name: "deploy-runbook",
  description: "How this workspace ships: environments, gates, and rollback.",
  body: knowledgeFile("./deploy-runbook.md", import.meta.url),
  refs: knowledgeDir("./deploy-runbook", import.meta.url),
});
```

Deploy and `pull` keep the copies in sync, so the guidance is reviewed in a diff and versioned
with the code it describes. An `agent()` run never reads it: that goes in its `llm.systemPrompt`.

Tables, fields, statements, values, inputs, and middleware are all in the
[Authoring reference](https://github.com/xano-sdk/sdk/blob/main/guides/authoring.md); every
kind you can author is in [Object kinds](https://github.com/xano-sdk/sdk/blob/main/guides/object-kinds.md).

---

## A type-safe frontend, for free

Because your API is a typed def, the code that *calls* it never re-types a URL or a request
body: paths and request types come from a generated route manifest, responses from the defs:

```bash
npx @xano/sdk routes ./xano/index.ts --emit xano/routes.gen.ts   # scaffolds run this before dev/build/typecheck
```

```ts
import { ROUTES, routePath, routeUrl, type RouteInputs } from "../xano/routes.gen.js"; // plain data, imports nothing
import type { post } from "../xano/index.js";            // the model above
import type { InferRow } from "@xano/sdk";

const BASE = window.XANO_HOST ?? import.meta.env.VITE_XANO_HOST; // deploy injects it; .env.local in dev

type NewPost = RouteInputs["POST posts"];              // { title: string; body?: string }
type Post = InferRow<typeof post>;                     // { id: number; created_at: number; title: string; … }

async function createPost(body: NewPost): Promise<Post> {
  const res = await fetch(routeUrl(routePath("POST posts"), BASE), {
    method: ROUTES["POST posts"].verb, headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  return res.json();                                   // typed end to end
}
```

- **`routePath("POST posts")`** → the endpoint path, resolved from your code (or the frozen
  `xano.lock`). Keys are `"<VERB> <name>"` and are checked at compile time; a path with
  `{param}`s takes them as a second argument, names checked too. A backend rename is a
  compile error rather than a 404. Fetch `routeUrl(path, base?)` (`window.XANO_HOST` by default),
  never a bare path: the published site answers `/api:` itself.
- **`RouteInputs["POST posts"]`** → the request-payload type, under the same keys
  (`ChannelInputs`/`MessageInputs` for realtime); `InferInput<typeof q>` is the def-side twin.
- **`InferRow<typeof post>`** / **`InferResponse<typeof someQuery>`** → the table's row type
  and the endpoint's response type, closing the round trip. Rename or retype a column and
  every consumer breaks at compile time, exactly where you want it.
- **Runtime validation:** `npx @xano/sdk marketplace install zod` adds zod schemas to the file,
  keyed alike (`ROUTE_SCHEMAS["POST posts"].parse(body)`) and typechecked against the types.

Import defs with `import type` only: a def imported as a value carries the SDK runtime into
your bundle. Bundle numbers, inference rules, and the realtime and MCP helpers
(`socketUrl`, `channelPath`, `mcpUrl`) are in
[The typed frontend surface](https://github.com/xano-sdk/sdk/blob/main/guides/typed-frontend.md).

---

## Already have a Xano workspace?

`--from` runs the loop the other way: it reads a workspace and writes it back out as
readable Xano SDK source (real `s.db.query(...)`, `f.email()`, typed defs), not a JSON dump,
and inside the same runnable project `init` scaffolds. So a pull deploys:

```bash
npx @xano/sdk init my-app --from workspace   # your real workspace (the one your login is scoped to)
cd my-app
npm run xano:deploy                          # → your workspace, running on your machine
```

Its sites' live code lands in `frontend/` (`--no-sites` skips it). Object identities are
preserved, and a statement this SDK does not model round-trips verbatim rather than
breaking the pull. Then it re-exports the tree it wrote and diffs it against the workspace
it came from (`--skip-roundtrip` skips this).

> ⚠️ **After a pull, `xano/` is your source**: edit it and commit it. A pull carries schema
> only (no table rows or stored files), and deploying it is a *full replace* of the target,
> so try a change on the Xano Engine or a disposable ephemeral first.

The other sources (`--from ephemeral:<name>`, `--from ./ws.json`), how env var names and
values travel, the doc-site token, and how to read the decode report are in
[Pulling an existing workspace](https://github.com/xano-sdk/sdk/blob/main/guides/codegen.md). `--from <export>.tar.gz` (a workspace downloaded from Xano) also brings its rows: they land in the gitignored `xano/data/`, which `deploy --local` runs on and only merges into ([details](https://github.com/xano-sdk/sdk/blob/main/guides/deploying.md#running-on-your-own-data-xanodata)).

---

## The agent skill

`xano-backend` is an agent skill (`SKILL.md`) for the coding agent you already use: Claude Code,
Codex, Cursor, Copilot, Gemini CLI, Amp or OpenCode. When a project needs a backend and has none,
it has the agent confirm Xano with you, run `init`, deploy, and follow the `AGENTS.md` that `init`
wrote. (It is unrelated to `knowledge()`, the docs every AI building your backend reads.)

```bash
npx @xano/sdk agent-skill install   # into each coding agent on this machine (also: status, uninstall)
npx skills add xano-sdk/sdk         # or with the skills installer
```

In Claude Code: `/plugin marketplace add xano-sdk/sdk`, then `/plugin install xano@xano-sdk`.

---

## Deploying

Code moves through three places: the **Xano Engine** on your machine, a disposable
**ephemeral** on Xano's cloud, and your **workspace**. `deploy` reaches the first two.
Reaching anything real goes through a **release**, a stored snapshot of code that deployed
and passed its tests: `deploy --ephemeral --test`, then `release create v1`, then `promote v1`.

| Command | Project shortcut (adds a typecheck) | Where it goes |
|---|---|---|
| `npx @xano/sdk deploy` | `npm run xano:deploy` (adds `--keep-data`) | The **Xano Engine** on this machine, the default. No network round-trip per deploy, and no Xano account needed. The first run downloads the engine and pins its version in `package.json` ([details](#xano-on-your-machine)). |
| `npx @xano/sdk deploy --ephemeral` | `npm run xano:deploy:ephemeral` (with the built frontend) | A disposable **ephemeral** on Xano's cloud: create-or-refreshed each run, auto-expiring, with its own URL. |
| `npx @xano/sdk promote <release>` |  | Your **main Xano instance** workspace, the production target. Lands a release on a branch named for it, reads the branch back, and fails naming anything the release declared that did not arrive. `--set-live` serves it once that check passes. |
| `npx @xano/sdk tenant deploy <tenant> <release>` |  | A **customer tenant**: the same release, on someone else's deployment. It **replaces** what the tenant serves; static hosting is kept. |
| `npx @xano/sdk release transfer <release> --to-profile <profile>` |  | **Another workspace or instance**: copies the stored release, checked by content hash, to `promote` there. |
| `npx @xano/sdk deploy --to <dest>` |  | The **escape hatch**: merges a local build straight into `workspace` or `tenant:<name>`, skipping the release record. |
| `npx @xano/sdk publish <dir>` | `npm run xano:deploy:frontend` | **Just the frontend**: an already-built directory onto the Xano Engine or ephemeral you last deployed to, `workspace`, or `tenant:<name>`. The retry when a frontend fails after its backend landed. |

- Every `deploy` is a **full replace** of the disposable environment, table records included,
  unless `--keep-data` merges.
- `promote` changes what your code defines and keeps every row. Tables are shared by every
  branch, so a release that alters one is refused without `--allow-shared-schema-changes`.
- `--branch <label>` lands on a non-live branch and `--set-live` promotes it.
- `release create` and `release transfer` refuse a release name that already exists.
- On `deploy --to workspace` (never `promote`), `--backup-branch` first
  snapshots live's logic, not its shared tables, for a one-`set-live` rollback.
- `deploy --to workspace` refuses to overwrite an object edited in Xano since your last deploy
  or pull (`workspace diff` lists them); pull first, or pass `--overwrite`.

`npx @xano/sdk status` answers where you stand in one read: who you are signed in as, which
instance and workspace, and the backend this project last deployed to. Every flag, the
identity model, `--json` and exit codes, and headless CI runs are in
[Signing in & deploying](https://github.com/xano-sdk/sdk/blob/main/guides/deploying.md).

### Testing

The tests you author (a `tests` entry on a query, function, middleware, tool, prompt or resource, or a standalone
`workflowTest()`) run against a deployed environment:

```bash
npx @xano/sdk test run-all                       # the Xano Engine or ephemeral you last deployed to
npx @xano/sdk test run-all --on workspace        # or your real workspace
```

A failing suite exits **5**, distinct from a crash, so CI can tell the two apart. To deploy
and prove it in one step, `npx @xano/sdk deploy ./xano/index.ts --test`. A test's non-empty `datasource` is
stored on the test and cloned before every run, so a test left on `"live"` clones your real
database when it runs against the workspace
([Object kinds](https://github.com/xano-sdk/sdk/blob/main/guides/object-kinds.md)).

---

## Reference

Every kind, statement, filter, and field type is typed, so your editor's autocomplete is
the quickest lookup: tab-complete `s.`, `f.`, `c.`, `fl.`, `input.`. The
[SDK docs](https://sdk.docs.xano.com) are the full written reference; the guides carry the
shape of a project and the behavior that will bite you:

| Guide | What's in it |
|---|---|
| [Project structure](https://github.com/xano-sdk/sdk/blob/main/guides/project-structure.md) | How a `xano/` project is laid out, why registration is explicit, wiring one by hand |
| [The scaffolded project](https://github.com/xano-sdk/sdk/blob/main/guides/scaffold.md) | What `npx @xano/sdk init` writes, the two frontend presets, no frontend, existing apps, theming, add-ons, SvelteKit rules |
| [The marketplace](https://github.com/xano-sdk/sdk/blob/main/guides/marketplace.md) | Finding add-ons, the two kinds of module, and the install/reinstall/remove lifecycle |
| [The module contract](https://github.com/xano-sdk/sdk/blob/main/guides/module-contract.md) | Building an add-on: the manifest fields, the plugin types, every hook, and what is refused |
| [Object kinds](https://github.com/xano-sdk/sdk/blob/main/guides/object-kinds.md) | Every authorable kind, and splitting a workspace across microservices |
| [Authoring reference](https://github.com/xano-sdk/sdk/blob/main/guides/authoring.md) | Tables and fields, statements, values, inputs, middleware, seed data |
| [CLI](https://github.com/xano-sdk/sdk/blob/main/guides/cli.md) | Every command, the agent skill, shell completion, and what failures look like |
| [Warning and error codes](https://github.com/xano-sdk/sdk/blob/main/guides/codes.md) | Every code the CLI and the build emit, with what it means |
| [Signing in & deploying](https://github.com/xano-sdk/sdk/blob/main/guides/deploying.md) | Auth, deploying to the Xano Engine on this machine (the default) or an ephemeral, running on a workspace's exported data, sites and `--static`, releasing to production, `npx @xano/sdk preflight` |
| [Environment & identity](https://github.com/xano-sdk/sdk/blob/main/guides/environment.md) | Every environment variable, and how `xano.lock` pins identity |
| [The typed frontend surface](https://github.com/xano-sdk/sdk/blob/main/guides/typed-frontend.md) | Path resolution, input/response inference, bundle cost, the route manifest |
| [Pulling an existing workspace](https://github.com/xano-sdk/sdk/blob/main/guides/codegen.md) | `init --from`, `pull` and `generate`: decoding a workspace, ephemeral, Xano Engine, release or export bundle (with its data) into `xano/`, bringing the sites along, how faithful it is, and how to read its report |
| [Reading a compiled bundle](https://github.com/xano-sdk/sdk/blob/main/guides/bundle.md) | `@xano/sdk/bundle`: walking, hashing and diffing compiled JSON from your own tools |
| [Coverage & agent grounding](https://github.com/xano-sdk/sdk/blob/main/guides/coverage.md) | What is covered, what is out of scope, and the files agents read |

The package also ships two machine-readable descriptions of the same surface, generated from
the SDK's own sources so they cannot drift from it: `llms.txt` (the router: the mental model
and the gotchas, plus a map of the `llms/*.md` topic files) and `manifest.json` (per-entry
detail: field schemas, filter arguments, stored names; its `cli` array plus `version` is the
[compatibility contract](https://github.com/xano-sdk/sdk/blob/main/guides/cli.md#checking-what-an-installed-sdk-can-do)
for tools that drive the CLI).

---

<div align="center">

**Build in TypeScript with AI. Run it on the Xano Engine. Ship it to Xano.**

AI builds software. Xano makes it trustworthy.

[SDK docs](https://sdk.docs.xano.com) ·
[npm](https://www.npmjs.com/package/@xano/sdk) ·
[GitHub](https://github.com/xano-sdk/sdk) ·
[Issues](https://github.com/xano-sdk/sdk/issues) ·
[Changelog](CHANGELOG.md) ·
[`llms.txt`](llms.txt): the agent-facing router, mapping the `llms/` topic files

Xano SDK is the official TypeScript SDK for [Xano](https://xano.com):
[docs](https://docs.xano.com) · [community](https://community.xano.com). The SDK is MIT
licensed. The Xano Engine it downloads is free to run but not open source; it is covered by
the [Xano Studio & Xano Engine License](https://docs.xano.com/legal/studio-and-engine-license).

</div>
