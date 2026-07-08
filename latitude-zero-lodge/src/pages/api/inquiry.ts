import type { APIRoute } from "astro";
import { submissions } from "@wix/forms";
import { FORM } from "../../lib/site";

const ALLOWED = new Set(FORM.targets);

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) {
      if (ALLOWED.has(k) && v != null && String(v).trim() !== "") clean[k] = String(v);
    }
    if (!clean.name || !clean.email) {
      return new Response(JSON.stringify({ error: "Name and email are required." }), { status: 400 });
    }
    const result = await submissions.createSubmission({
      formId: FORM.formId,
      submissions: clean,
    });
    return new Response(JSON.stringify({ ok: true, id: result?._id ?? null }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[inquiry] submit failed:", (e as Error)?.message);
    return new Response(JSON.stringify({ error: "submit_failed" }), { status: 500 });
  }
};
