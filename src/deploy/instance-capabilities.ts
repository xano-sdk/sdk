/**
 * What the target instance can do, read once from `GET /api:meta/auth/me`.
 *
 * Today that is one fact: whether the instance supports microservices
 * (`extras.instance.k8s.extras.microservice_v2`). A deploy that carries
 * microservices consults it before importing, so microservices the instance
 * cannot run are refused up front instead of landing and never starting.
 *
 * ### Why a read is tri-state
 *
 * `microservices` is `true`, `false` or `null`. `null` means UNKNOWN: the
 * instance did not say (an older instance without the field), or the read
 * itself failed (a refusal, a timeout, a dropped connection, a body that is not
 * JSON). Only an explicit `false` is a statement that microservices are
 * unsupported, so only `false` may refuse a deploy. Treating unknown as "no"
 * would block deploys to every instance this SDK cannot see into, and a
 * capability probe is never a reason for a deploy to fail on its own.
 *
 * The reader therefore never throws and never reports why it came up empty. It
 * also never returns or logs the response body, which carries account details.
 */
import type { BearerTarget } from "../auth/token.js";
import { asRecord } from "../util/project.js";
import { withUserAgentHeaders } from "../util/user-agent.js";

/** Bound the read so a stalled endpoint can't hold up a deploy. */
const TIMEOUT_MS = 15_000;

/** What an instance can do. Each field is `null` when the instance did not say. */
export interface InstanceCapabilities {
  /** Whether the instance supports microservices. `null` means unknown. */
  microservices: boolean | null;
}

/**
 * Project a parsed `auth/me` body to {@link InstanceCapabilities}. Only a real
 * boolean counts: a missing branch, `null`, or a stringly `"true"` is unknown.
 */
export function projectInstanceCapabilities(body: unknown): InstanceCapabilities {
  const instance = asRecord(asRecord(asRecord(body)?.extras)?.instance);
  const flag = asRecord(asRecord(instance?.k8s)?.extras)?.microservice_v2;
  return { microservices: typeof flag === "boolean" ? flag : null };
}

/**
 * Read the instance's capabilities. Answers `{ microservices: null }` on any
 * non-2xx, timeout, transport failure or unparseable body; never throws.
 */
export async function readInstanceCapabilities(
  auth: BearerTarget,
  opts: { fetchFn?: typeof fetch } = {},
): Promise<InstanceCapabilities> {
  const fetchFn = opts.fetchFn ?? fetch;
  try {
    const url = new URL("/api:meta/auth/me", auth.instance);
    const res = await fetchFn(url.href, {
      headers: withUserAgentHeaders({ Authorization: `Bearer ${auth.access_token}` }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { microservices: null };
    return projectInstanceCapabilities(JSON.parse(await res.text()));
  } catch {
    return { microservices: null };
  }
}
