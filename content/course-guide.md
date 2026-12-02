# A-Levels for Agents — course reference

Source: AI Assisted Development (ADAL) learner setup and reference guide. This course is organized as a setup section, six teaching modules, and an individual project. Keep all API keys, Supabase secret keys, Telegram bot tokens, and database passwords in environment variables. Never place them in source code, chat messages, or GitHub.

## Before Module 1: install and sign in

Create or install accounts and tools for GitHub, Git, the ChatGPT desktop app with Codex, Node.js LTS (which includes npm), and Supabase. Verify installations with `git --version`, `node -v`, and `npm -v`. Node 20.6 or newer supports the guide's `node --env-file` examples.

Create an OpenAI API key through the API platform and keep it private. Create a Supabase project, note its project URL, and store its secret key only in `.env`. The guide uses a Singapore (Southeast Asia) region when available. A real API key appeared in an example in the source handout and has intentionally been omitted from this reference. Revoke it if it is still active.

## Module 1: software architecture

Practice HTTP GET and POST requests using ReqBin and JSONPlaceholder. A GET of `https://jsonplaceholder.typicode.com/posts/1` returns 200. A POST to `/posts` returns 201, though JSONPlaceholder fakes writes and does not persist the created post.

Create a Telegram bot with the verified `@BotFather` account. Store its token in `.env`. First, run a Node.js script that polls Telegram `getUpdates` and prints messages. Polling and a webhook cannot run simultaneously. For a deployed backend, configure Telegram's webhook to an HTTPS endpoint such as `/api/telegram`; check it with `getWebhookInfo`. The webhook must return HTTP 200. Do not share webhook URLs containing the token.

## Module 2: databases

Use draw.io to draw entity-relationship diagrams with primary keys, foreign keys, and one-to-many relationships. Practice SQL on sql-practice.com using the hospital schema. The guide covers SELECT, WHERE, ORDER BY, GROUP BY, COUNT, and JOIN, including joins between patients and admissions by patient ID and doctors and admissions by doctor ID.

## Module 3: Git and GitHub

Practice terminal commands, create an empty GitHub repository, initialize a local project, commit, add the remote, and push. For ongoing work, clone once, pull changes, create branches for larger changes, open a pull request, and push fixes. Use Git history to return to a working version when needed.

Put secrets in `.env`, add `.env` to `.gitignore`, and use environment settings in Vercel or AWS for deployed applications. Review staged files before pushing to avoid committing credentials.

## Module 4: agentic engineering with Codex

Choose a permission level that fits the task. Install and connect Context7 for up-to-date library documentation, GitHub, and Supabase plugins. Install design skills such as UI UX Pro Max and Hallmark, plus the grill-me and Karpathy coding skills. Start a new Codex thread after installing plugins so they load. If a skill does not appear, restart Codex.

Use an `AGENTS.md` file for standing project rules. The guide emphasizes simplicity, surgical changes, and goal-driven execution. State the stack in a prompt, let Codex plan and implement, and verify the success criteria. Relevant workflow commands include `/plan`, `/goal`, and `$grill-me`.

## Module 5: deployment

Deploy a Vite application through the Vercel dashboard. Add required runtime variables in Vercel project settings and redeploy after changing them. The course also introduces Power Apps Code Apps and AWS as other deployment options.

## Module 6: AI chatbots

Install the LangChain packages with `npm install @langchain/core @langchain/openai @langchain/community @supabase/supabase-js`. Use `ChatOpenAI` with the GPT-6-Luna model to generate answers. Use `OpenAIEmbeddings` with `text-embedding-3-small` to embed source text; it produces 1536-dimensional vectors. Store chunks and retrieve similar content in Supabase Postgres using the pgvector extension and `SupabaseVectorStore`.

The chatbot's server needs `OPENAI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`. Keep all three server-side. Create a documents table with pgvector and a `match_documents` search function. Use retrieval-augmented generation so answers use relevant stored source sections and point learners to their source material.

## Final module: individual project

Combine the services, model, and tools in an individual project. The example sequence is set up, store, chatbot, website, and ship. The hand-in checklist includes a GitHub repository, README, Telegram bot, and short demo. Verify that the website and Telegram bot answer the same question. Add `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `TELEGRAM_BOT_TOKEN` to Vercel server-side environment variables and redeploy.

## Links from the learner guide

- GitHub: https://github.com
- Git: https://git-scm.com
- ChatGPT app: https://chatgpt.com/download
- Node.js: https://nodejs.org
- Supabase: https://supabase.com
- Vercel: https://vercel.com
- Telegram BotFather: https://t.me/BotFather
- ReqBin: https://reqbin.com
- JSONPlaceholder: https://jsonplaceholder.typicode.com
- draw.io: https://app.diagrams.net
- SQL Practice: https://www.sql-practice.com
- Context7: https://github.com/upstash/context7
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Hallmark: https://github.com/Nutlope/hallmark
- Grill-me: https://github.com/mattpocock/skills
- Karpathy coding guidelines: https://github.com/multica-ai/andrej-karpathy-skills
