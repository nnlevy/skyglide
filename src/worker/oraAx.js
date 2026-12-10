// Ora Ranker 3.0 agent-discovery surface for skyglide.com.
// Only machine-readable discovery documents and a Markdown view of "/" — no invented endpoints.
const ORIGIN = "https://skyglide.com";
const TITLE = "SkyGlide — Browser 3D Bird Flight Game";
const SUMMARY = "Fly a glider bird through a 3D sky in your browser, collect golden orbs and chase a high score. No install.";
const OVERVIEW =
  "SkyGlide is a small WebGL game: steer a bird with the arrow keys, press space to flap for speed, and collect glowing orbs " +
  "to raise your score. It runs entirely in the browser on a desktop keyboard. Canonical origin: " + ORIGIN + ".";

const TOOLS = [
  {
    name: "get_service_status",
    method: "GET",
    endpoint: "/healthz",
    consequentialHint: false,
    untrustedContentHint: false,
    description: "Verify live health status for skyglide.com.",
  },
];

const json = (body, cache = "public, max-age=300") => Response.json(body, { headers: { "cache-control": cache } });

export function handleOraAx(request) {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") return null;
  const p = new URL(request.url).pathname;

  if (p === "/healthz") return json({ ok: true, domain: "skyglide.com" }, "no-store");

  if (p === "/llms.txt") {
    const body =
      [
        `# ${TITLE}`,
        `> ${SUMMARY}`,
        "",
        OVERVIEW,
        "",
        "## Agent Discovery",
        `- OpenAPI: ${ORIGIN}/openapi.json`,
        `- AI Catalog: ${ORIGIN}/.well-known/ai-catalog.json`,
      ].join("\n") + "\n";
    return new Response(body, {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" },
    });
  }

  if (p === "/.well-known/ai-catalog.json") {
    return json({
      schema_version: "1.0",
      domain: ORIGIN,
      name: TITLE,
      description: SUMMARY,
      llms_txt: `${ORIGIN}/llms.txt`,
      openapi_url: `${ORIGIN}/openapi.json`,
      tools: TOOLS,
    });
  }

  if (p === "/.well-known/ard.json") {
    return json({
      version: "1.0",
      name: TITLE,
      description: SUMMARY,
      apis: [{ type: "openapi", url: `${ORIGIN}/openapi.json` }],
      skills: TOOLS,
    });
  }

  if (p === "/.well-known/poppy.json") {
    return json({
      protocol: "poppy/1.0",
      service: TITLE,
      origin: ORIGIN,
      openapi: `${ORIGIN}/openapi.json`,
      delegated_scopes: TOOLS.map((t) => t.name),
    });
  }

  if (p === "/openapi.json") {
    const paths = {};
    for (const t of TOOLS) {
      paths[t.endpoint] = {
        [t.method.toLowerCase()]: {
          operationId: t.name,
          summary: t.description,
          "x-consequentialHint": t.consequentialHint,
          "x-untrustedContentHint": t.untrustedContentHint,
          responses: { 200: { description: "OK", content: { "application/json": { schema: { type: "object" } } } } },
        },
      };
    }
    return json({
      openapi: "3.1.0",
      info: { title: TITLE, version: "1.0.0", description: SUMMARY },
      servers: [{ url: ORIGIN }],
      paths,
    });
  }

  if (p === "/") {
    const accept = request.headers.get("accept") || "";
    if (accept.includes("text/markdown") && !accept.includes("text/html")) {
      return new Response(`# ${TITLE}\n> ${SUMMARY}\n\n${OVERVIEW}\n`, {
        status: 200,
        headers: { "content-type": "text/markdown; charset=utf-8", vary: "Accept" },
      });
    }
  }
  return null;
}
