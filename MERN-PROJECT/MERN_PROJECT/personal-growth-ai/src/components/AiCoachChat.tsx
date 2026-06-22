import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, Trash2, Loader2, MessageSquare, Clock } from "lucide-react";
import { UserProfile, ChatMessage } from "../types";

interface AiCoachChatProps {
  profile: UserProfile;
  username: string;
  section: "finance" | "career" | "health";
  coachName: string;
  placeholder?: string;
  themeColor: "amber" | "emerald" | "indigo" | "rose";
}

export default function AiCoachChat({ profile, username, section, coachName, placeholder, themeColor }: AiCoachChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chat history partitioned by username and section
  useEffect(() => {
    const saved = localStorage.getItem(`pg_${username}_chat_${section}`);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse chat localstorage", e);
      }
    } else {
      // Default welcome message
      let welcomeQuote = "";
      if (section === "finance") {
        welcomeQuote = `Greetings, I am your Personal Finance Coach. Let's auditing your expenses, loans, and EMIs to maximize savings! Give me a query or ask: "Give me 3 tips on stopping cinema and food luxury spendings"`;
      } else if (section === "career") {
        welcomeQuote = `Welcome. I am your Skills & Career Mentor. Whether you want to upgrade your skills, customize your ATS target score, or prepare a killer tech profile, let's start chatting!`;
      } else {
        welcomeQuote = `Hello! I am your Diet & Physical Fitness Coach. Let's craft customized menu guides, BMI correction loops, and customized daily workout goals.`;
      }
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          text: welcomeQuote,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  }, [username, section]);

  // Sync to local storage
  const saveHistory = (updated: ChatMessage[]) => {
    localStorage.setItem(`pg_${username}_chat_${section}`, JSON.stringify(updated));
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    saveHistory(updatedMessages);
    setInput("");
    setIsGenerating(true);

    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);

    try {
      const response = await fetch("/api/mentor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: updatedMessages.map(m => ({ role: m.role, text: m.text })),
          profile: profile,
          section: section,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to parse AI response. Please ensure your Gemini API key is valid.");
      }

      const data = await response.json();
      const replyMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalMessages = [...updatedMessages, replyMsg];
      setMessages(finalMessages);
      saveHistory(finalMessages);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Let's re-try.");
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  const cleanChat = () => {
    const fresh: ChatMessage[] = [
      {
        id: "welcome-reset",
        role: "assistant",
        text: `Chat thread restarted. What section-specific guidance do you need for ${coachName}?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
    ];
    setMessages(fresh);
    localStorage.setItem(`pg_${username}_chat_${section}`, JSON.stringify(fresh));
  };

  // Preset prompts mapped to sections
  const presets = {
    finance: [
      "Show me how to save extra money this month",
      "Draft a strict rule for luxury entertainment movie spendings",
      "Is investing in Gold better than Stocks?"
    ],
    career: [
      "Review my resume skills list for target role gaps",
      "Write high-impact resume bullet points for engineering",
      "How should I negotiate a higher wage packet?"
    ],
    health: [
      "Tell me standard nutrition for physical muscle active weights",
      "Draft a healthy calorie target for my profile",
      "Describe custom morning cardio steps for fitness"
    ]
  };

  const currentPresets = presets[section] || [];

  // Theme color maps
  const borderColors = {
    amber: "focus-within:border-amber-500 border-amber-500/20",
    emerald: "focus-within:border-emerald-500 border-emerald-500/20",
    indigo: "focus-within:border-indigo-500 border-indigo-505/20",
    rose: "focus-within:border-rose-500 border-rose-500/20"
  };

  const btnBgColors = {
    amber: "bg-amber-500 hover:bg-amber-600 dark:bg-amber-500 text-slate-950 hover:bg-amber-400",
    emerald: "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950 dark:hover:bg-emerald-400",
    indigo: "bg-indigo-600 hover:bg-indigo-700 dark:bg-amber-500 text-white dark:text-slate-950 dark:hover:bg-amber-400",
    rose: "bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 text-white dark:text-slate-950 dark:hover:bg-rose-400"
  };

  const badgeColors = {
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
    emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
    indigo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300",
    rose: "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
  };

  return (
    <div className="flex flex-col h-[520px] bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
      {/* Coach Chat Header */}
      <div className="px-4 py-3 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`p-1.5 rounded-md ${badgeColors[themeColor]}`}>
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">{coachName} Chat</h4>
            <div className="text-[10px] text-slate-400 font-medium">Empowered by Gemini AI</div>
          </div>
        </div>
        <button
          id={`reset-chat-${section}`}
          onClick={cleanChat}
          className="p-1 px-2.5 rounded text-[10px] text-slate-400 hover:text-rose-500 dark:hover:text-rose-405 border border-slate-200 dark:border-slate-800 flex items-center gap-1 transition-all"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      {/* Messages scroll area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin dark:bg-slate-900/40">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role !== "user" && (
              <div className="w-6.5 h-6.5 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-slate-600 dark:text-slate-400">
                AI
              </div>
            )}
            <div className={`max-w-[85%] px-3.5 py-2.5 rounded-xl shadow-xs ${
              m.role === "user"
                ? "bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 rounded-tr-xs"
                : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-805 dark:text-slate-200 rounded-tl-xs"
            }`}>
              <div className="text-xs leading-relaxed whitespace-pre-wrap font-sans">
                {m.text}
              </div>
              <div className="text-[8px] mt-1 text-right opacity-50 flex items-center justify-end gap-0.5 font-mono">
                <Clock className="w-2 h-2" />
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-6.5 h-6.5 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin text-slate-500" />
            </div>
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 px-3.5 py-2.5 rounded-xl text-slate-400 text-[11px] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 animate-pulse text-amber-500" />
              <span>Analyzing profile context...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-450 text-[10px]">
            {error}
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Suggestion prompt presets pill row */}
      {messages.length < 3 && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-wrap gap-1.5">
          {currentPresets.map((p, i) => (
            <button
              key={i}
              id={`preset-${section}-${i}`}
              onClick={() => handleSend(p)}
              className="text-[10px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-left transition-all max-w-full truncate"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Prompt input container */}
      <div className="p-3 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className={`p-1 rounded-lg border bg-slate-50 dark:bg-slate-900 flex items-center transition-all ${borderColors[themeColor]}`}>
          <input
            id={`coach-chat-input-${section}`}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend(input);
              }
            }}
            placeholder={placeholder || `Ask Coach suggestions...`}
            className="flex-1 bg-transparent px-2.5 outline-none text-xs text-slate-850 dark:text-slate-100 min-h-[32px] placeholder-slate-450 font-sans"
          />
          <button
            id={`coach-chat-send-${section}`}
            onClick={() => handleSend(input)}
            disabled={!input.trim() || isGenerating}
            className={`p-2 rounded-md ${btnBgColors[themeColor]} disabled:opacity-40 disabled:cursor-not-allowed transition-all`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
