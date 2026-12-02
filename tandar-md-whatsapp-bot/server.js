require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({limit:"20kb"}));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v23.0";

function apiConfigured() {
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.PHONE_NUMBER_ID);
}

app.get("/api/status", (_req, res) => {
  res.json({configured: apiConfigured()});
});

// Send a WhatsApp Cloud API text message. Keep the access token server-side.
app.post("/api/send", async (req, res) => {
  if (!apiConfigured()) {
    return res.status(503).json({error:"WhatsApp API is not configured. Add WHATSAPP_TOKEN and PHONE_NUMBER_ID to .env."});
  }
  const to = String(req.body.to || "").replace(/\D/g, "");
  const message = String(req.body.message || "").trim();
  if (!/^[1-9]\d{7,14}$/.test(to)) return res.status(400).json({error:"Enter a valid phone number with country code, digits only."});
  if (!message || message.length > 1000) return res.status(400).json({error:"Message must contain 1–1000 characters."});

  try {
    const url = `https://graph.facebook.com/${GRAPH_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`;
    const upstream = await fetch(url, {
      method:"POST",
      headers:{
        "Authorization":`Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        messaging_product:"whatsapp",
        recipient_type:"individual",
        to,
        type:"text",
        text:{preview_url:false, body:message}
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("WhatsApp API error:", JSON.stringify(data));
      return res.status(upstream.status).json({error:data.error?.message || "WhatsApp API request failed."});
    }
    res.json({ok:true, messageId:data.messages?.[0]?.id || null});
  } catch (err) {
    console.error(err);
    res.status(500).json({error:"Server error while contacting WhatsApp."});
  }
});

// Meta webhook verification endpoint.
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

// Incoming webhook events. Add your own approved bot reply logic here.
app.post("/webhook", (req, res) => {
  console.log("WhatsApp webhook event received.");
  // TODO: Validate X-Hub-Signature-256 using your Meta app secret before
  // processing events in production. Do not blindly trust incoming webhooks.
  res.sendStatus(200);
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`TANDAR MD running on http://localhost:${PORT}`));
