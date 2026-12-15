# Contributing to Vid2prompt

Thanks for your interest in improving Vid2prompt. Issues and pull requests are welcome.

## Getting set up

```bash
git clone https://github.com/stevenmarley/Vid2prompt.git
cd Vid2prompt
npm install
cp .env.example .env.local
```

Add your own `GEMINI_API_KEY` to `.env.local` (never commit it), then run `npm run dev`.

## Reporting bugs

Please include:

- What you did (upload, URL analysis, image to prompt, and so on)
- What you expected to happen
- What actually happened, including any error message
- Browser and operating system
- The type and approximate length of the video, if relevant

Please do not include your API key or private video content in an issue.

## Suggesting features

Open an issue describing the use case first, so we can agree on the approach before you invest time in code.

## Pull requests

- Keep changes focused: one fix or feature per pull request
- Run `npm run lint` and `npm run build` before submitting
- Describe what changed and how you tested it
- Do not commit `.env.local`, build output (`.next/`, `.open-next/`), or uploaded media

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
