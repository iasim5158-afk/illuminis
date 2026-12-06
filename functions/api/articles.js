function isAuthorized(request, env) {
  const auth = request.headers.get("Authorization") || "";
  return auth === `Bearer ${env.ADMIN_PASSWORD}`;
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function onRequestGet(context) {
  const { env } = context;
  const { results } = await env.DB.prepare(
    "SELECT id, slug, title, category, summary, created_at FROM articles ORDER BY id DESC"
  ).all();
  return Response.json(results);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!isAuthorized(request, env)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await request.json();
  const title = (data.title || "").trim();
  const body = (data.body || "").trim();
  if (!title || !body) {
    return Response.json({ error: "Title and body are required" }, { status: 400 });
  }

  const slug = slugify(data.slug || title) || `article-${Date.now()}`;
  const category = data.category || "";
  const summary = data.summary || body.slice(0, 160);

  await env.DB.prepare(
    "INSERT INTO articles (slug, title, category, summary, body) VALUES (?, ?, ?, ?, ?)"
  ).bind(slug, title, category, summary, body).run();

  return Response.json({ ok: true, slug }, { status: 201 });
    }
