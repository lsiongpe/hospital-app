import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp, Command, Github, Layers3, LockKeyhole, LogOut, Menu, Search, Sparkles, X, BookOpen, Database, Rocket, Bot, MessageCircle, Send } from 'lucide-react'
import './style.css'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const stages = [
  { id: 'model', n: '01', label: 'The model', title: 'Give your app a brain.', desc: 'Connect a language model and turn a prompt into a useful response.', tags: ['OpenAI API', 'GPT-6 Luna', 'text-embedding-3-small'], icon: Sparkles, color: 'lavender', detail: 'Start with a text response. Add embeddings when your app needs to search its own knowledge.' },
  { id: 'services', n: '02', label: 'The services', title: 'Set up your foundation.', desc: 'Create the accounts that hold your data, code, deployment, and notifications.', tags: ['Supabase', 'Vercel', 'GitHub', 'Telegram Bot API'], icon: Layers3, color: 'mint', detail: 'Keep credentials in environment variables. Supabase provides authentication and data storage for this guide.' },
  { id: 'stack', n: '03', label: 'The stack', title: 'Build with familiar pieces.', desc: 'Use a practical toolkit that takes an idea from local code to the web.', tags: ['Node.js + npm', 'React + Vite', 'supabase.js', 'LangChain'], icon: Command, color: 'peach', detail: 'React and Vite run the interface. supabase.js connects the browser to Supabase with row-level security.' },
  { id: 'tools', n: '04', label: 'The AI toolkit', title: 'Let your tools do the legwork.', desc: 'Bring coding assistance, current documentation, and design guidance into your workflow.', tags: ['Codex', 'Context7', 'GitHub plugin', 'Supabase plugin', 'Design skills'], icon: Github, color: 'blue', detail: 'Build in small steps, check current library documentation, and use your connected plugins to work with project services.' },
]

const modules = [
  { n: '01', title: 'Software architecture', subtitle: 'Understand how apps and services fit together.', icon: Layers3, topics: ['Practice APIs with ReqBin', 'Create a Telegram bot with BotFather', 'Read bot messages with Node.js', 'Learn the Telegram webhook flow'] },
  { n: '02', title: 'Databases', subtitle: 'Model data and learn to query it with SQL.', icon: Database, topics: ['Draw an ERD in draw.io', 'Practice SQL queries', 'Work through database exercises'] },
  { n: '03', title: 'Git and GitHub', subtitle: 'Track changes, collaborate, and keep secrets safe.', icon: Github, topics: ['Terminal basics and practice', 'Create a repository and push your first project', 'Use the daily Git workflow and branches', 'Keep keys in .env and out of GitHub'] },
  { n: '04', title: 'Agentic engineering with Codex', subtitle: 'Set up your coding agent and a repeatable workflow.', icon: Command, topics: ['Choose a permission level', 'Connect Context7, GitHub, and Supabase plugins', 'Install design and grill-me skills', 'Write project guidance in AGENTS.md'] },
  { n: '05', title: 'Deploy', subtitle: 'Put your app online and configure its environment.', icon: Rocket, topics: ['Deploy with the Vercel dashboard', 'Add project environment variables', 'Understand alternative deployment targets'] },
  { n: '06', title: 'AI chatbots', subtitle: 'Build retrieval augmented answers from your own data.', icon: Bot, topics: ['Install LangChain packages', 'Configure backend API keys', 'Use GPT-6-Luna and text-embedding-3-small', 'Store and search documents with Supabase pgvector'] },
  { n: '07', title: 'Individual project', subtitle: 'Bring the modules together in a project of your own.', icon: BookOpen, topics: ['Set up your tools and repository', 'Build, store, and connect the chatbot', 'Create the website and ship it', 'Prepare a README, bot, and short demo'] },
]

function App() {
  const [user, setUser] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [complete, setComplete] = useState([])
  const [active, setActive] = useState('model')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [moduleProgress, setModuleProgress] = useState([])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user || !supabase) return
    supabase.from('learning_progress').select('completed_steps, completed_modules').eq('user_id', user.id).maybeSingle().then(({ data, error }) => {
      if (data) { setComplete(data.completed_steps || []); setModuleProgress(data.completed_modules || []) }
      if (error) setNotice(`Progress could not be loaded: ${error.message}`)
    })
  }, [user])

  async function submitAuth(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    if (!supabase) {
      setNotice('Add your Supabase URL and publishable key to .env to enable account access.')
      setBusy(false)
      return
    }
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setNotice(result.error.message)
    else if (mode === 'signup' && !result.data.session) setNotice('Check your inbox for a confirmation link, then come back to sign in.')
    else {
      setUser(result.data.user)
      setAuthOpen(false)
    }
    setBusy(false)
  }

  async function toggleStage(id) {
    if (!user) {
      setMode('signup')
      setAuthOpen(true)
      return
    }
    const next = complete.includes(id) ? complete.filter(item => item !== id) : [...complete, id]
    setComplete(next)
    const { error } = await supabase.from('learning_progress').upsert({ user_id: user.id, completed_steps: next, completed_modules: moduleProgress, updated_at: new Date().toISOString() })
    if (error) {
      setComplete(complete)
      setNotice(`Progress could not be saved: ${error.message}`)
    }
  }

  async function toggleModule(id) {
    if (!user) { setMode('signup'); setAuthOpen(true); return }
    const next = moduleProgress.includes(id) ? moduleProgress.filter(item => item !== id) : [...moduleProgress, id]
    setModuleProgress(next)
    const { error } = await supabase.from('learning_progress').upsert({ user_id: user.id, completed_steps: complete, completed_modules: next, updated_at: new Date().toISOString() })
    if (error) { setModuleProgress(moduleProgress); setNotice(`Progress could not be saved: ${error.message}`) }
  }

  async function logout() {
    await supabase?.auth.signOut()
    setComplete([])
  }

  const filtered = stages.filter(stage => `${stage.title} ${stage.desc} ${stage.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  const totalItems = stages.length + modules.length
  const progress = Math.round((complete.length + moduleProgress.length) / totalItems * 100)

  return <div className="shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <a href="#home" className="brand"><span className="brand-mark"><Sparkles size={18}/></span><span>agent<span className="brand-light">a-levels</span></span><span className="brand-beta">FIELD GUIDE</span></a>
      <div className="side-label">YOUR LEARNING PATH</div>
      <nav>{stages.map(stage => <a key={stage.id} href={`#${stage.id}`} className={`nav-item ${active === stage.id ? 'nav-active' : ''}`} onClick={() => { setActive(stage.id); setMobileOpen(false) }}><span className="nav-number">{complete.includes(stage.id) ? <Check size={13}/> : stage.n}</span>{stage.label}<span className="nav-dot"/></a>)}</nav>
      <div className="side-bottom">
        <div className="progress-card"><div className="progress-head"><span>YOUR PROGRESS</span><span>{progress}%</span></div><div className="progress-track"><i style={{ width: `${progress}%` }}/></div><p>{complete.length} of {stages.length} stages complete</p></div>
        <button className="help-link" onClick={() => setNotice('Browse the guide freely. Sign in when you want to save your progress.')}><CircleHelp size={16}/>How to use this guide<ArrowUpRight size={14}/></button>
        <div className="profile-row">{user ? <><div className="avatar">{user.email?.[0]?.toUpperCase()}</div><div className="profile-copy"><b>{user.email}</b><span>PERSONAL ACCOUNT</span></div><button className="icon-button" aria-label="Sign out" onClick={logout}><LogOut size={16}/></button></> : <><div className="avatar guest"><LockKeyhole size={15}/></div><div className="profile-copy"><b>Your own learning space</b><span>SIGN IN TO SAVE PROGRESS</span></div></>}</div>
      </div>
    </aside>
    {mobileOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)}/>}
    <main id="home">
      <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div className="crumb">FIELD GUIDE <span>/</span> <b>BUILDING WITH AI</b></div><div className="top-actions"><span className="edition"><i/> YOUR LEARNING PATH</span>{user ? <button className="top-account" onClick={logout}><LogOut size={15}/> Sign out</button> : <button className="top-login" onClick={() => { setMode('signup'); setAuthOpen(true) }}><LockKeyhole size={14}/> Save my progress</button>}</div></header>
      <div className="content">
        <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> A PRACTICAL STARTER GUIDE <span className="eyebrow-line"/></div><h1>From first prompt<br/>to <span>your first product.</span></h1><p className="hero-lede">A clear path through the models, services, and tools you need to build something real with AI.</p><div className="hero-buttons"><a href="#path" className="button-primary">Explore your path <ArrowDown size={16}/></a><button className="button-secondary" onClick={() => user ? document.getElementById('path')?.scrollIntoView({ behavior: 'smooth' }) : (setMode('signup'), setAuthOpen(true))}><LockKeyhole size={15}/>{user ? 'Your saved progress' : 'Create your account'}</button></div><div className="hero-note"><span className="note-check"><Check size={13}/></span> Your checklist, saved to your account. Your pace, always.</div></div>
          <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-spark spark-a">✳</div><div className="art-spark spark-b">✳</div><div className="art-card card-back"><span className="tiny-pill">YOUR STACK</span><div className="stack-lines"><i/><i/><i/><i/></div></div><div className="art-card card-front"><div className="brain-icon"><Sparkles size={25}/></div><span className="card-caption">IDEA → WORKING PRODUCT</span><div className="art-arrow"><ArrowRight size={17}/></div><strong>One step<br/>at a time.</strong></div><div className="floating-tag tag-top">01 — START HERE</div><div className="floating-tag tag-bottom"><span className="tag-check"><Check size={12}/></span> Progress saved</div></div></section>
        <section id="path" className="path-section"><div className="section-heading"><div><div className="section-kicker">THE ROADMAP <span>· 4 STAGES</span></div><h2>Your build path</h2><p>Follow the sequence. Each stage gives you the pieces for the next.</p></div><label className="search-box"><Search size={16}/><input aria-label="Search the guide" placeholder="Find a tool or topic..." value={query} onChange={event => setQuery(event.target.value)}/><kbd>/</kbd></label></div>
          <div className="stage-list">{filtered.map(stage => { const Icon = stage.icon; return <article id={stage.id} key={stage.id} className={`stage stage-${stage.color} ${active === stage.id ? 'stage-focused' : ''}`} onMouseEnter={() => setActive(stage.id)}><div className="stage-index"><span>{stage.n}</span><div className="stage-rail"/></div><div className="stage-icon"><Icon size={20}/></div><div className="stage-main"><div className="stage-label">{stage.label}</div><h3>{stage.title}</h3><p>{stage.desc}</p><div className="tag-list">{stage.tags.map(tag => <span className="tool-tag" key={tag}>{tag}</span>)}</div><details className="stage-details"><summary>What you’ll set up <ChevronDown size={14}/></summary><p>{stage.detail}</p></details></div><button className={`stage-check ${complete.includes(stage.id) ? 'is-complete' : ''}`} onClick={() => toggleStage(stage.id)} aria-label={`${complete.includes(stage.id) ? 'Mark incomplete' : user ? 'Mark complete' : 'Sign in to save progress'}: ${stage.label}`} title={complete.includes(stage.id) ? 'Mark incomplete' : 'Mark complete'}>{complete.includes(stage.id) ? <Check size={17}/> : <span/>}</button></article> })}{filtered.length === 0 && <div className="empty-search">No matches yet. Try “Supabase” or “React”.</div>}</div>
        </section>
        <section className="modules-section"><div className="section-heading"><div><div className="section-kicker">THE ADAL SERIES <span>· 7 MODULES</span></div><h2>From foundations to final project</h2><p>Follow the course sequence and mark each module complete as you go.</p></div></div><div className="module-list">{modules.map(module => { const Icon = module.icon; const done = moduleProgress.includes(module.n); return <article className={`module-card ${done ? 'module-done' : ''}`} key={module.n}><div className="module-top"><span className="module-number">{module.n}</span><span className="module-icon"><Icon size={17}/></span><button className={`module-toggle ${done ? 'module-toggle-done' : ''}`} aria-label={`${done ? 'Mark incomplete' : 'Mark complete'}: ${module.title}`} onClick={() => toggleModule(module.n)}>{done ? <Check size={15}/> : <span/>}</button></div><h3>{module.title}</h3><p>{module.subtitle}</p><ul>{module.topics.map(topic => <li key={topic}>{topic}</li>)}</ul></article> })}</div></section>
        <section className="bottom-cta"><div className="cta-mark"><Sparkles size={20}/></div><div><div className="section-kicker">MAKE IT YOURS</div><h2>A path you can pick back up.</h2><p>Create your account and keep your progress with you.</p></div><button className="button-primary" onClick={() => user ? document.getElementById('path')?.scrollIntoView({ behavior: 'smooth' }) : (setMode('signup'), setAuthOpen(true))}>{user ? 'Continue learning' : 'Save my progress'}<ArrowRight size={16}/></button></section>
        <footer><span>AGENT A-LEVELS <i>·</i> A PRACTICAL FIELD GUIDE</span><span>BUILT FOR CURIOUS BUILDERS <Sparkles size={12}/></span></footer>
      </div>
    </main>
    {notice && <div className="toast" role="status">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X size={15}/></button></div>}
    {authOpen && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setAuthOpen(false) }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close icon-button" onClick={() => setAuthOpen(false)} aria-label="Close"><X size={18}/></button><div className="modal-mark"><LockKeyhole size={19}/></div><div className="section-kicker">YOUR PERSONAL SPACE</div><h2 id="auth-title">{mode === 'signup' ? 'Keep your place.' : 'Welcome back.'}</h2><p className="modal-desc">{mode === 'signup' ? 'Create an account to save your learning progress across sessions.' : 'Sign in to pick up where you left off.'}</p><form onSubmit={submitAuth}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength="6" required value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters"/></label>{notice && <div className="form-notice" role="status">{notice}</div>}<button className="button-primary auth-submit" disabled={busy}>{busy ? 'One moment…' : mode === 'signup' ? 'Create my account' : 'Sign in'}<ArrowRight size={16}/></button></form><p className="switch-mode">{mode === 'signup' ? 'Already have an account?' : 'New here?'} <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setNotice('') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p><div className="privacy-note"><LockKeyhole size={13}/> Your progress is private to your account.</div></section></div>}
    <ChatWidget />
  </div>
}

function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function sendMessage(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || loading) return
    const history = messages.map(message => ({ role: message.role, content: message.content }))
    setMessages(previous => [...previous, { role: 'user', content: text }])
    setQuestion('')
    setError('')
    setLoading(true)
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: text, history }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The tutor is unavailable.')
      setMessages(previous => [...previous, { role: 'assistant', content: result.answer, sources: result.sources || [] }])
    } catch (caught) {
      setError(caught.message || 'Could not reach the course tutor. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return <>
    {open && <section className="chat-panel" role="dialog" aria-modal="false" aria-label="A-Levels for Agents course tutor"><header className="chat-header"><div className="chat-avatar"><Sparkles size={16}/></div><div><b>Course tutor</b><span>Answers grounded in the learner guide</span></div><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close course chat"><X size={18}/></button></header><div className="chat-messages" aria-live="polite">{messages.length === 0 && <div className="chat-welcome"><div className="chat-welcome-icon"><MessageCircle size={19}/></div><h3>What are you working on?</h3><p>Ask about the modules, setup, tools, chatbot, or final project.</p><div className="suggestion-list"><button onClick={() => setQuestion('Which tools should I install before Module 1?')}>What should I install first?</button><button onClick={() => setQuestion('How does the course use Supabase pgvector?')}>How does Supabase pgvector fit in?</button><button onClick={() => setQuestion('How do I connect the Telegram bot to the deployed website?')}>How do I connect Telegram?</button></div></div>}{messages.map((message, index) => <article className={`chat-message message-${message.role}`} key={`${index}-${message.role}`}><div className="message-bubble">{message.content}</div>{message.sources?.length > 0 && <div className="message-sources"><span>COURSE SOURCES</span>{message.sources.map(source => <small key={source.citation}>[{source.citation}] {source.title}</small>)}</div>}</article>)}{loading && <div className="chat-thinking"><i/><i/><i/> Looking in the course guide…</div>}{error && <div className="chat-error" role="alert">{error}</div>}</div><form className="chat-compose" onSubmit={sendMessage}><label className="sr-only" htmlFor="course-question">Ask the course tutor</label><textarea id="course-question" rows="1" maxLength="1500" placeholder="Ask a course question…" value={question} onChange={event => setQuestion(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit() } }}/><button disabled={!question.trim() || loading} aria-label="Send question"><Send size={17}/></button></form><div className="chat-footer">Course guide answers may not cover every question.</div></section>}
    <button className={`chat-launcher ${open ? 'chat-launcher-open' : ''}`} aria-label={open ? 'Close course tutor' : 'Open course tutor'} onClick={() => setOpen(value => !value)}>{open ? <X size={20}/> : <><MessageCircle size={19}/><span>Ask the course tutor</span></>}</button>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
