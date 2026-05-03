/**
 * Cloudflare Pages Function: /functions/api/analyze.js
 *
 * This runs server-side on Cloudflare's edge network.
 * Your ANTHROPIC_API_KEY is stored as a Cloudflare secret —
 * it never appears in the browser or in your GitHub repo.
 *
 * Setup:
 *   In Cloudflare Pages dashboard → Settings → Environment Variables
 *   Add: ANTHROPIC_API_KEY = your key (mark as "Secret")
 */

export async function onRequestPost(context) {
  const { request, env } = context;

  // CORS headers — update origin to your actual domain in production
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  // Handle preflight
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await request.json();
    const { prompt, module: mod, compound } = body;

    if (!prompt) {
      return new Response(JSON.stringify({ error: "Missing prompt" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
}
