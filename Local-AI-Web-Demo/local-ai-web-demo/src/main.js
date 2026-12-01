import { CreateMLCEngine } from '@mlc-ai/web-llm'
import './style.css'

const MODEL_ID = 'Llama-3.2-3B-Instruct-q4f16_1-MLC'

document.querySelector('#app').innerHTML = `
  <main class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">✦</div>
        <div><strong>LOCAL AI</strong><span>PERSONLIG CHATDEMO</span></div>
      </div>
      <div class="side-card">
        <div class="side-label">MODEL</div>
        <div class="model-name"><span class="status-dot"></span>Llama 3.2 · 3B</div>
        <p>Browser-optimeret version</p>
      </div>
      <div class="privacy">
        <span class="privacy-icon">◈</span>
        <div><strong>Kører i browseren</strong><p>AI-samtalen behandles på denne enhed. Ingen Ollama-server er nødvendig.</p></div>
      </div>
      <div class="side-bottom">LOCAL AI <span>DEMO</span></div>
    </aside>

    <section class="chat-area">
      <header class="topbar">
        <div><div class="eyebrow">DIN AI-ASSISTENT</div><h1>Chat med Local AI</h1></div>
        <button id="clear" class="ghost" title="Start en ny samtale">↻ <span>Ny chat</span></button>
      </header>

      <div id="messages" class="messages">
        <div class="welcome" id="welcome">
          <div class="welcome-symbol">✦</div>
          <div class="eyebrow">VELKOMMEN TIL LOCAL AI</div>
          <h2>Hvad vil du gerne<br><em>snakke om?</em></h2>
          <p>Start AI-modellen, og skriv derefter dit spørgsmål nedenfor.</p>
          <div class="suggestions">
            <button class="suggestion">Forklar kunstig intelligens enkelt</button>
            <button class="suggestion">Giv mig en kreativ idé</button>
            <button class="suggestion">Hjælp mig med at lære noget nyt</button>
          </div>
        </div>
      </div>

      <div class="composer-wrap">
        <div class="load-row">
          <div id="status" class="status">Modellen er ikke startet endnu.</div>
          <div id="progress-label" class="progress-label"></div>
        </div>
        <div id="progress-track" class="progress-track hidden"><div id="progress-bar"></div></div>
        <div class="composer">
          <textarea id="prompt" rows="1" placeholder="Skriv en besked..." disabled></textarea>
          <button id="send" class="send" disabled aria-label="Send besked">↑</button>
        </div>
        <div class="bottom-row">
          <button id="start" class="start-button">Start Llama 3.2</button>
          <span>Første opstart downloader ca. 2,2 GB modeldata.</span>
        </div>
        <div class="fineprint">Demo-projekt · Llama 3.2 3B Instruct · WebGPU</div>
      </div>
    </section>
  </main>
`

const messagesEl = document.querySelector('#messages')
const welcome = document.querySelector('#welcome')
const statusEl = document.querySelector('#status')
const progressLabel = document.querySelector('#progress-label')
const progressTrack = document.querySelector('#progress-track')
const progressBar = document.querySelector('#progress-bar')
const startButton = document.querySelector('#start')
const sendButton = document.querySelector('#send')
const promptInput = document.querySelector('#prompt')
const clearButton = document.querySelector('#clear')

let engine = null
let history = []

function setStatus(text) {
  statusEl.textContent = text
}

function addMessage(role, text) {
  welcome?.remove()
  const item = document.createElement('article')
  item.className = `message ${role}`
  const label = document.createElement('div')
  label.className = 'message-label'
  label.textContent = role === 'user' ? 'DIG' : 'LOCAL AI'
  const body = document.createElement('div')
  body.className = 'message-body'
  body.textContent = text
  item.append(label, body)
  messagesEl.append(item)
  messagesEl.scrollTop = messagesEl.scrollHeight
  return body
}

async function startModel() {
  if (engine) return
  startButton.disabled = true
  startButton.textContent = 'Starter modellen…'
  progressTrack.classList.remove('hidden')
  setStatus('Kontrollerer browserens understøttelse…')

  try {
    if (!('gpu' in navigator)) {
      throw new Error('Denne browser ser ikke ud til at understøtte WebGPU. Prøv en opdateret Chrome eller Edge på en computer med understøttet grafik.')
    }

    engine = await CreateMLCEngine(MODEL_ID, {
      initProgressCallback: (report) => {
        const pct = Math.round((report.progress || 0) * 100)
        progressBar.style.width = `${pct}%`
        progressLabel.textContent = report.text || `${pct}%`
        setStatus('Henter og klargør Llama 3.2…')
      }
    })

    progressBar.style.width = '100%'
    progressLabel.textContent = '100%'
    setStatus('Llama 3.2 er klar. Skriv en besked!')
    promptInput.disabled = false
    sendButton.disabled = false
    promptInput.focus()
    startButton.textContent = 'Model klar'
    startButton.classList.add('ready')
  } catch (error) {
    engine = null
    startButton.disabled = false
    startButton.textContent = 'Prøv igen'
    setStatus(error?.message || 'Modellen kunne ikke startes.')
    progressLabel.textContent = ''
  }
}

async function sendMessage(text) {
  const clean = text.trim()
  if (!clean || !engine || sendButton.disabled) return

  history.push({ role: 'user', content: clean })
  addMessage('user', clean)
  promptInput.value = ''
  promptInput.style.height = 'auto'
  sendButton.disabled = true
  promptInput.disabled = true
  setStatus('Local AI skriver…')

  const answerEl = addMessage('assistant', 'Tænker…')
  try {
    const response = await engine.chat.completions.create({
      messages: history,
      temperature: 0.7,
      max_tokens: 600
    })
    const answer = response.choices?.[0]?.message?.content || 'Jeg kunne ikke lave et svar.'
    answerEl.textContent = answer
    history.push({ role: 'assistant', content: answer })
    setStatus('Klar')
  } catch (error) {
    answerEl.textContent = 'Der opstod en fejl: ' + (error?.message || 'ukendt fejl')
    history.pop()
    setStatus('Der opstod en fejl under svaret.')
  } finally {
    sendButton.disabled = false
    promptInput.disabled = false
    promptInput.focus()
    messagesEl.scrollTop = messagesEl.scrollHeight
  }
}

startButton.addEventListener('click', startModel)
sendButton.addEventListener('click', () => sendMessage(promptInput.value))
promptInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage(promptInput.value)
  }
})
promptInput.addEventListener('input', () => {
  promptInput.style.height = 'auto'
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 140)}px`
})
clearButton.addEventListener('click', () => {
  history = []
  messagesEl.innerHTML = ''
  messagesEl.append(welcomeTemplate())
  setStatus(engine ? 'Klar til en ny samtale.' : 'Modellen er ikke startet endnu.')
})
document.querySelectorAll('.suggestion').forEach(button => {
  button.addEventListener('click', () => {
    promptInput.value = button.textContent
    if (engine) sendMessage(promptInput.value)
    else setStatus('Start først modellen med knappen nedenfor.')
  })
})

function welcomeTemplate() {
  const node = document.createElement('div')
  node.className = 'welcome'
  node.innerHTML = `
    <div class="welcome-symbol">✦</div>
    <div class="eyebrow">VELKOMMEN TIL LOCAL AI</div>
    <h2>Hvad vil du gerne<br><em>snakke om?</em></h2>
    <p>Start AI-modellen, og skriv derefter dit spørgsmål nedenfor.</p>
    <div class="suggestions">
      <button class="suggestion">Forklar kunstig intelligens enkelt</button>
      <button class="suggestion">Giv mig en kreativ idé</button>
      <button class="suggestion">Hjælp mig med at lære noget nyt</button>
    </div>`
  node.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => {
    promptInput.value = button.textContent
    if (engine) sendMessage(promptInput.value)
  }))
  return node
}
