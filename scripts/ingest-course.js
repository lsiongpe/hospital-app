import { readFile } from 'node:fs/promises'
import { OpenAIEmbeddings } from '@langchain/openai'
import { createClient } from '@supabase/supabase-js'

const sourcePath = new URL('../content/course-guide.md', import.meta.url)
const sourceLabel = 'ADAL learner reference'
const text = await readFile(sourcePath, 'utf8')
const paragraphs = text.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
const chunks = []
let section = 'Course reference'
let current = ''

for (const paragraph of paragraphs) {
  if (paragraph.startsWith('# ')) continue
  if (paragraph.startsWith('## ')) section = paragraph.replace(/^##\s+/, '')
  const candidate = current ? current + '\n\n' + paragraph : paragraph
  if (candidate.length > 1800 && current) {
    chunks.push({ content: current, section })
    current = paragraph
  } else {
    current = candidate
  }
}
if (current) chunks.push({ content: current, section })

const required = ['OPENAI_API_KEY', 'SUPABASE_URL', 'SUPABASE_SECRET_KEY']
const missing = required.filter(name => !process.env[name])
if (missing.length) throw new Error('Missing environment variables: ' + missing.join(', '))

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
const embeddings = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY, model: 'text-embedding-3-small' })

console.log('Creating embeddings for ' + chunks.length + ' course sections…')
const vectors = await embeddings.embedDocuments(chunks.map(chunk => chunk.content))
const { error: deleteError } = await supabase.from('course_documents').delete().contains('metadata', { source: sourceLabel })
if (deleteError) throw deleteError

for (let start = 0; start < chunks.length; start += 40) {
  const rows = chunks.slice(start, start + 40).map((chunk, index) => ({
    content: chunk.content,
    metadata: { source: sourceLabel, section: chunk.section },
    embedding: vectors[start + index],
  }))
  const { error } = await supabase.from('course_documents').insert(rows)
  if (error) throw error
}

console.log('Indexed ' + chunks.length + ' sections from ' + sourceLabel + '.')
