import { Hono } from "hono";
import { requireOwner } from "./owner-access.mjs";

type Bindings = {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  OWNER_SUBJECT?: string;
  ASSETS?: { fetch(request: Request): Promise<Response> };
};

const app = new Hono<{ Bindings: Bindings }>();

// Fail closed before serving HTML, JavaScript, images, APIs, or private files.
app.use("*", async (context, next) => {
  const denied = await requireOwner(context.req.raw, context.env);
  if (denied) return denied;
  await next();
});

app.get("/api/health", (context) => context.json({
  service: "miss-chaos",
  status: "private",
  authentication: "owner-verified",
}));

app.all("*", (context) => {
  if (!context.env.ASSETS) {
    return context.json({ error: "Private application assets are not configured" }, 503);
  }
  return context.env.ASSETS.fetch(context.req.raw);
});

export default app;
