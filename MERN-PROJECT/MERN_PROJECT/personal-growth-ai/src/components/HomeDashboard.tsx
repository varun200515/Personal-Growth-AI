import React, { useState, useRef } from "react";
import { 
  Send, 
  Sparkles, 
  TrendingUp, 
  Briefcase, 
  Heart, 
  User, 
  AlertCircle, 
  Clock,
  Loader2,
  Paperclip,
  Image as ImageIcon
} from "lucide-react";
import { UserProfile, ChatMessage } from "../types";

interface HomeDashboardProps {
  profile: UserProfile;
  onNavigate: (tab: string) => void;
}

export default function HomeDashboard({ profile, onNavigate }: HomeDashboardProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick prompt presets
  const suggestions = [
    {
      label: "Evaluate My Savings Potential",
      text: "Analyze my registered profile and recommend a solid saving plan, warning me of potential unnecessary spend lists.",
      icon: TrendingUp,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      label: "Find My Next Skill Upgrade",
      text: "Based on my skills list, what specific standard concepts or tech tools should I learn next to maximize my employment potential?",
      icon: Briefcase,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Calculate My Health & Activity Balance",
      text: "Review my age, height and weight. Recommend a tailored daily exercise routine and list any weight levels hazards I should track.",
      icon: Heart,
      color: "text-rose-500 bg-rose-50 dark:bg-rose-950/30",
    },
    {
      label: "Personal Development Advice",
      text: "Give me 3 daily micro-habits that will help accelerate both my financial control and software career growth.",
      icon: Sparkles,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
    }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    setError(null);
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsGenerating(true);

    // Scroll to bottom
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
          profile: profile
        })
      });

      if (!response.ok) {
        throw new Error("Failed to receive feedback from Gemini API.");
      }

      const data = await response.json();
      
      const replyMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, replyMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected issue occurred while chatting.");
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {messages.length === 0 ? (
        // Claude-like welcoming home layout
        <div className="flex-1 flex flex-col justify-center max-w-3xl mx-auto w-full px-6 py-12">
          
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 mb-4 animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              Empowered Personal Growth Companion
            </div>
            <h1 className="text-4xl md:text-5xl font-sans font-semibold tracking-tight mb-3 text-slate-800 dark:text-slate-100">
              Good day, <span className="text-amber-500">{profile.name}</span>
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-sans">
              How can your Personal growth AI mentor guide you today?
            </p>
          </div>

          {/* Preset trigger grid of 4 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {suggestions.map((item, idx) => (
              <button
                key={idx}
                id={`suggestion-${idx}`}
                onClick={() => handleSend(item.text)}
                className="flex flex-col items-start p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left hover:border-amber-500/40 hover:shadow-sm transition-all duration-200 group"
              >
                <div className={`p-2.5 rounded-lg mb-4.5 ${item.color} group-hover:scale-105 transition-transform duration-200`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200 mb-1">
                  {item.label}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2">
                  {item.text}
                </p>
              </button>
            ))}
          </div>

          {/* Quick-links tabs shortcuts */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10 text-xs text-slate-400">
            <span>Specialized Rooms:</span>
            <button 
              id="goto-budget-shortcut"
              onClick={() => onNavigate("expenses")} 
              className="px-2.5 py-1 rounded-md bg-slate-150 hover:bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              💵 Personal Finance Coach
            </button>
            <button 
              id="goto-careers-shortcut"
              onClick={() => onNavigate("career")} 
              className="px-2.5 py-1 rounded-md bg-slate-150 hover:bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              💼 Skills & Resume Builder
            </button>
            <button 
              id="goto-diet-shortcut"
              onClick={() => onNavigate("diet")} 
              className="px-2.5 py-1 rounded-md bg-slate-150 hover:bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              🍏 Food & Health Scan
            </button>
          </div>

          {/* Bottom Chat Bar input container */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm p-2 flex flex-col focus-within:ring-2 focus-within:ring-amber-500/30 transition-all">
            <textarea
              id="home-prompt-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
              placeholder={`Ask anything or drag your resume topic details here...`}
              className="w-full bg-transparent px-4 py-3 outline-none border-none text-sm resize-none text-slate-800 dark:text-slate-100 min-h-[60px] placeholder-slate-400"
            />
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2 px-3">
              <div className="flex items-center gap-1.5 text-slate-400">
                <button
                  id="home-attach-media"
                  className="p-1.5 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors"
                  title="Attach screenshot or custom note content"
                  onClick={() => alert("To use specialized files (e.g. food photos & resumes) please use the specialized sidebar pages directly!")}
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">
                  {profile.country || "Global"}
                </span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded hidden sm:inline">
                  Daily Budget: ${profile.registeredDailyBudget}
                </span>
              </div>
              <button
                id="home-send-btn"
                onClick={() => handleSend(input)}
                disabled={!input.trim()}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1"
              >
                <span>Send to Mentor</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
        </div>
      ) : (
        // Chat mode (active conversation viewport)
        <div className="flex-1 flex flex-col h-screen max-w-4xl w-full mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                AI Growth Mentor Conversation
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs">
                Contextual Mode
              </span>
            </div>
            <button
              id="clear-chat-thread"
              onClick={() => setMessages([])}
              className="text-xs text-slate-400 hover:text-rose-500 transition-colors font-medium border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md"
            >
              Restart Session
            </button>
          </div>

          {/* Scrollable messages panel */}
          <div className="flex-1 overflow-y-auto space-y-5 pr-2 mb-4 scrollbar-thin">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role !== "user" && (
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    AI
                  </div>
                )}
                <div className={`max-w-[82%] px-4.5 py-3 rounded-xl ${
                  message.role === "user" 
                    ? "bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-sans shadow-sm"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-xs"
                }`}>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {message.text}
                  </div>
                  <div className="text-[9px] mt-2 text-right opacity-50 flex items-center justify-end gap-1 font-mono">
                    <Clock className="w-2.5 h-2.5" />
                    {message.timestamp}
                  </div>
                </div>
                {message.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    Me
                  </div>
                )}
              </div>
            ))}
            
            {isGenerating && (
              <div className="flex gap-3.5 justify-start">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center flex-shrink-0">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 text-xs tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500" />
                    <span>Personal Growth AI is generating recommendations...</span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Simple input bar for chatting */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-1.5 flex focus-within:ring-2 focus-within:ring-amber-500/30 transition-all">
            <input
              id="active-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
              placeholder="Ask for suggestions, savings ideas, or diet steps..."
              className="flex-1 bg-transparent px-3 outline-none text-sm text-slate-800 dark:text-slate-100"
            />
            <button
              id="active-chat-send"
              onClick={() => handleSend(input)}
              disabled={!input.trim() || isGenerating}
              className="p-2 rounded-lg bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
