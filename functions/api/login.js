export async function onRequestPost(context) {
  const { request, env } = context;
  const form = await request.formData();
  const password = form.get("password");

  if (password && password === env.ADMIN_PASSWORD) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: false }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
