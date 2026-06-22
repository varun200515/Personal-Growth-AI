import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Search, 
  FileText, 
  Award, 
  Milestone, 
  Dribbble, 
  Briefcase, 
  Loader2, 
  Check,
  ChevronRight,
  TrendingUp,
  Building,
  Target
} from "lucide-react";
import { UserProfile, AtsResult, RoadmapResult } from "../types";
import AiCoachChat from "./AiCoachChat";

interface CareerEngineProps {
  profile: UserProfile;
  username: string;
}

export default function CareerEngine({ profile, username }: CareerEngineProps) {
  // Local storage cache partitioned by username
  const [targetRole, setTargetRole] = useState(() => localStorage.getItem(`pg_${username}_target_role`) || "Senior Software Engineer");
  const [targetCompany, setTargetCompany] = useState(() => localStorage.getItem(`pg_${username}_target_company`) || "Google");
  const [companyExpectedSkills, setCompanyExpectedSkills] = useState(
    () => localStorage.getItem(`pg_${username}_company_expected_skills`) || "React, TypeScript, System Design, Algorithms, Cloud Architecture"
  );
  
  // Resume paste state
  const [pastedResume, setPastedResume] = useState(() => localStorage.getItem(`pg_${username}_pasted_resume`) || "");

  // Results state
  const [atsResult, setAtsResult] = useState<AtsResult | null>(() => {
    const saved = localStorage.getItem(`pg_${username}_ats_result`);
    return saved ? JSON.parse(saved) : null;
  });

  const [roadmapResult, setRoadmapResult] = useState<RoadmapResult | null>(() => {
    const saved = localStorage.getItem(`pg_${username}_roadmap_result`);
    return saved ? JSON.parse(saved) : null;
  });

  // New states for custom skill day-based schedule planning
  const [roadmapViewMode, setRoadmapViewMode] = useState<"role" | "skill">("role");
  const [skillNameInput, setSkillNameInput] = useState("");
  const [skillDetails, setSkillDetails] = useState("");
  const [skillDaysToLearn, setSkillDaysToLearn] = useState("5");
  const [skillPlanningStep, setSkillPlanningStep] = useState<"input" | "days" | "schedule">("input");
  const [skillScheduleResult, setSkillScheduleResult] = useState<any>(() => {
    const saved = localStorage.getItem(`pg_${username}_skill_schedule_result`);
    return saved ? JSON.parse(saved) : null;
  });
  const [buildingSkillSchedule, setBuildingSkillSchedule] = useState(false);
  const [skillScheduleError, setSkillScheduleError] = useState<string | null>(null);

  useEffect(() => {
    if (skillScheduleResult) {
      localStorage.setItem(`pg_${username}_skill_schedule_result`, JSON.stringify(skillScheduleResult));
    }
  }, [username, skillScheduleResult]);

  // Handle building dynamic day-based learning schedule
  const handleGenerateSkillSchedule = async () => {
    if (!skillNameInput.trim()) {
      setSkillScheduleError("Please specify a skill name first!");
      return;
    }
    setBuildingSkillSchedule(true);
    setSkillScheduleError(null);
    try {
      const response = await fetch("/api/career/skill-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillName: skillNameInput,
          daysToLearn: parseInt(skillDaysToLearn) || 5,
          additionalDetails: skillDetails
        })
      });

      if (!response.ok) {
        throw new Error("Could not contact curriculum coordinator database.");
      }
      const data = await response.json();
      setSkillScheduleResult(data);
      setSkillPlanningStep("schedule");
    } catch (err: any) {
      console.error(err);
      setSkillScheduleError(err.message || "Failed to generate skill schedule.");
    } finally {
      setBuildingSkillSchedule(false);
    }
  };

  // Loaders
  const [scoring, setScoring] = useState(false);
  const [buildingRoadmap, setBuildingRoadmap] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  // Active Sub-Tab
  const [activeSubTab, setActiveSubTab] = useState<"builder" | "ats" | "roadmap" | "coach">("builder");

  useEffect(() => {
    localStorage.setItem(`pg_${username}_target_role`, targetRole);
    localStorage.setItem(`pg_${username}_target_company`, targetCompany);
    localStorage.setItem(`pg_${username}_company_expected_skills`, companyExpectedSkills);
    localStorage.setItem(`pg_${username}_pasted_resume`, pastedResume);
  }, [username, targetRole, targetCompany, companyExpectedSkills, pastedResume]);

  useEffect(() => {
    if (atsResult) localStorage.setItem(`pg_${username}_ats_result`, JSON.stringify(atsResult));
  }, [username, atsResult]);

  useEffect(() => {
    if (roadmapResult) localStorage.setItem(`pg_${username}_roadmap_result`, JSON.stringify(roadmapResult));
  }, [username, roadmapResult]);

  // Target Companies list
  const companyPresets = ["Google", "Meta", "Microsoft", "Netflix", "Amazon", "SpaceX", "Fast Growing Startup"];

  // Run ATS Optimization
  const handleRunAtsScoring = async () => {
    if (!pastedResume.trim()) {
      setScoreError("Please paste your resume content first!");
      return;
    }
    setScoring(true);
    setScoreError(null);
    try {
      const response = await fetch("/api/career/ats-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: pastedResume,
          targetRole,
          targetCompany,
          companyExpectedSkills
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact the ATS grading engine.");
      }
      const data = await response.json();
      setAtsResult(data);
    } catch (err: any) {
      console.error(err);
      setScoreError(err.message || "Failed to analyze resume.");
    } finally {
      setScoring(false);
    }
  };

  // Run Roadmap Builder
  const handleGenerateRoadmap = async () => {
    setBuildingRoadmap(true);
    setRoadmapError(null);
    try {
      const response = await fetch("/api/career/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: profile.skills,
          targetRole,
          targetCompany,
          companyExpectedSkills
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contacts career strategists database.");
      }
      const data = await response.json();
      setRoadmapResult(data);
    } catch (err: any) {
      console.error(err);
      setRoadmapError(err.message || "Failed to generate roadmap.");
    } finally {
      setBuildingRoadmap(false);
    }
  };

  // Trigger Autogenerating mock resume text in the box based on profile
  const handleAutoLoadResumeFromProfile = () => {
    const generated = `NAME: ${profile.name}
EMAIL: ${profile.email}
PHONE: ${profile.countryCode} ${profile.phoneNumber}
ADDRESS: ${profile.address}, ${profile.country}

SUMMARY:
Motivated technical professional eager to excel as an intermediate-to-advanced engineer. Possesses a strong analytical mindset combined with continuous high-growth metrics. 

SKILLS:
${profile.skills || "Add your skills in registration state or settings top bar!"}

EXPERIENCE:
Software Associate / Growth Practitioner (2024 - Present)
- Developed responsive web layouts and client side states using visual paradigms.
- Optimized microservices workflows and reduced query latencies incrementally.
- Built interactive telemetry logs and data persistent local frames.

EDUCATION:
Bachelor of Computer Science / Engineering Analytics
Graduated: 2023 | GPA 3.7`;
    
    setPastedResume(generated);
  };

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            💼 Career & Resume Engine
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Align skills with top tech specifications, audit ATS resume matches, and plot your professional learning roadmaps.
          </p>
        </div>
              {/* Toggle navigation bar */}
        <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-lg inline-flex flex-wrap gap-1 text-xs">
          <button
            id="subtab-builder"
            onClick={() => setActiveSubTab("builder")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeSubTab === "builder" 
                ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            📂 Resume Exporter
          </button>
          <button
            id="subtab-ats"
            onClick={() => setActiveSubTab("ats")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeSubTab === "ats" 
                ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            📉 ATS Match Evaluator
          </button>
          <button
            id="subtab-roadmap"
            onClick={() => setActiveSubTab("roadmap")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeSubTab === "roadmap" 
                ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            📌 Career Learn Path
          </button>
          <button
            id="subtab-coach"
            onClick={() => setActiveSubTab("coach")}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeSubTab === "coach" 
                ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            💬 Career Coach AI Chat
          </button>
        </div>
      </div>

      {/* Target Role & Expectation Controls */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-250 mb-3 flex items-center gap-1.5">
          <Target className="w-4 h-4 text-amber-500" />
          Specify Your Ultimate Job Target
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Target Job Title / Role</label>
            <input
              id="target-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Destination Company</label>
            <select
              id="target-company-select"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-800 dark:text-slate-100 font-medium"
            >
              {companyPresets.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Company Expected Core Skills</label>
            <input
              id="company-skills-input"
              type="text"
              value={companyExpectedSkills}
              onChange={(e) => setCompanyExpectedSkills(e.target.value)}
              className="w-full p-2.5 rounded bg-slate-5.5 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-800 dark:text-slate-100 placeholder-slate-400"
            />
          </div>
        </div>
      </div>

      {/* SUB-TAB PANELS */}

      {/* 1. DYNAMIC RESUME EXPORTER */}
      {activeSubTab === "builder" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between">
              <span>Your Current Growth Profile</span>
              <button 
                id="auto-generate-resume-text"
                onClick={handleAutoLoadResumeFromProfile}
                className="text-xs text-amber-500 hover:text-amber-400 transition-colors"
              >
                Auto-generate Resume draft based on Profile ⚡
              </button>
            </h3>
            <div className="space-y-3.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded border border-slate-100 dark:border-slate-800 space-y-1.5 font-sans">
                <div><strong>Full Name:</strong> {profile.name}</div>
                <div><strong>My Email Address:</strong> {profile.email}</div>
                <div><strong>Phone Number:</strong> {profile.countryCode} {profile.phoneNumber}</div>
                <div><strong>Residential Address:</strong> {profile.address}</div>
                <div><strong>Skills Set Logged:</strong> <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded text-[10px] sm:text-xs">{profile.skills || "No skills listed yet!"}</span></div>
              </div>
              <p className="text-xs text-slate-400">
                This data was filled in when you created your account. Our algorithm uses this details to generate a resume tailored specifically to the expectations of <strong>{targetCompany}</strong>.
              </p>
            </div>
          </div>

          {/* Styled Exporter Display Card */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Dynamic Resume PDF Preview (Tailored for {targetCompany})</h3>
              <button 
                id="export-txt-btn"
                onClick={() => {
                  const blob = new Blob([pastedResume], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `${profile.name.replace(/\s+/g, "_")}_Tailored_Resume.txt`;
                  link.click();
                }}
                disabled={!pastedResume}
                className="px-2.5 py-1 text-xs border border-slate-320 dark:border-slate-800 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950"
              >
                Export Plain Text 📥
              </button>
            </div>

            <div className="p-6 bg-white border border-slate-300 text-slate-900 font-serif min-h-[400px] rounded-lg shadow-inner text-xs space-y-4">
              <div className="text-center border-b border-black pb-3">
                <h2 className="text-lg font-bold tracking-wide uppercase">{profile.name}</h2>
                <div className="text-[10px] mt-1 italic font-sans text-slate-500">
                  {profile.email} | {profile.phoneNumber} | {profile.address}, {profile.country}
                </div>
              </div>

              <div>
                <h4 className="font-bold tracking-wide uppercase border-b border-slate-200 pb-0.5 text-[11px] mb-1.5">Employment Target</h4>
                <p className="leading-relaxed text-[11px]">
                  Seeking to secure the position of <strong>{targetRole}</strong> at <strong>{targetCompany}</strong>. Fully aligning my primary skills with {targetCompany}'s strict core requirements in {companyExpectedSkills}.
                </p>
              </div>

              <div>
                <h4 className="font-bold tracking-wide uppercase border-b border-slate-200 pb-0.5 text-[11px] mb-1.5">Acquired Skills Matrix</h4>
                <div className="flex flex-wrap gap-1">
                  {profile.skills.split(",").map((s, idx) => (
                    <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded font-mono text-[9px] text-slate-700">
                      {s.trim()}
                    </span>
                  ))}
                  {companyExpectedSkills.split(",").map((s, idx) => (
                    <span key={idx} className="bg-amber-50 border border-amber-200/50 px-2 py-0.5 rounded font-mono text-[9px] text-amber-700">
                      Matching expectation: {s.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold tracking-wide uppercase border-b border-slate-200 pb-0.5 text-[11px] mb-1.5">Notable Milestones & Growth Experience</h4>
                <ul className="list-disc pl-4 space-y-1.5 text-[10.5px]">
                  <li>Proactively designed the core data engines for <strong>{profile.skills.split(",")[0] || "Backend development"}</strong> models.</li>
                  <li>Configured persistent system-wide memory logs reducing local memory allocations.</li>
                  <li>Partnered in cross-functional agile sprints optimizing high impact products.</li>
                </ul>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-300">
                <p className="text-[10px] text-slate-400 italic text-center font-sans">
                  Dynamically synchronized with your Personal Growth AI. Keep learning new skills to expand this sheet!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ATS MATCH EVALUATOR */}
      {activeSubTab === "ats" && (
        <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between">
              <span>Grade Your Existing Resume Text</span>
              <button 
                id="paste-profile-into-box"
                onClick={handleAutoLoadResumeFromProfile}
                className="text-xs text-amber-500 hover:text-amber-400"
              >
                Paste Profile details Into Drawer
              </button>
            </h3>

            <textarea
              id="resume-pasted-input"
              rows={8}
              value={pastedResume}
              onChange={(e) => setPastedResume(e.target.value)}
              placeholder="Paste your full text resume here (include background, summary, work history, education list)..."
              className="w-full p-3 font-mono text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-700 dark:text-slate-300"
            />

            {scoreError && (
              <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 p-2 rounded">
                {scoreError}
              </div>
            )}

            <div className="flex justify-between items-center">
              <p className="text-[11px] text-slate-400">
                Our parser runs parsing algorithms to match against current specifications for <strong>{targetCompany} ({targetRole})</strong>.
              </p>
              <button
                id="run-ats-score-btn"
                onClick={handleRunAtsScoring}
                disabled={scoring || !pastedResume.trim()}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {scoring ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Score My Resume & Keyword Matching</span>
              </button>
            </div>
          </div>

          {/* ATS Analyzer Result UI */}
          {atsResult && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-150 dark:border-slate-850 pb-4">
                <div className="flex items-center gap-3">
                  {/* Circle Score representation */}
                  <div className="w-16 h-16 rounded-full border-4 border-amber-500 flex items-center justify-center font-mono font-bold text-xl text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/25">
                    {atsResult.atsScore}%
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Target Company Keyword Match Rating</h3>
                    <p className="text-xs text-slate-400">Verdict: <strong className="text-slate-700 dark:text-slate-200">{atsResult.verdict}</strong></p>
                  </div>
                </div>
                <div className="text-xs max-w-sm text-slate-400 leading-relaxed italic border-l-4 border-amber-500 pl-3">
                  "{atsResult.tailoringSuggestions}"
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Strengths list */}
                <div className="space-y-2">
                  <h4 className="font-bold text-emerald-500 uppercase tracking-widest text-[10px]">Identified Compatibility Strengths</h4>
                  <ul className="space-y-1">
                    {atsResult.keyStrengths?.map((s, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-355">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Gaps / Weaknesses */}
                <div className="space-y-2">
                  <h4 className="font-bold text-rose-500 uppercase tracking-widest text-[10px]">Resume Keywords & Formatting Gaps</h4>
                  <ul className="space-y-1">
                    {atsResult.gaps?.map((g, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-355">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0" />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actionable Tailored Suggestions */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <h4 className="font-bold text-amber-500 uppercase tracking-widest text-[10px]">Tailored Actionable Bullet points To Overwrite</h4>
                <div className="space-y-2.5">
                  {atsResult.suggestedBulletPoints?.map((bullet, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950 rounded border border-slate-100 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      "{bullet}"
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. CAREER PATHWAYS ROADMAP */}
      {activeSubTab === "roadmap" && (
        <div className="space-y-6">
          {/* Sub-tab selection indicator row */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 pb-2.5 gap-4">
            <button
              id="roadmap-subtab-role"
              onClick={() => setRoadmapViewMode("role")}
              className={`pb-1.5 text-xs font-semibold px-2 transition-all border-b-2 ${
                roadmapViewMode === "role"
                  ? "border-amber-500 text-amber-500 font-bold"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              🗺️ Target Job Roadmap
            </button>
            <button
              id="roadmap-subtab-skill"
              onClick={() => setRoadmapViewMode("skill")}
              className={`pb-1.5 text-xs font-semibold px-2 transition-all border-b-2 ${
                roadmapViewMode === "skill"
                  ? "border-amber-500 text-amber-500 font-bold"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              ⏱️ New Skill Day Planner
            </button>
          </div>

          {roadmapViewMode === "skill" ? (
            /* DYNAMIC NEW SKILL SCHEDULE PLATFORM */
            <div className="space-y-6 animate-fade-in">
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
                  <span className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs">⏰</span>
                  <span>Interactive Day-Based Skill Scheduler</span>
                </div>
                <p className="text-xs text-slate-400">
                  Tell us a new skill or custom technical topic you want to learn. Our co-planner asks you the target duration in days, and prepares an exact calendar schedule!
                </p>

                {skillPlanningStep === "input" && (
                  <div className="space-y-4 pt-1 animate-fade-in">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider">What new skill or technology do you want to learn?</label>
                      <input
                        id="skill-scheduler-name-input"
                        type="text"
                        placeholder="e.g. React custom hooks, Docker setup, Git tags, Redux state"
                        value={skillNameInput}
                        onChange={(e) => setSkillNameInput(e.target.value)}
                        className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 outline-none text-slate-850 dark:text-slate-100 placeholder-slate-400 text-xs focus:border-amber-500 font-semibold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider">Starting level or specific use-cases (Optional)</label>
                      <textarea
                        id="skill-scheduler-details-input"
                        rows={2}
                        placeholder="e.g. I am a beginner. Provide a schedule for active practice."
                        value={skillDetails}
                        onChange={(e) => setSkillDetails(e.target.value)}
                        className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 text-xs"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        id="skill-scheduler-btn-step1"
                        onClick={() => {
                          if (!skillNameInput.trim()) {
                            alert("Please specify a target skill name!");
                            return;
                          }
                          setSkillPlanningStep("days");
                        }}
                        className="px-4 py-2 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-amber-400 font-bold rounded-xl text-xs transition-colors"
                      >
                        Next: Define Days Limit ➡️
                      </button>
                    </div>
                  </div>
                )}

                {skillPlanningStep === "days" && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4 animate-fade-in">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      🚀 Awesome! Let's schedule study guidelines for <strong className="text-amber-500">"{skillNameInput}"</strong>. 
                      In how many days do you want to learn this skill? 
                    </p>
                    <div className="flex items-center gap-3">
                      <label id="lbl-days" className="text-xs font-mono whitespace-nowrap text-slate-400 uppercase">Input Days Count:</label>
                      <input
                        id="skill-scheduler-days-input"
                        type="number"
                        min="2"
                        max="30"
                        value={skillDaysToLearn}
                        onChange={(e) => setSkillDaysToLearn(e.target.value)}
                        className="w-24 p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none font-mono text-xs text-slate-850 dark:text-white font-bold"
                      />
                      <span className="text-xs text-slate-400 italic text-slate-450">(Recommended: 5 to 15 days)</span>
                    </div>
                    {skillScheduleError && (
                      <div className="text-xs text-rose-500 bg-rose-500/10 p-2 rounded border border-rose-500/20">
                        {skillScheduleError}
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                      <button
                        id="skill-scheduler-back-btn"
                        onClick={() => setSkillPlanningStep("input")}
                        className="text-xs text-slate-405 hover:text-amber-500 hover:underline font-medium"
                      >
                        ⬅️ Change Skill Name
                      </button>
                      <button
                        id="skill-scheduler-submit-btn"
                        onClick={handleGenerateSkillSchedule}
                        disabled={buildingSkillSchedule || !skillDaysToLearn}
                        className="px-4 py-1.8 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all disabled:opacity-50"
                      >
                        {buildingSkillSchedule && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Compile Study Timetable 🗓️</span>
                      </button>
                    </div>
                  </div>
                )}

                {skillPlanningStep === "schedule" && skillScheduleResult && (
                  <div className="space-y-4 pt-1 animate-fade-in">
                    <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-3">
                      <span className="text-xs text-slate-400">Current schedule loaded: <strong className="text-emerald-500 uppercase tracking-wide">ACTIVE</strong></span>
                      <button
                        id="skill-scheduler-restart-btn"
                        onClick={() => {
                          setSkillPlanningStep("input");
                          setSkillNameInput("");
                          setSkillDetails("");
                        }}
                        className="text-xs text-amber-500 hover:text-amber-400 font-bold hover:underline flex items-center gap-1"
                      >
                        Start Another Skill Schedule 🔄
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Learning Schedule Day-by-Day Results View */}
              {skillPlanningStep === "schedule" && skillScheduleResult && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* High level strategy view */}
                  <div className="p-4 bg-indigo-505/10 border border-indigo-500/20 rounded-xl space-y-2 dark:bg-indigo-950/20">
                    <span className="inline-block text-[10px] bg-indigo-500 text-white font-mono font-bold uppercase py-0.5 px-2 rounded tracking-wider">
                      Strategy Brief Block
                    </span>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed font-mono">
                      {skillScheduleResult.overallStructure}
                    </p>
                  </div>

                  {/* Day-by-day blocks list */}
                  <div className="space-y-5">
                    {skillScheduleResult.dailySchedule?.map((item: any, idx: number) => (
                      <div key={idx} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-205 dark:border-slate-800 p-5 shadow-xs space-y-3 relative overflow-hidden animate-fade-in">
                        
                        {/* Day indicator header and hour span */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 dark:border-slate-850 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6.5 h-6.5 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center text-xs font-mono font-bold">
                              {idx + 1}
                            </span>
                            <h4 className="font-bold text-slate-805 dark:text-slate-100 text-xs sm:text-sm">
                              {item.day || `Day ${idx + 1}`}
                            </h4>
                          </div>
                          
                          <div className="flex items-center gap-1 text-[10px] font-mono bg-slate-100 dark:bg-slate-950 px-2.5 py-0.5 rounded text-amber-600 dark:text-amber-400 border border-slate-200/50 dark:border-slate-850 shadow-inner">
                            <span>Study Hours: {item.timeSpent}</span>
                          </div>
                        </div>

                        {/* Focus line */}
                        <div className="text-xs font-mono font-medium text-slate-700 dark:text-slate-350 bg-slate-50 dark:bg-slate-955 p-2 rounded border-slate-100 dark:border-slate-850 border">
                          🎯 <strong>Daily Focus:</strong> {item.focus}
                        </div>

                        {/* Topics & Subtopics Grid block */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          
                          {/* Core Topics Column */}
                          <div className="p-3 bg-slate-50/50 dark:bg-slate-950/20 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-[11px]">
                            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">Topics to master</span>
                            <ul className="space-y-1 mt-2">
                              {item.topics?.map((top: string, idt: number) => (
                                <li key={idt} className="flex items-start gap-1">
                                  <span className="text-amber-500 font-extrabold select-none">•</span>
                                  <span className="text-slate-600 dark:text-slate-350 leading-relaxed">{top}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Complex Subtopics Column */}
                          <div className="p-3 bg-slate-50/50 dark:bg-slate-955/20 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-[11px]">
                            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider font-sans">Detailed Subtopics list</span>
                            <ul className="space-y-1 mt-2">
                              {item.subtopics?.map((sub: string, ids: number) => (
                                <li key={ids} className="flex items-start gap-1">
                                  <span className="text-indigo-500 font-extrabold select-none">-</span>
                                  <span className="text-slate-600 dark:text-slate-350 leading-relaxed font-mono">{sub}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                        </div>

                        {/* Practice Coding challenge exercise */}
                        {item.exercise && (
                          <div className="p-3 bg-amber-500/5 text-[11px] text-amber-800 dark:text-amber-300 rounded-xl border border-amber-500/10 leading-relaxed">
                            💡 <strong>Daily Practice Exercise Challenge:</strong> {item.exercise}
                          </div>
                        )}

                      </div>
                    ))}
                  </div>

                  {/* Curated material references list */}
                  {skillScheduleResult.resources && skillScheduleResult.resources.length > 0 && (
                    <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 animate-fade-in">
                      <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px] block mb-1">Curated Resources & Playground Modules</span>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {skillScheduleResult.resources.map((res: string, idx: number) => (
                          <li key={idx} className="leading-relaxed font-mono">{res}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Step-by-Step Learning Roadmaps Planner</h3>
            <p className="text-xs text-slate-400">
              Generate a custom learning curriculum mapping exactly what topics you should study next based on your current acquired skills in 
              <span className="bg-slate-100 dark:bg-slate-950 border px-1.5 py-0.5 rounded ml-1 font-mono">{profile.skills}</span>.
            </p>
            
            {roadmapError && (
              <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 p-2 rounded">
                {roadmapError}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-slate-400">Calculates skill gaps against {targetCompany} standards.</span>
              <button
                id="generate-roadmap-btn"
                onClick={handleGenerateRoadmap}
                disabled={buildingRoadmap}
                className="px-4 py-2 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {buildingRoadmap ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Milestone className="w-3.5 h-3.5" />
                )}
                <span>Plot Growth Pathway Roadmap</span>
              </button>
            </div>
          </div>

          {/* Interactive Roadmaps Milestones View */}
          {roadmapResult && (
            <div className="space-y-5">
              {/* Summary and Next Steps Card */}
              <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
                <span className="inline-block text-[9px] bg-amber-500 text-slate-950 font-bold uppercase py-0.5 px-2 rounded-full tracking-wider">
                  Gap Assessment Brief
                </span>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {roadmapResult.summary}
                </p>
                <div className="text-xs text-slate-600 dark:text-slate-450 border-t border-slate-200 dark:border-slate-800 pt-2">
                  <strong>Expectations Focus:</strong> {roadmapResult.expectedNextSteps}
                </div>
              </div>

              {/* Milestones expander logs */}
              <div className="relative border-l-2 border-amber-500/30 pl-5 ml-4 space-y-6">
                {roadmapResult.milestones?.map((m, idx) => (
                  <div key={idx} className="relative group">
                    {/* Circle Bullet icon */}
                    <div className="absolute -left-[30px] top-1.5 w-4 h-4 bg-amber-500 rounded-full border-2 border-white dark:border-slate-950 group-hover:scale-110 transition-transform shadow-xs" />
                    
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4.5 rounded-xl space-y-3 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm">
                          {idx + 1}. {m.title}
                        </h4>
                        <span className="text-[10px] bg-amber-100 text-amber-805 dark:bg-amber-950 dark:text-amber-400 font-bold tracking-tight px-2 py-0.5 rounded uppercase">
                          {m.timeline}
                        </span>
                      </div>

                      {/* Topics pills */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {m.topics?.map((topic, idt) => (
                          <span key={idt} className="text-[10px] bg-slate-100 dark:bg-slate-950 border px-1.5 py-0.2 rounded font-mono text-slate-600 dark:text-slate-400">
                            {topic}
                          </span>
                        ))}
                      </div>

                      {/* Action lists */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10.5px] pt-2 border-t border-slate-100 dark:border-slate-850">
                        <div>
                          <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[9px] mb-1.5">Action Challenges</span>
                          <ul className="space-y-1">
                            {m.actionItems?.map((act, ida) => (
                              <li key={ida} className="flex items-start gap-1 leading-relaxed text-slate-700 dark:text-slate-300">
                                <ChevronRight className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>{act}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[9px] mb-1.5">Curated Material & Resources</span>
                          <ul className="space-y-1">
                            {m.learningResources?.map((res, idr) => (
                              <li key={idr} className="flex items-start gap-1 leading-relaxed text-slate-600 dark:text-slate-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 flex-shrink-0" />
                                <span>{res}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recruitment Interview hacks cards */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px] block mb-1">Target Company Spec Recruiter Interview Tips</span>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {roadmapResult.jobTips?.map((tip, idx) => (
                    <li key={idx} className="leading-relaxed">{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          </div>
          )}
        </div>
      )}

      {/* 4. SKILLS & CAREER AI COACH CHAT TAB */}
      {activeSubTab === "coach" && (
        <div className="max-w-3xl mx-auto w-full">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Contextual Interview & Resume Chat
              </h2>
              <p className="text-xs text-slate-400">
                This chat is directly initialized with your registered profile details, your targeted role (<strong>{targetRole}</strong>) and destination company (<strong>{targetCompany}</strong>). Use it to ask custom optimization advice!
              </p>
            </div>
            <AiCoachChat
              profile={{
                ...profile,
                skills: profile.skills // ensures latest skills binded
              }}
              username={username}
              section="career"
              coachName="Skills & Career Mentor"
              themeColor="amber"
              placeholder="Ask Coach suggestions..."
            />
          </div>
        </div>
      )}

    </div>
  );
}
