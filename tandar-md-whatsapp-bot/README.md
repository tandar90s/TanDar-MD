# TANDAR MD — WhatsApp Bot Dashboard

A responsive black/red dashboard starter for the **official WhatsApp Business Platform (Cloud API)**.

## Important difference from the reference screenshot

This project does **not** create WhatsApp companion-device pairing codes. The official Cloud API connects a WhatsApp Business phone number through Meta's developer setup. It is the supported route for a production business bot.

## Run locally

1. Install Node.js 18 or newer.
2. Extract this ZIP and open a terminal in the project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Add your Meta WhatsApp Cloud API `WHATSAPP_TOKEN` and `PHONE_NUMBER_ID`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

Without API credentials, the dashboard still opens, but sending a message is disabled with a setup message.

## Meta setup

1. Create a Meta developer app and add the WhatsApp product.
2. Complete the WhatsApp Business Platform setup and obtain a phone number ID and access token.
3. Configure a webhook URL pointing to `https://YOUR-DOMAIN/webhook`.
4. Use the same `WEBHOOK_VERIFY_TOKEN` value in your server environment and Meta webhook configuration.
5. Subscribe to the WhatsApp messages webhook field.
6. Use an opted-in recipient and follow Meta's messaging rules. Outside the customer service window, approved message templates may be required.

Official docs: https://developers.facebook.com/docs/whatsapp/cloud-api/

## Deploy

Deploy this Node.js app to a host that supports persistent environment variables and HTTPS. Set all `.env` values in the host's environment settings. Do not upload `.env` or expose access tokens in frontend JavaScript.

## Before production

- Implement webhook signature verification with your Meta app secret.
- Add authentication and rate limiting to the dashboard and `/api/send`.
- Add proper inbound message parsing and bot reply logic to `/webhook`.
- Store secrets only in environment variables or a secret manager.
- Use only for people who have agreed to receive messages; follow WhatsApp policies.
