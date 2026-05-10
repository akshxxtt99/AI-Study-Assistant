import Sidebar from "./components/sidebar"
import Snowfall from "react-snowfall"
import { motion } from "framer-motion"
import { useState } from "react"
import client from "./services/gemini"
import { useRef, useEffect } from "react"
import ReactMarkdown from "react-markdown"
import * as pdfjsLib from "pdfjs-dist"
import jsPDF from "jspdf"



function App() {
  console.log(import.meta.env.VITE_GEMINI_API)

  const [prompt, setPrompt] = useState("")

const [messages, setMessages] = useState(() => {
  const saved = localStorage.getItem("messages")

  return saved ? JSON.parse(saved) : []
})
const [loading, setLoading] = useState(false)
const [notes, setNotes] = useState("")
const [summary, setSummary] = useState("")
const [topic, setTopic] = useState("")
const [mcqs, setMcqs] = useState("")
const [subject, setSubject] = useState("")
const [questions, setQuestions] = useState("")
const [pdfText, setPdfText] = useState("")
const [pdfSummary, setPdfSummary] = useState("")
const [allChats, setAllChats] = useState([])

useEffect(() => {

  localStorage.setItem(
    "messages",
    JSON.stringify(messages)
  )

}, [messages])


const handleSummarize = async () => {

  if (!notes.trim()) return

  try {

    const completion = await client.chat.completions.create({
      model: "openai/gpt-3.5-turbo",

      messages: [
        {
          role: "user",
          content: `Summarize these notes in simple points:\n${notes}`,
        },
      ],
    })

    setSummary(
      completion.choices[0].message.content
    )

  } catch (error) {

    console.log(error)

  }
}
const handleMCQ = async () => {

  if (!topic.trim()) return

  try {

    const completion = await client.chat.completions.create({
      model: "openai/gpt-3.5-turbo",

      messages: [
        {
          role: "user",
          content: `Generate 5 MCQs with answers from ${topic}`,
        },
      ],
    })

    setMcqs(
      completion.choices[0].message.content
    )

  } catch (error) {

    console.log(error)

  }
}
const handleQuestions = async () => {

  if (!subject.trim()) return

  try {

    const completion = await client.chat.completions.create({
      model: "openai/gpt-3.5-turbo",

      messages: [
        {
          role: "user",
          content: `Generate important exam questions for ${subject}`,
        },
      ],
    })

    setQuestions(
      completion.choices[0].message.content
    )

  } catch (error) {

    console.log(error)

  }
}
const handlePDFUpload = async (e) => {

  const file = e.target.files[0]

  if (!file) return

  const reader = new FileReader()

  reader.onload = async function () {

    const typedArray = new Uint8Array(this.result)

    const pdf = await pdfjsLib.getDocument(
      typedArray
    ).promise

    let text = ""

    for (let i = 1; i <= pdf.numPages; i++) {

      const page = await pdf.getPage(i)

      const content = await page.getTextContent()

      const strings = content.items.map(
        (item) => item.str
      )

      text += strings.join(" ")
    }

    setPdfText(text)
  }

  reader.readAsArrayBuffer(file)
}
const handlePDFSummary = async () => {

  if (!pdfText.trim()) return

  try {

    const completion = await client.chat.completions.create({
      model: "openai/gpt-3.5-turbo",

      messages: [
        {
          role: "user",
          content: `Summarize this PDF content:\n${pdfText}`,
        },
      ],
    })

    setPdfSummary(
      completion.choices[0].message.content
    )

  } catch (error) {

    console.log(error)

  }
}
const downloadPDF = () => {

  const doc = new jsPDF()

  doc.text(summary || pdfSummary || mcqs || questions, 10, 10)

  doc.save("AI-Study-Assistant.pdf")
}

const chatEndRef = useRef(null)

useEffect(() => {
  chatEndRef.current?.scrollIntoView({
    behavior: "smooth",
  })
}, [messages])

const handleNewChat = () => {

  if (messages.length > 0) {

    setAllChats([
      ...allChats,
      messages,
    ])
  }

  setMessages([])
}

const handleAsk = async () => {

  if (!prompt.trim()) return

  setLoading(true)

  try {

    const completion = await client.chat.completions.create({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    })

    const aiReply = completion.choices[0].message.content

setMessages([
  ...messages,
  {
    role: "user",
    text: prompt,
  },
  {
    role: "ai",
    text: aiReply,
  },
])

setPrompt("")

setLoading(false)

  } catch (error) {
    
    console.log(error)
    setLoading(false)

  }
}
  return (
    <>
      <Snowfall />

      <div className="flex">
        <Sidebar handleNewChat={handleNewChat} />

        <div className="flex-1 bg-gradient-to-br from-black via-zinc-900 to-black text-white h-screen overflow-y-auto p-10">
          
          <motion.div
          className="max-w-[1100px] mx-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-between mb-5">
            <h1 className="text-5xl font-bold mb-4">
              Hi, I am your AI Study Assistant
            </h1>

            <button
            onClick={() => setMessages([])}
            className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
            >
               Clear Chat
            </button>

</div>

            <p className="text-zinc-400 text-center">
              Ask anything and start learning with AI.
            </p>
            <p className="text-zinc-500 mt-2">
                Your Personal AI Study Partner
            </p>

           <div className="mt-10 flex gap-3">
  <input
    
    type="text"
    placeholder="Ask AI anything..."
    value={prompt}
    onChange={(e) => setPrompt(e.target.value)}
    onKeyDown={(e) => {
  if (e.key === "Enter") {
    handleAsk()
  }
}}
    className="w-[400px] bg-zinc-900 border border-zinc-700 rounded-xl px-5 py-3 outline-none focus:border-cyan-500 transition-all duration-300"
  />

  <button
    onClick={handleAsk}
    className="bg-cyan-500 hover:bg-cyan-600 transition-all duration-300 px-6 py-3 rounded-xl font-semibold h-[56px]"
  >
    Send
  </button>
</div>

<div className="mt-10 w-[700px] h-[500px] overflow-y-auto space-y-4 pr-2">

  {messages.map((msg, index) => (

    <div
      key={index}
      className={`p-4 rounded-2xl max-w-[80%] whitespace-pre-wrap
      ${
        msg.role === "user"
          ? "bg-cyan-500 shadow-lg shadow-cyan-500/20 ml-auto text-right"
          : "bg-zinc-950/80 backdrop-blur-sm mr-auto text-left"
      }`}
    >
      <ReactMarkdown>
      {msg.text}
      </ReactMarkdown>
    </div>

  ))}
    {loading && (
  <div className="bg-zinc-900 mr-auto text-left p-4 rounded-2xl max-w-[200px] animate-pulse">
    AI is thinking...
  </div>
)}


</div>
<p className="text-center text-zinc-600 mt-10 text-sm">
  Built with React + AI 🚀
</p>
          <div className="mt-20 bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-white/10">

  <h2 className="text-3xl font-bold mb-5">
    Notes Summarizer
  </h2>

  <textarea
    placeholder="Paste your notes here..."
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    className="w-full h-[200px] bg-zinc-900 border border-zinc-700 rounded-2xl p-5 outline-none resize-none"
  />

  <button
    onClick={handleSummarize}
    className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
  >
    Summarize Notes
  </button>

  <div className="mt-10 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-5 whitespace-pre-wrap">
    {summary}
  </div>

</div>
          <div className="mt-20">

  <h2 className="text-3xl font-bold mb-5">
    MCQ Generator
  </h2>

  <input
    type="text"
    placeholder="Enter topic..."
    value={topic}
    onChange={(e) => setTopic(e.target.value)}
    className="w-full bg-zinc-900 border border-zinc-700 rounded-2xl p-5 outline-none"
  />

  <button
    onClick={handleMCQ}
    className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
  >
    Generate MCQs
  </button>

  <div className="mt-10 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-5 whitespace-pre-wrap">
    {mcqs}
  </div>

</div>
          <div className="mt-20">

  <h2 className="text-3xl font-bold mb-5">
    Important Questions Generator
  </h2>

  <input
    type="text"
    placeholder="Enter subject..."
    value={subject}
    onChange={(e) => setSubject(e.target.value)}
    className="w-full bg-zinc-900 border border-zinc-700 rounded-2xl p-5 outline-none"
  />

  <button
    onClick={handleQuestions}
    className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
  >
    Generate Questions
  </button>

  <div className="mt-10 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-5 whitespace-pre-wrap">
    {questions}
  </div>

</div>
          <div className="mt-20">

  <h2 className="text-3xl font-bold mb-5">
    PDF Summarizer
  </h2>

  <input
    type="file"
    accept="application/pdf"
    onChange={handlePDFUpload}
    className="mb-5"
  />

  <button
    onClick={handlePDFSummary}
    className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
  >
    Summarize PDF
  </button>

  <div className="mt-10 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-5 whitespace-pre-wrap">
    {pdfSummary}
  </div>

</div>
          <button
  onClick={downloadPDF}
  className="mt-5 bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
>
  Download as PDF
</button>
          </motion.div>

        </div>
      </div>
    </>
  )
}

export default App