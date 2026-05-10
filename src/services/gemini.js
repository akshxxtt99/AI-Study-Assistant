import OpenAI from "openai"

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: import.meta.env.VITE_GEMINI_API,
  dangerouslyAllowBrowser: true,
})

export default client