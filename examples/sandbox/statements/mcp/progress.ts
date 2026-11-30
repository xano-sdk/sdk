/**
 * `s.mcp.progress({ progress, total?, message? })` — report progress to an MCP
 * client that asked for it. Anywhere else (an endpoint, a task, a client that
 * sent no progress token) it does nothing, so a function shared between an MCP
 * tool and an endpoint can call it unconditionally. Progress never goes
 * backwards: a lower `progress` than the last one is sent as the last one.
 *
 * Inside a real tool, with elicitation, see `archivePostTool` in `kinds/mcp.ts`.
 */
import { c, defineFunction, s } from "@xano/sdk";

export const mcpProgress = defineFunction({
  name: "ex_mcp_progress",
  stack: [
    s.mcp.progress({ progress: c.int(1), total: c.int(3), message: c.text("Fetching records") }),
    s.mcp.progress({ progress: c.int(2), total: c.int(3), message: c.text("Transforming") }),
    s.mcp.progress({ progress: c.int(3), total: c.int(3), message: c.text("Done") }),
  ],
});
