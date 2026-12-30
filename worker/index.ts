import { getHealth, getNextLevel } from "./levels.js";

interface Env {
  ASSETS: Fetcher;
  OPENROUTER_API_KEY?: string;
  OPENROUTER_URL?: string;
  OPENROUTER_MODEL?: string;
  OPENROUTER_PROVIDER_SORT?: string;
  OPENROUTER_SITE_URL?: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return Response.json(getHealth(env));
    }

    if (url.pathname === "/api/levels" && request.method === "POST") {
      let body: { previousLevel?: unknown; solution?: unknown } = {};
      try {
        body = (await request.json()) as {
          previousLevel?: unknown;
          solution?: unknown;
        };
      } catch {
        // empty or invalid JSON falls back to initial level
      }

      const result = await getNextLevel(
        body.previousLevel,
        body.solution,
        env,
        ctx,
      );
      return Response.json(result);
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
};
