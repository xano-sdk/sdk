# Changelog

All notable changes to [`@xano/sdk`](https://www.npmjs.com/package/@xano/sdk).

This file is **generated** from the [GitHub releases](https://github.com/xano-sdk/sdk/releases)
each time one is published, so edit the release rather than this file. Each entry
summarizes one release and links to its full notes.

---

## 1.0.39 — Addon aliases that share a column's name

_2026-12-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.39)

This release lets a workspace round-trip when an addon's alias has the same name as a column of its row.

- Addon aliases that share a column's name

---

## 1.0.38 — Adopt a Git-synced site, and AI call costs

_2026-12-15_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.38)

This release moves a site that builds from its own Git repository into your project, types the cost of AI calls, and keeps request history off when you turned it off.

- Adopt a Git-synced site
- AI call costs
- History that is off stays off

---

## 1.0.37 — One raw() statement no longer fails a decode

_2026-12-14_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.37)

This release keeps a workspace decode going when one statement falls back to `raw()`, and says plainly when a step points at a deleted table.

- A raw() fallback no longer fails the decode
- A step on a deleted table says so

---

## 1.0.36 — Older workspaces import again

_2026-12-08_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.36)

This release fixes importing older workspaces. A workspace that had ever used service versioning could not be pulled or opened in Studio: the import refused it, even though nothing was wrong with the workspace. It now imports.

- Workspaces that used service versioning import again

---

## 1.0.35 — The engine asks for its license

_2026-12-08_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.35)

This release covers the Xano Engine's license and two deploy messages. The engine now asks you to accept its license before it serves. A local deploy asks you once in the terminal and remembers your answer, and CI accepts it with one variable. Deploys now tell you when the instance can't run the microservices you're shipping, and when a static site is still building.

- A local engine asks for its license once, in the terminal
- Deploys warn when the instance can't run your microservices
- A static site that's still building is reported as building

---

## 1.0.34 — Tables keep their change history

_2026-11-30_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.34)

Tables can now record their change history. Set `audit` on a `table()` and Xano keeps every insert, update and delete in a read-only log your function stacks read with `auditLog()`. Studio workspaces that already audit tables now pull into code that compiles and deploys back with that history intact.

- `table({ audit })` records every change to a table
- `auditLog(table)` reads the history, and nothing can write to it
- Pulling a workspace with audited tables works
- The guides and CLI messages match what the CLI does today

---

## 1.0.33 — Engines download from the release CDN

_2026-11-28_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.33)

Local engines now download from Xano's release CDN. Nothing changes in how you run them, unless you had set `XANOSDK_ENGINE_RELEASES_URL`.

- `--local` finds engine releases on cdn.xano.com
- ⚠️ `XANOSDK_ENGINE_RELEASES_URL` names a release folder

---

## 1.0.32 — A downloaded workspace runs on its own data

_2026-11-24_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.32)

A workspace downloaded from Xano now opens as a project and runs on its own data.

- `init --from <bundle>` turns a downloaded workspace into a project
- `deploy --local` runs on `xano/data`
- `xano/data` stays private

---

## 1.0.31 — Fetch an engine ahead of time

_2026-11-24_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.31)

You can now download a Xano Engine ahead of time, so a later `deploy --local` runs with no network.

- `local cache fetch` downloads an engine before you need it

---

## 1.0.30 — Sites travel with the project

_2026-11-24_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.30)

Sites now travel with the project. A pull brings each site's live code into `frontend/`, a publish keeps each app's source with its build, and `site serve` points Dev or Prod at a build that already exists. A local Xano Engine no longer has a builder sign-in, so `impersonate` refuses one.

- `site pull` brings each site's live code into `frontend/`
- `init --from workspace` brings the sites by default
- `pull` says when a site's live build isn't in your frontend
- `site serve` points Dev or Prod at an existing build
- `publish` keeps each app's source with its build
- `routeUrl()` builds backend URLs that work on the live site
- A pull verifies on workspaces with inheriting history modes
- ⚠️ `impersonate` refuses a Xano Engine

---

## 1.0.29 — Honest build provenance

_2026-11-22_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.29)

A small fix to the build provenance added in 1.0.28.

- "(uncommitted changes)" counts only tracked files

---

## 1.0.28 — A project names its site

_2026-11-22_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.28)

A project can now say which site its frontend publishes to, and a project can hold one app per site. Every build also records where it came from, so tools can tell your code from an upload in the dashboard.

- A project names its site in package.json
- One app per site with frontend/<site>/
- Every build says where it came from

---

## 1.0.27 — Keep the source with a static publish

_2026-11-21_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.27)

A frontend publish can now keep the app's source next to its built files, so anyone who opens the workspace later gets code they can edit. Microservices pulled from a helm chart also come down clean, and a project can leave them out.

- A static publish can send the app's source with its build
- A helm microservice pulls clean, and a project can leave microservices out

---

## 1.0.26 — One file for writing workflow tests

_2026-11-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.26)

An agent writing a workflow test now finds everything it needs in one doc file. `llms/tests.md` carries the `workflowTest()` shape, how to register it, the `s.expect.*` argument shape, and the calls that only run inside a workflow test. Agents used to grep three other files for these.

- One file covers writing a workflowTest()
- Registration and the s.expect.* argument shape are documented

---

## 1.0.25 — The Xano Engine runs on Intel Macs

_2026-11-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.25)

`deploy --local` now runs the Xano Engine on Intel Macs, so Xano Studio's local Preview works there too. Engine v0.2.17 is the first release with an Intel macOS build. This release also adds `export --archive-out`, which writes the exact archive `deploy` uploads. Update to deploy to an engine on an Intel Mac.

- `deploy --local` runs the Xano Engine on Intel Macs
- `export --archive-out` writes the archive `deploy` uploads, byte for byte

---

## 1.0.24 — The Xano Engine runs on Windows

_2026-11-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.24)

`deploy --local` now runs the Xano Engine on Windows x64. Before this release the SDK refused Windows outright, saying no engine build existed, although the engine has shipped a signed Windows build since v0.1.27. Update to deploy to an engine on a Windows computer.

- `deploy --local` runs the Xano Engine on Windows x64
- The engine keeps its files in the SDK's own folder on Windows

---

## 1.0.23 — xano-free runs as Xano AI

_2026-11-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.23)

`xano-free` is deprecated. Xano now runs every `xano-free` agent as Xano AI, on the cloud and on the Xano Engine on your machine, so new agents should use `xano-ai`. Existing `xano-free` code keeps compiling and deploys unchanged.

- `xano-free` is deprecated in favor of `xano-ai`
- A `xano-free` agent no longer fails on the Xano Engine
- Examples and the scaffolded brief use `xano-ai`

---

## 1.0.22 — Unit tests on tools, prompts and resources

_2026-11-17_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.22)

Tools, prompts and resources can now carry saved unit tests, and `npx @xano/sdk test run-all` runs them with the rest. Every request the SDK makes now carries its `xanosdk` User-Agent, not only the CLI's, and a local Xano Engine now gets your telemetry settings.

- Tools, prompts and resources carry unit tests
- Every SDK request sends the `xanosdk` User-Agent
- The local Xano Engine honors your telemetry choice

---

## 1.0.21 — A User-Agent and npm provenance

_2026-11-12_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.21)

The CLI now identifies itself to Xano with a `xanosdk` User-Agent. The package is now published to npm from the public `xano-sdk/sdk` repository with a provenance attestation, so you can check that the tarball was built from the tagged source.

- Every CLI request sends a `xanosdk` User-Agent
- Releases ship with npm provenance

---

## 1.0.20 — Xano AI in the SDK

_2026-11-11_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.20)

This release brings Xano AI to the SDK. You can author the eight AI statements, run agents on Xano AI, and set where those models run, at the statement, agent or workspace level. Xano AI also works on a local Xano Engine with no key to copy. A new `ai models` command shows the current models, so an agent can pick one without waiting for an SDK release. It also fixes preflight against Xano Cloud's new table audit blocks.

- The eight Xano AI statements are authorable under `s.ai`
- Model fields accept any model and autocomplete the known ones
- `xanosdk ai models` prints the live Xano AI catalog
- Agents can run on Xano AI with a chosen model and location
- Set the workspace's Xano AI location in code
- Xano AI works on the local Xano Engine with no key to copy
- Preflight ignores Xano Cloud's default table audit blocks
- A downloaded Xano Engine names its license once

---

## 1.0.19 — Agentic signup paused

_2026-11-02_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.19)

This release pauses the agentic signup flow. When nothing is signed in, the CLI, `status` and the agent docs go back to pointing at `xanosdk login`, a stored meta API token, or the CI environment variables. The removal is temporary.

- Agentic signup is paused
- ⚠️ `status` drops `agentSignup` and `suggest`

---

## 1.0.18 — Preflight reads the default mesh0 block

_2026-10-30_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.18)

Preflight no longer fails every object against an engine that writes the new per-object `mesh0` telemetry block, and the engine object-kind catalog drops two kinds the engine removed. Take this release before the engine's per-object `mesh0` change reaches your instance: every earlier `@xano/sdk` reports a round-trip difference on every object there.

- Preflight reads a default `mesh0` block as absent
- `run.job` and `run.service` leave the engine kind catalog

---

## 1.0.17 — Fewer false limits

_2026-10-23_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.17)

A small release that fixes what an agent got wrong while building a full test project. Two doc statements described limits that aren't there, or left out behavior that is, and a common filter misspelling now gets a hint at typecheck instead of only at build.

- Seeding a password column works with `deploy --static`
- `errorTrigger` fires on 4xx refusals too
- `fl.subtract` now says "did you mean `fl.sub`" at typecheck

---

## 1.0.16 — Fewer silent failures

_2026-10-23_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.16)

This release is about failures that used to pass quietly. The compiler now refuses shapes the engine runs wrong, `export()` warns on about 30 more patterns that deploy fine and then misbehave, and the types now match what the engine actually binds. The grounding docs were fact-checked and shortened. Some calls that compiled before now fail to type-check or throw at build; each one was a runtime 500 or a wrong answer.

- ⚠️ A `where` must be a comparison, and `auth()` needs a path
- ⚠️ Types now match what the engine binds
- `export()` warns on about 30 more silent-failure shapes
- `s.realtime.kick` evicts a revoked member
- `s.throw` takes a `status`
- `xanosdk local update` downloads a current pin the machine lacks
- `s.api.request` accepts `method: "QUERY"`
- `routes.gen.ts` exports a dependency-free `routeQuery()`
- `s.util.send_email`'s built-in provider sends only to the workspace owner
- Grounding docs fact-checked and condensed

---

## 1.0.15 — Statements that can run

_2026-10-18_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.15)

This release makes the statement factories refuse calls the engine can't run. About 40 factories now require arguments that used to be optional, because without them the statement fails with a 500 at runtime or quietly returns a wrong answer. No real workspace we swept leaves any of these out, but a call that omits one will now fail to type-check.

- ⚠️ Statements now require the arguments the engine can't run without
- ⚠️ Every `s.expect.*` assertion requires its operands
- `output` is only offered where the statement binds `as`
- `s.await` accepts `terminate`
- Sandbox examples use real operands

---

## 1.0.14 — Agents can sign you up

_2026-10-15_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.14)

When nothing is signed in, an agent working with the SDK now asks its human whether they already have a Xano account. If not, it can get them a free one, and the human confirms by email. Every printed and documented command is also now spelled `npx @xano/sdk`, which works in npm, yarn, pnpm and bun projects and outside any project.

- A signed-out agent asks whether you have a Xano account
- `status` reports when to offer signup
- An expired temporary token says when and where to sign in
- Every printed command is `npx @xano/sdk`

---

## 1.0.13 — Docs that match the CLI

_2026-10-14_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.13)

A documentation release: every guide, the README and the agent grounding were checked against the current CLI and corrected where they had drifted. `knowledge()` is now described as what it is, markdown shared by every AI that builds your backend, and the `AGENTS.md` that `init` writes tells your coding agent to read it. No API changes.

- `knowledge()` is shared context for every AI building your backend
- `init`'s `AGENTS.md` points your coding agent at the knowledge files
- The CLI guide lists every command and the real bundle keys
- Deploy and environment guides match the CLI
- Scaffold and marketplace guides match `init` and `install`
- `--backup-branch` is a `deploy --to workspace` flag

---

## 1.0.12 — Every address in routes

_2026-10-14_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.12)

`xanosdk routes` now lists every address a frontend uses, not only HTTP routes: realtime servers, channels and MCP servers too. The `--json` listing changes shape to match. The public repository is also ready for launch: a contributing policy, bug-only issue forms, and a clone that builds as-is.

- `xanosdk routes` lists realtime servers, channels and MCP servers
- ⚠️ `xanosdk routes --json` returns all four address kinds
- `mcpUrl` is documented
- The public repository takes bug reports, and builds from a fresh clone

---

## 1.0.11 — MCP addresses and agent fallbacks

_2026-10-14_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.11)

This release mostly fixes what an agent is told. A field report on building against the Xano Engine turned up behavior the docs didn't mention, and one case where they were wrong. The route manifest now carries MCP server addresses, and a fresh project stops repeating a notice on every `dev` and `build`.

- `routes.gen.ts` carries MCP server addresses
- `caught()` docs now match what the engine binds, so agent fallbacks can branch
- MCP endpoints refuse browser origins, now documented
- `xano-free` agents need Xano's cloud, now documented
- The filter list shows each filter's operand type
- A fresh project no longer repeats "No API queries registered"

---

## 1.0.10 — The v3 messaging

_2026-10-13_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.10)

The README, the project `init` writes, and the npm listing now tell the same story as xano.com: Xano is one platform to build, run and govern AI-built software. Your coding agent writes the backend in TypeScript, you run it on the Xano Engine, then deploy it to Xano. Nothing changes at runtime.

- The README leads with Write with AI · Run locally · Deploy to Xano
- The SDK docs site is linked from the README
- The deploy link opens the Xano editor
- The npm description matches the deploy default

---

## 1.0.9 — Agents pick the right kind

_2026-10-13_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.9)

The docs your coding agent reads now say which kind to author for a task, not just what each kind is. An MCP server gets prompts and resources where they fit, instead of only tools. The guides also describe deploys to the Xano Engine correctly. Nothing changes at runtime.

- Agents are told which kind fits each task
- MCP servers get prompts and resources, not just tools
- The deploy guides match the Xano Engine default

---

## 1.0.8 — Deploys stop overwriting Xano edits

_2026-10-13_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.8)

A deploy to your workspace no longer overwrites edits a teammate made in Xano. This release also fixes a false `preflight` failure on zero-argument filters and warns when an agent run leaves its tools off.

- `deploy --to workspace` refuses to overwrite edits made in Xano
- `preflight` no longer fails on zero-argument filters
- A warning when an agent run leaves its tools off

---

## 1.0.7 — Your coding agent gets a backend

_2026-10-07_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.7)

This release is about coding agents working on a Xano backend. An agent in a Xano project now reaches the Xano Engine on your machine over MCP: it can read tables and rows, seed data, and run functions and tests with nothing to configure by hand. `xanosdk init` adds a backend to an app you already have instead of refusing it, and the new `xano-backend` agent skill points agents there. The `AGENTS.md` that `init` writes now briefs an agent on a project with a backend. It also fixes `.ts` entries failing on Node 20 and 22 with tsx 4.23.

- Coding agents reach the Xano Engine over MCP
- `init` adds a backend to an app you already have
- The `xano-backend` agent skill
- `AGENTS.md` is a backend brief, not a command list
- The brief's authoring example is compile-checked
- `.ts` entries load again with tsx 4.23 on Node 20 and 22

---

## 1.0.6 — Request types reach the frontend

_2026-10-05_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.6)

This release types every request a frontend sends from `routes.gen.ts` alone, opens that file to marketplace modules so runtime validators can sit beside the types, and teaches `workspace diff` to say which side changed since the project and a workspace branch last matched. ⚠️ One behavior break: `s.db.transaction` no longer accepts `as`, which always bound `null`.

- `routes.gen.ts` types every request the frontend sends
- Toolchain modules add their own section to `routes.gen.ts`
- `workspace diff` says which side changed since the last sync
- ⚠️ `s.db.transaction` no longer takes `as`
- A required input that carries a default is flagged
- The scaffolded README keeps its platform section

---

## 1.0.5 — The Xano Engine is the default

_2026-10-05_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.5)

This release makes the **Xano Engine**, the engine that runs on your machine, the default place your code goes. A bare `xanosdk deploy` now runs your backend locally with no Xano account, and `--ephemeral` sends it to Xano's cloud as the bare command used to. The engine is now called `local` everywhere in the CLI, and `publish` can put a frontend on it. ⚠️ Scripts that run a bare `deploy` expecting an ephemeral, or that use the `local-engine` spellings, need the changes below.

- ⚠️ `xanosdk deploy` goes to the Xano Engine by default
- ⚠️ The engine is `local` in the CLI
- `xanosdk publish` reaches the Xano Engine
- ⚠️ Scaffolded projects deploy locally first
- The README and scaffolded README introduce Xano
- The SDK lives at github.com/xano-sdk/sdk

---

## 1.0.4 — Marketplace moves to its new catalogue

_2026-10-03_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.4)

This patch release moves `xanosdk marketplace` to the catalogue's new home. The CLI now reads modules from a new default host, `XANOSDK_MARKETPLACE_URL` works with a tenant or ephemeral base, and a module withdrawn from the marketplace is refused by `install` again. No call-site changes are needed.

- The marketplace reads from its new catalogue host
- `XANOSDK_MARKETPLACE_URL` keeps the path on its base
- A module withdrawn from the marketplace is refused by `install`

---

## 1.0.3 — Agents and MCP servers pass preflight

_2026-10-03_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.3)

This patch release fixes `xanosdk preflight` on workspaces that have agents or MCP servers, and makes pulling an existing workspace into code more reliable. Agents and MCP servers without sign-in no longer fail the round trip. Workspaces pulled with `export`/codegen now re-export as they were stored and the generated tree typechecks, including shapes older workspaces carry.

- `preflight` no longer fails every agent and MCP server without `oauth`
- UUID primary keys keep their stored default
- Pulled workspaces decode more statements to typed code
- Guards the engine accepts are now warnings a def can allow
- Workspace defects are reported and the tree still compiles

---

## 1.0.2 — Fixtures can pin accepted hazards

_2026-10-03_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.2)

This patch release lets a def deliberately author three shapes the engine accepts but 1.0 refused outright: an active cache with `ttl: 0`, a call passing an input its target does not declare, and a lambda body that does not parse. Each is still flagged by default, and `export --strict` still fails on it, but a fixture that pins the engine's behavior for that input can now say so.

- `cache.ttl` of 0 is a warning a def can accept
- Passing an input the target does not declare is a warning a def can accept
- `lam.raw(code, { unchecked: true })` sends a body that does not parse

---

## 1.0.1 — Safer local-engine records

_2026-10-03_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.1)

This patch release makes the local engine's record file safe under concurrent use and removes the SDK's handling of its retired package names. If you run several local-engine deploys or stops at once, they no longer undo each other's bookkeeping.

- Concurrent local-engine deploys and stops no longer lose each other's records
- `local-engine stop --all` keeps the record of an engine a concurrent deploy just started
- The SDK no longer handles its retired package names

---

## 1.0.0 — Xano SDK, the new name

_2026-10-02_ · [release notes](https://github.com/xano-sdk/sdk/releases/tag/v1.0.0)

The SDK is now **Xano SDK**, published as `@xano/sdk` and restarting at 1.0.0. The CLI is `xanosdk`, and add-on modules ship as `@xano-sdk/*`. The earlier `@xanots/sdk` 0.0.x and `@xanots/core` 2.0.x lines are retired.

- The package is now @xano/sdk
- Modules publish as @xano-sdk/*
- ⚠️ The CLI is xanosdk
- ⚠️ XANOSDK_* env vars and the xanosdk project block
- Docs and messages say Xano SDK
