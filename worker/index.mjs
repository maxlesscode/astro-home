const path = "/api/contact";
const overLimit = "La demande est trop longue.";
const unavailable =
  "La messagerie n’est pas disponible pour le moment. Votre demande n’a pas été envoyée.";
function result(request, status, message) {
  const headers = { "Cache-Control": "no-store" };
  const ok = status < 300;
  if (request.headers.get("Accept")?.includes("application/json")) {
    return Response.json({ ok, message }, { status, headers });
  }
  // All text passed to this renderer is defined by this module, never from input.
  return new Response(
    `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Demande de contact</title><body style="font:1rem system-ui;max-width:38rem;margin:10vh auto;padding:1rem;background:#fffaf5;color:#362c34"><main><h1>${ok ? "Merci pour votre message" : "Votre message n’a pas été envoyé"}</h1><p>${message}</p><p><a href="/#contact">Revenir au contact</a></p></main></body></html>`,
    {
      status,
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    },
  );
}
async function limitedBody(request) {
  const limit = 32768;
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let length = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== path) return env.ASSETS.fetch(request);
    if (request.method !== "POST")
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    if (request.headers.get("Origin") !== url.origin)
      return result(request, 403, "Utilisez le formulaire depuis le site.");
    if (
      !request.headers
        .get("Content-Type")
        ?.toLowerCase()
        .startsWith("application/x-www-form-urlencoded")
    ) {
      return result(request, 415, "Le format du formulaire n’est pas reconnu.");
    }
    const raw = await limitedBody(request);
    if (raw === null) return result(request, 413, overLimit);
    const form = new URLSearchParams(raw);
    const name = form.get("name")?.trim() ?? "";
    const email = form.get("email")?.trim() ?? "";
    const message = form.get("message")?.trim() ?? "";
    if (
      form.get("website") ||
      name.length < 2 ||
      name.length > 100 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) ||
      message.length < 10 ||
      message.length > 2500
    ) {
      return result(
        request,
        400,
        "Vérifiez votre nom, votre adresse e-mail et votre message.",
      );
    }
    const preferred = form.get("preferred_date")?.trim() ?? "";
    if (preferred) {
      const parsed = /^\d{4}-\d{2}-\d{2}$/.test(preferred)
        ? new Date(preferred + "T00:00:00Z")
        : null;
      if (
        !parsed ||
        Number.isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== preferred
      ) {
        return result(request, 400, "Vérifiez la date de préférence.");
      }
    }
    const messageToStore = preferred
      ? message + "\n\nDate de préférence : " + preferred
      : message;
    if (!env.CONTACT_DB) return result(request, 503, unavailable);
    try {
      const insert = await env.CONTACT_DB.prepare(
        "INSERT INTO contact_requests (id, name, email, message, created_at) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(
          crypto.randomUUID(),
          name,
          email,
          messageToStore,
          new Date().toISOString(),
        )
        .run();
      if (!insert.success) return result(request, 503, unavailable);
    } catch {
      return result(request, 503, unavailable);
    }
    return result(
      request,
      201,
      "Votre demande a bien été reçue. Merci de m’avoir écrit.",
    );
  },
};
