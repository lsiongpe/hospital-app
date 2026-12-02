import { answerCourseQuestion } from './_lib/chat.js'

const telegramApi = 'https://api.telegram.org'

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).end()
  const token = process.env.TELEGRAM_BOT_TOKEN
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!token || !webhookSecret || request.headers['x-telegram-bot-api-secret-token'] !== webhookSecret) {
    return response.status(401).end()
  }

  const message = request.body?.message
  const chatId = message?.chat?.id
  const question = typeof message?.text === 'string' ? message.text.trim() : ''
  if (!chatId || !question || message?.from?.is_bot) return response.status(200).end()

  if (question.startsWith('/start')) {
    await fetch(`${telegramApi}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: 'Hi! I’m the A-Levels for Agents course tutor. Ask me about the setup path or any of the seven modules.' }),
    })
    return response.status(200).end()
  }

  try {
    const result = await answerCourseQuestion(question)
    const citations = result.sources.length
      ? `\n\nSources: ${result.sources.map(source => `[${source.citation}] ${source.title}`).join('; ')}`
      : ''
    const telegramResponse = await fetch(`${telegramApi}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: `${result.answer}${citations}`.slice(0, 4000) }),
    })
    if (!telegramResponse.ok) console.error('Telegram sendMessage returned', telegramResponse.status)
    return response.status(200).end()
  } catch (error) {
    console.error('Telegram course chat failed:', error instanceof Error ? error.message : 'Unknown error')
    await fetch(`${telegramApi}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: 'The course tutor is temporarily unavailable. Please try again shortly.' }),
    })
    return response.status(200).end()
  }
}
