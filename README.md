This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Docker

Create a local environment file first:

```bash
cp .env.example .env
```

Update `.env` with your API keys and auth credentials, then build and start the app with Postgres:

```bash
docker compose up --build
```

The app runs at [http://localhost:3000](http://localhost:3000). The compose setup starts a Postgres database, waits for it to become healthy, runs Prisma migrations, and then starts the Next.js standalone server.

Useful commands:

```bash
docker compose down
docker compose down -v
docker compose logs app
```

## Local Database Repair

If you see errors like `The table public.user does not exist` or `The table public.verification does not exist`, the app is connected to a database that has not had the Prisma migrations applied yet.

Run the existing migrations against the database in your `.env` file:

```bash
npm run db:deploy
```

If you are intentionally recreating a local development database from scratch, you can also push the schema directly instead:

```bash
npm run db:push
```

## Fonada TTS Setup

This project uses Fonada V1 text-to-speech for slide narration.

Required environment variables:

```bash
FONADA_API_KEY=your-fonada-api-key
FONADA_TTS_URL=https://api.fonada.ai/tts/generate-audio-large
FONADA_TTS_VOICE=Dhruv
FONADA_TTS_LANGUAGE=English
```

Integration notes:

- Endpoint: `POST /tts/generate-audio-large`
- Auth: `Authorization: Bearer <FONADA_API_KEY>`
- Payload: `input`, `voice`, `language`
- Limit: Maximum 450 characters per request

This app automatically chunks narration above 450 characters into multiple requests and merges audio into one playable MP3 stream for each slide.

## Unsplash Backgrounds (Optional)

Slides can fetch keyword-based Unsplash backgrounds using the slide title and chapter context.

Required environment variables:

```bash
UNSPLASH_ACCESS_KEY=your-unsplash-access-key
UNSPLASH_APP_NAME=ai_course_generator
```

Implementation details:

- Uses Unsplash search endpoint with `Authorization: Client-ID ...`
- Sends `Accept-Version: v1`
- Uses hotlinked Unsplash image URLs
- Triggers the Unsplash `download_location` endpoint when a photo is selected
- Displays photographer attribution in the rendered slide

## FLUX Fallback Backgrounds

The app now tries Hugging Face first with `black-forest-labs/FLUX.1-schnell`, then falls back to Unsplash if FLUX is unavailable.

Required environment variables:

```bash
HF_TOKEN=hf_your_hugging_face_token
HF_IMAGE_MODEL=black-forest-labs/FLUX.1-schnell
```

How to get the Hugging Face token:

1. Sign in to Hugging Face.
2. Open [Settings > Access Tokens](https://huggingface.co/settings/tokens).
3. Click `New token`.
4. Choose `fine-grained` or `read` with permission to make calls to Inference Providers.
5. Save the token and paste it into `.env` as `HF_TOKEN`.
6. If the FLUX model shows an access gate, open the model page and accept the terms.

Runtime behavior:

- The app tries FLUX first.
- If FLUX is unavailable or fails, it calls Unsplash for the missing slides.
- The returned image is a server-side data URI, so nothing secret is exposed to the browser.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

changing few line to check wether working right or not.

i am doing some changes here to check my project working
