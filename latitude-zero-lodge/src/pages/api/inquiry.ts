import type { APIRoute } from "astro";
import { submissions } from "@wix/forms";
import { CONTACT_FORM_ID } from "../../lib/site";

const TARGETS = ["name", "email", "arrival_date", "departure_date", "number_of_guests", "message"];

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const data: Record<string, string> = {};
    for (const t of TARGETS) {
      const v = body?.[t];
      if (v != null && String(v).trim() !== "") data[t] = String(v);
    }
    if (!data.name || !data.email) {
      return new Response(JSON.stringify({ ok: false, error: "Name and email are required." }), { status: 400 });
    }
    const res = await submissions.createSubmission({
      formId: CONTACT_FORM_ID,
      submissions: data,
    } as any);
    return new Response(JSON.stringify({ ok: true, id: (res as any)?._id ?? null }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (e: any) {
    console.error("inquiry submit failed", e);
    return new Response(JSON.stringify({ ok: false, error: "Something went wrong sending your inquiry." }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
