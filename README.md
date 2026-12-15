# Vid2prompt

Turn a reference video into a detailed, copy-ready prompt for AI video and image generators.

Vid2prompt analyzes a video with Google Gemini and breaks it down scene by scene: subject and appearance, art style, camera angle and movement, lighting and color grade, atmosphere, audio, and negative prompts. The result is a structured master prompt you can paste into tools such as Google Veo, OpenAI Sora, Runway, Pika, Midjourney, or FLUX, plus per-scene JSON blocks if you want to remix individual shots.

## Features

- **Video to prompt** - upload a local video (MP4, MOV, AVI, WMV) or analyze from a URL
- **Scene-by-scene analysis** - individual scene blocks with camera, style, and content details
- **Audio analysis** - dialogue, music, and sound cues extracted alongside the visuals
- **Image to prompt** - the same analysis pipeline for a single reference image
- **Prompt variations and templates** - generate variations of an analysis, or apply quick and custom templates
- **Prompt history** - past analyses saved locally in your browser, with favorites, search, and JSON export
- **Compare mode** - view two analyses side by side
- **Built-in guardrails** - per-IP daily quota and rate limiting for the Gemini endpoints

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) and React
- [Google Gemini API](https://ai.google.dev/) via `@google/genai`
- Tailwind CSS
- [OpenNext](https://opennext.js.org/cloudflare) for deployment on Cloudflare Workers

## Getting started

### Prerequisites

- Node.js 18 or higher
- A Google Gemini API key ([get one here](https://makersuite.google.com/app/apikey))

### Install and run

```bash
git clone https://github.com/stevenmarley/Vid2prompt.git
cd Vid2prompt
npm install
cp .env.example .env.local
```

Edit `.env.local` and set your `GEMINI_API_KEY`. Optional settings (daily quota, rate limit, maximum video duration and size) are documented in `.env.example`.

```bash
npm run dev
```

Open http://localhost:3000.

### Other commands

| Command           | Purpose                                  |
| ----------------- | ---------------------------------------- |
| `npm run build`   | Production build                         |
| `npm run start`   | Serve the production build               |
| `npm run lint`    | Lint with ESLint                         |
| `npm run preview` | Build and preview on Cloudflare locally  |
| `npm run deploy`  | Build and deploy to Cloudflare Workers   |

## Deployment

The app deploys to Cloudflare Workers through OpenNext. Set `GEMINI_API_KEY` as a secret in your Cloudflare environment, then run `npm run deploy`. The Worker name and bindings live in `wrangler.json`.

## Project structure

```
app/            Next.js routes and API endpoints (analyze-video, analyze-url, ...)
components/     UI components (VideoToPrompt, ImageToPrompt, PromptHistory, ...)
lib/gemini/     Gemini client, prompts, schemas, and analysis modules
lib/            Rate limiter, validators, API helpers
services/       Client-side API wrappers
types/          Shared TypeScript types
```

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get set up and what to include in a report.

## License

[MIT](LICENSE)
