# Agent A-Levels

A responsive guide to the A-Levels for Agents course, with personal sign-in and saved learning progress through Supabase Auth. A source-grounded AI tutor is available from the floating chat button on every page. The Telegram bot calls the same answer function, so both channels use the same course references, model, and retrieval database.

## Run locally

1. Install Node.js and npm.
2. Copy `.env.example` to `.env` and fill in the local values. Keep secret values out of `VITE_` variables.
3. Run `npm install` and `npm run dev` from this folder.
4. Apply `supabase/schema.sql` for per-user learning progress and `supabase/chatbot.sql` for the private vector search table and function.
5. Add the course material to Supabase by running `npm run ingest:course`. This uses the server-side `OPENAI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`.
6. Run `npm run build` to make the production site in `dist/`.

## Deploy to Vercel

Import this project folder into Vercel as a Vite project. Configure these Vercel environment variables for the environments you use:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `OPENAI_API_KEY`
- `OPENAI_CHAT_MODEL` (defaults to `gpt-6-luna`)
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`

Set the Supabase Auth site URL and redirect URLs to the local and deployed addresses. Keep the OpenAI key, Supabase secret key, Telegram bot token, and webhook secret server-side; never prefix them with `VITE_`. After adding or changing Vercel variables, redeploy so the functions receive them.

The Telegram webhook URL is `https://YOUR-VERCEL-DOMAIN/api/telegram`. Register it with Telegram's `setWebhook` method and pass the same random `TELEGRAM_WEBHOOK_SECRET` value as Telegram's `secret_token`. Do not put the bot token in source code, a URL committed to the repository, or a browser variable.

## Course reference and chatbot

`content/course-guide.md` is the sanitized, searchable reference used for retrieval. The ingestion script splits it into sections, creates `text-embedding-3-small` embeddings, and stores them in the Supabase `course_documents` vector table. The Vercel handlers in `api/chat.js` and `api/telegram.js` both call `api/_lib/chat.js`, which retrieves course excerpts and asks GPT-6 Luna to answer with citations. If the material does not cover a question, the tutor says so.

The website chat is public and does not require an account. Sign-in is used for personal course progress, which is stored in `learning_progress` with row-level security requiring `auth.uid() = user_id`.

## Short demo

1. Open the deployed website and ask: “What are the seven course modules?”
2. Send the same question to the Telegram bot.
3. Compare the shared answer and cited course sections in both channels.

## Stack

React, Vite, Node.js, Supabase Auth and Postgres with pgvector, LangChain, OpenAI GPT-6 Luna, `text-embedding-3-small`, Vercel Functions, and Telegram Bot API.
