function Sidebar({ handleNewChat }) {
  return (
    <div className="w-[250px] h-screen bg-white/10 backdrop-blur-lg border-r border-white/10 text-white p-5">
      <h1 className="text-2xl font-bold mb-10">
        AI Study Assistant
      </h1>

      <ul className="space-y-4">
        <li className="hover:text-cyan-400 transition-all duration-300 hover:translate-x-2">
          Chat
        </li>

        <li className="hover:text-cyan-400 transition-all duration-300 hover:translate-x-2">
          Summarizer
        </li>

        <li className="hover:text-cyan-400 transition-all duration-300 hover:translate-x-2">
          MCQ Generator
        </li>

        <li className="hover:text-cyan-400 transition-all duration-300 hover:translate-x-2">
          Notes

        </li>
        <li
  onClick={handleNewChat}
  className="hover:text-cyan-400 transition-all duration-300 hover:translate-x-2 cursor-pointer"
>
  New Chat
</li>
      </ul>
    </div>
  )
}

export default Sidebar