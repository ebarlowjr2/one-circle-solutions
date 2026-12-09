import { NextResponse } from "next/server";
import { detectSpam, stripGuardFields } from "@/lib/spam";

// "One Circle for Startups" application intake. Tagged formType
// "startup-program" so these leads can be routed and qualified on their own.
// Override the endpoint with STARTUP_WEBHOOK_URL if it ever moves.
const WEBHOOK =
  process.env.STARTUP_WEBHOOK_URL ??
  "https://n8n.onecs.net/webhook/startup-application";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, email } = body;
  if (!name || !email) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  // Silently drop spam — respond ok so bots don't learn they were blocked.
  const spam = detectSpam(body);
  if (spam) {
    console.warn(`[startup-application] dropped spam submission: ${spam}`);
    return NextResponse.json({ ok: true });
  }

  const payload = {
    ...stripGuardFields(body),
    formType: "startup-program",
    offer: "One Circle for Startups — Founders Plan",
    submittedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`intake responded ${res.status}`);
  } catch (err) {
    console.error("[startup-application] intake forward failed:", err);
    return NextResponse.json(
      {
        error:
          "We couldn't submit your application. Please try again or email info@onecs.net.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
