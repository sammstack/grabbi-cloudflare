# Grabbi: Mandi Price to Dish Engine

Finds the cheapest vegetables in Coimbatore and uses an LLM to suggest cheap South Indian dishes.

**Live demo:** https://grabbi.heyitssam-me.workers.dev

<img width="1366" height="768" alt="Screenshot From 2026-12-19 19-52-58" src="https://github.com/user-attachments/assets/91f12c70-71f7-41b2-b603-5092df5e47ce" />


## How it works
Browser -> Cloudflare Worker -> Workers AI

1. The Worker serves the page and a /api/prices endpoint.
2. /api/dishes picks the 5 cheapest items and sends them to Workers AI (Llama 3.3 70B).
3. The model returns 3 dishes as JSON, shown as cards.
4. If a model fails, the Worker falls back to the next one.

## Cloudflare stack
- Workers: app logic, API routes and the front end, in one deployment
- Workers AI: LLM inference, with no external API keys
- Everything runs on Cloudflare's global network

## Note
Prices are sample data for the demo. A real version would pull daily mandi prices.

Built for MLH Gemini Grind Chennai 2.0 (Best Use of Cloudflare).
