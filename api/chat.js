import { answerCourseQuestion } from './_lib/chat.js'

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' })
  const question = typeof request.body?.question === 'string' ? request.body.question.trim() : ''
  if (!question || question.length > 1500) return response.status(400).json({ error: 'Enter a question under 1,500 characters.' })
  const history = Array.isArray(request.body?.history)
    ? request.body.history.filter(message => ['user', 'assistant'].includes(message?.role) && typeof message?.content === 'string').slice(-8)
    : []
  try {
    const result = await answerCourseQuestion(question, history)
    return response.status(200).json(result)
  } catch (error) {
    console.error('Course chat failed:', error instanceof Error ? error.message : 'Unknown error')
    return response.status(500).json({ error: 'The course tutor is temporarily unavailable. Please try again shortly.' })
  }
}
