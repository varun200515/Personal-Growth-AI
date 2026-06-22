import React, { useState } from "react";
import { 
  Sparkles, 
  TrendingUp, 
  Briefcase, 
  Heart, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle, 
  Activity, 
  ShieldCheck, 
  Flame,
  X
} from "lucide-react";

interface HomepageProps {
  onLoginClick: () => void;
  onSignUpClick: () => void;
  theme: string;
  toggleTheme: () => void;
}

export default function Homepage({ onLoginClick, onSignUpClick, theme, toggleTheme }: HomepageProps) {
  const [showHelpModal, setShowHelpModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      
      {/* 1. TOP NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo element */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center text-lg shadow-md font-bold">
              🚀
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-800 dark:text-white leading-none flex items-center gap-1.5">
                Personal Growth AI
              </h1>
              <span className="text-[10px] text-amber-600 dark:text-amber-500 font-medium tracking-wide font-mono">Continuous Multi-Coach</span>
            </div>
          </div>

          {/* Right Header Navigation controls */}
          <div className="flex items-center gap-2 sm:gap-4 text-xs font-semibold">
            
            <button
              id="nav-help"
              onClick={() => setShowHelpModal(true)}
              className="flex items-center gap-1 px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-amber-500" />
              <span>Help</span>
            </button>

            <button
              id="nav-login"
              onClick={onLoginClick}
              className="px-3.5 py-2 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
            >
              Login
            </button>

            <button
              id="nav-signup"
              onClick={onSignUpClick}
              className="px-4 py-2 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 rounded-lg shadow-md hover:scale-[1.02] transition-transform active:scale-95"
            >
              Sign Up
            </button>

            {/* Quick darkmode toggle inside navbar */}
            <button
              id="nav-theme-toggle"
              onClick={toggleTheme}
              className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>

          </div>

        </div>
      </header>

      {/* 2. HERO ANCHOR VIEWPORT */}
      <section className="relative px-6 py-16 sm:py-24 max-w-7xl mx-auto text-center space-y-6">
        
        {/* Glowing visual accent pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-xs font-semibold uppercase tracking-wider animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          The Ultimate Personal Accelerator
        </div>

        <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-tight max-w-4xl mx-auto">
          Take Absolute Control of Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">Career, Finances, & Health</span>
        </h2>

        <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Plot dynamic standard skill paths, grade your resume keyword matches, set itemized budgets with compound gold trackers, and scan meals for live calorie diagnostics.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={onSignUpClick}
            className="w-full sm:w-auto px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-xl shadow-lg hover:bg-amber-400 flex items-center justify-center gap-2 group transition-all"
          >
            <span>Begin Free Journey Now</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => setShowHelpModal(true)}
            className="w-full sm:w-auto px-6 py-3 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold rounded-xl text-xs transition-colors"
          >
            Learn How It Works 💡
          </button>
        </div>

        {/* Dynamic Streak teaser visual row */}
        <div className="flex items-center justify-center gap-4 text-xs font-mono text-slate-400 pt-6">
          <div className="flex items-center gap-1 text-orange-500 bg-orange-500/5 px-2.5 py-1 rounded-full border border-orange-500/10">
            <Flame className="w-4 h-4 fill-current" />
            <span>Adherence Streaks Activated</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1 text-emerald-500 bg-emerald-500/5 px-2.5 py-1 rounded-full border border-emerald-500/10">
            <ShieldCheck className="w-4 h-4" />
            <span>MongoDB Compass Fallback Synced</span>
          </div>
        </div>

      </section>

      {/* 3. FOUR SPECIALIZED CORE MENTOR FIELDS DISPLAY */}
      <section className="px-6 py-12 max-w-7xl mx-auto">
        <div className="text-center space-y-2 mb-12">
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">Four Coaches, One Integrated Workspace</h3>
          <p className="text-xs sm:text-sm text-slate-450 dark:text-slate-400">Eliminate stress with highly coordinated lifestyle audit fields.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Personal Mentor AI */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs hover:border-amber-500/30 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base leading-tight">💬 AI Personal Mentor</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Aggregates your overall metrics. Offers macro physical wellness logs and high-potential habit guidance from a single chat thread.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-indigo-500 flex items-center justify-between">
              <span>Overall Score Matrix</span>
              <span>Available 🟢</span>
            </div>
          </div>

          {/* Card 2: Personal Finance Coach */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs hover:border-emerald-500/30 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base leading-tight">💵 Finance Coach</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Log itemized daily expenses, tag non-essential Cinema & Fastfood spending leaks, track Gold/Stocks assets, and audit due EMIs.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-emerald-500 flex items-center justify-between">
              <span>Savings Ratio Tracker</span>
              <span>Available 🟢</span>
            </div>
          </div>

          {/* Card 3: Skills & Resume Builder */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs hover:border-amber-500/30 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base leading-tight">💼 Skills & Resume Builder</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Autoclose alignment gaps against top tech specs, optimize ATS keyword density, compile plain-text resumes, and build skill schedules.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-amber-500 flex items-center justify-between">
              <span>Schedule Scheduler</span>
              <span>Available 🟢</span>
            </div>
          </div>

          {/* Card 4: Diet & Physical Coach */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs hover:border-rose-500/30 transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base leading-tight">🍏 Diet & Workout Coach</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Upload pictures of dishes for instant calorie, protein, and micronutrient diagnostics. Log water intake, weight changes, and cardio loops.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-rose-500 flex items-center justify-between">
              <span>Dishes Scanner</span>
              <span>Available 🟢</span>
            </div>
          </div>

        </div>
      </section>

      {/* 4. DETAILS SECTION: HOW IT WORKS & WHY IMPORTANT */}
      <section className="px-6 py-16 bg-slate-100 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-850 transition-colors">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-6">
            <span className="text-[11px] font-mono uppercase bg-amber-500/10 px-2.5 py-1 rounded text-amber-500 tracking-wider">How This Website Fuels Growth</span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Structured Accountability System</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Achieving lifelong advancement is hard when metrics are chaotic. Most planners fail because they separate career gains from physical fitness or financial health. 
              Personal Growth AI resolves this by binding all three pillars!
            </p>

            <div className="space-y-4">
              <div className="flex gap-3 text-xs sm:text-sm">
                <CheckCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div>
                  <strong>Biometric Stat Calibration:</strong> All models customize diet, budget, and learning bounds specifically to your registered name, age, height, and currency.
                </div>
              </div>
              <div className="flex gap-3 text-xs sm:text-sm">
                <CheckCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div>
                  <strong>Local Fallback Autonomy:</strong> Active databases are fully redundant. If external system pipelines lag, the workspace gracefully shifts to offline states.
                </div>
              </div>
              <div className="flex gap-3 text-xs sm:text-sm">
                <CheckCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div>
                  <strong>Continuous Streak Incentives:</strong> Strengthen habits in multiple fields simultaneously using persistent day-counters inside each coach’s room.
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Steps Card */}
          <div className="p-6 sm:p-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg space-y-6">
            <h4 className="font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-3">The 3-Step Success Loop</h4>
            
            <div className="space-y-4 text-xs">
              
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-amber-500 flex items-center justify-center font-mono font-bold">1</div>
                <div>
                  <h5 className="font-bold mb-0.5">Register Profile Details</h5>
                  <p className="text-slate-450">Input your primary skills, targeted job title, and daily financial thresholds during sign up.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-amber-500 flex items-center justify-center font-mono font-bold">2</div>
                <div>
                  <h5 className="font-bold mb-0.5">Consult AI Co-Mentors & Generate Schedules</h5>
                  <p className="text-slate-450">Chat contextually, plot exact day-by-day study calendars for any skill, and upload food plates for macro checks.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-amber-500 flex items-center justify-center font-mono font-bold">3</div>
                <div>
                  <h5 className="font-bold mb-0.5">Validate Active Streaks & Boost Score</h5>
                  <p className="text-slate-450">Log effort milestones daily. Watch your unified AI Mentor performance ratings rise!</p>
                </div>
              </div>

            </div>

            <button
              onClick={onSignUpClick}
              className="w-full py-2.5 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-bold rounded-xl text-center text-xs"
            >
              Start Generating My Career Schedule
            </button>
          </div>

        </div>
      </section>

      {/* 5. FLOATING HELP DIALOG OVERLAY MODAL */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto font-sans text-xs">
            
            {/* Close button */}
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute right-4 top-4 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Content header */}
            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">
              <HelpCircle className="w-6 h-6 text-amber-500" />
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">Personal Growth AI Assistance Portal</h3>
                <span className="text-[10px] text-slate-400 font-mono">Operations and standard guidance handbook</span>
              </div>
            </div>

            <div className="space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed text-[11px] sm:text-xs">
              
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] mb-1">🔑 Access Credentials</h4>
                <p>
                  To explore the workspace instantly without creating a profile, you can log in using the fallback demo credentials:
                  <strong className="bg-slate-100 dark:bg-slate-950 border px-1.5 py-0.5 rounded ml-1 font-mono text-amber-500">Username: demo</strong> and 
                  <strong className="bg-slate-100 dark:bg-slate-950 border px-1.5 py-0.5 rounded ml-1 font-mono text-amber-500">Password: demo</strong>.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] mb-1">💼 1. Skills & New Skill Schedules</h4>
                <p>
                  Within the the <strong>Skills & Resume Builder</strong>, navigate to the <strong>📌 Career Learn Path</strong>. 
                  Use our interactive planner to specify a skill (e.g. "React Hooks") and type how many days you want to learn it. 
                  It will instantly build a custom schedule containing topics, subtopics, and daily hours!
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] mb-1">💵 2. Expense & Financial Logging</h4>
                <p>
                  Set your currency and daily budget limit during sign-up. Tag non-essentials to instantly measure your 
                  <strong> Savings Ratio Percentage</strong> and request an AI Audit Report from our specialized financial mentor.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] mb-1">🍏 3. Dish Scans & Diet Coach</h4>
                <p>
                  Upload food dishes, vegetables or meals. The photo scanner assesses calorie values, protein macros, and 
                  suggests physical cardio routines based on your age and BMI.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[10px] mb-1">🔥 4. Daily Habit Streaks</h4>
                <p>
                  Logging activities increments your consecutive day count. Be sure to check-in inside the Finance, Career, and Health pages 
                  to retain your streak flames!
                </p>
              </div>

              <div className="p-3.5 bg-amber-500/10 text-amber-800 dark:text-amber-300 rounded-xl font-medium mt-6">
                <strong>💡 Tip:</strong> You can edit your target job title, biometric height, or daily budget currency anytime under the <strong>👤 Account Information</strong> menu.
              </div>

            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2.5 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-bold rounded-xl"
              >
                Okay, Understood
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="py-8 text-center text-[11px] text-slate-400 border-t border-slate-200 dark:border-slate-900 max-w-7xl mx-auto">
        <p>© 2026 Personal Growth AI Workspace. Designed for continuous self-evolution.</p>
      </footer>

    </div>
  );
}
