# Enable Live Vision AI on the public site

GitHub Pages only hosts static files. The included Cloudflare Worker forwards inspection requests to OpenRouter and keeps `OPENROUTER_API_KEY` on the server. Never put the provider key in `VITE_VISION_API_KEY` for a public build.

## One-time setup

1. Install Node.js if needed, then open Command Prompt in the project folder and run:

   ```bat
   cd /d "C:\Users\Acer\Documents\Codex\2026-12-04\you-are-a-principal-full-stack\worker"
   npx wrangler@latest login
   npx wrangler@latest deploy --config wrangler.toml
   ```

   Sign in to Cloudflare in the browser. The deploy command prints a URL ending in `.workers.dev`.

2. Add the API key to the Worker’s private secret store. Run:

   ```bat
   npx wrangler@latest secret put OPENROUTER_API_KEY --config wrangler.toml
   ```

   Paste the OpenRouter key only into Wrangler’s prompt. Do not paste it into chat or commit it to the repository.

3. In GitHub, open **Settings → Secrets and variables → Actions → Variables**, choose **New repository variable**, and set:

   - Name: `VISION_PROXY_URL`
   - Value: the Worker URL followed by `/v1/chat/completions`, for example `https://qyzylorda-vision-proxy.<your-subdomain>.workers.dev/v1/chat/completions`

4. In the repository’s **Actions** tab, rerun **Deploy to GitHub Pages**. The build reads `VISION_PROXY_URL` and enables proxy mode. The browser receives no provider key.

The Worker accepts requests from the deployed site and localhost, permits one image inspection prompt per request, limits request bodies to 12 MB, and applies an approximate limit of 10 requests per IP per minute. The rate limit is a guardrail, not a strict global quota. You can change allowed origins and the model in `worker/wrangler.toml`.

## Local development

To use the proxy locally, set `VITE_VISION_API_URL` to the Worker endpoint and `VITE_VISION_API_PROXY=true` in `.env.local`, and leave `VITE_VISION_API_KEY` empty. Then restart Vite. For direct local OpenRouter calls, use `VITE_VISION_API_KEY` in `.env.local` with proxy mode off, and do not publish a build containing that key.
