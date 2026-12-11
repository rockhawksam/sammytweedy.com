const DEFAULT_BREVO_LIST_ID = 2;

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "content-type": "application/json" },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ error: "Valid email required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "BREVO_API_KEY is not configured" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  const parsedListId = process.env.BREVO_LIST_ID
    ? Number.parseInt(process.env.BREVO_LIST_ID, 10)
    : DEFAULT_BREVO_LIST_ID;
  const listId =
    Number.isInteger(parsedListId) && parsedListId > 0
      ? parsedListId
      : DEFAULT_BREVO_LIST_ID;

  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        email,
        updateEnabled: true,
        listIds: [listId],
      }),
    });

    if (response.status === 201 || response.status === 204) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }

    const brevoBody = await response.json().catch(() => ({}));
    if (response.status === 400 && brevoBody?.code === "duplicate_parameter") {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Subscription failed" }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Subscription failed" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
