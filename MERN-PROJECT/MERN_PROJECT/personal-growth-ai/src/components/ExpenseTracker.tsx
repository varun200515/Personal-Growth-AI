import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Trash2, 
  AlertCircle, 
  BadgeAlert, 
  HelpCircle, 
  Briefcase, 
  Coins, 
  Plus, 
  Sparkles,
  Loader2,
  AlertTriangle,
  CalendarDays,
  Activity
} from "lucide-react";
import { UserProfile, Expense, Investment, Emi, Loan } from "../types";
import AiCoachChat from "./AiCoachChat";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
interface ExpenseTrackerProps {
  profile: UserProfile;
  username: string;
}

export default function ExpenseTracker({ profile, username }: ExpenseTrackerProps) {
  const currencySy = profile.currencySymbol || "₹";

  // Read and state persist states in localStorage
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(`pg_${username}_expenses`);
    if (saved) return JSON.parse(saved);
    if (username === "demo") {
      return [
        { id: "1", description: "Fresh Grocery", amount: 35, category: "necessary", date: "2026-06-15" },
        { id: "2", description: "Movie ticket", amount: 15, category: "unnecessary", date: "2026-06-16" },
        { id: "3", description: "Fast food takeout", amount: 20, category: "unnecessary", date: "2026-06-17" }
      ];
    }
    return [];
  });

  const [investments, setInvestments] = useState<Investment>(() => {
    const saved = localStorage.getItem(`pg_${username}_investments`);
    if (saved) return JSON.parse(saved);
    if (username === "demo") {
      return {
        stocks: 500,
        gold: 250,
        property: 0,
        tuition: 0,
        hospital: 150
      };
    }
    return {
      stocks: 0,
      gold: 0,
      property: 0,
      tuition: 0,
      hospital: 0
    };
  });

  const [emis, setEmis] = useState<Emi[]>(() => {
    const saved = localStorage.getItem(`pg_${username}_emis`);
    if (saved) return JSON.parse(saved);
    if (username === "demo") {
      return [
        { id: "e1", name: "Car Instalment", amount: 320, dueDate: "2026-06-28" }
      ];
    }
    return [];
  });

  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem(`pg_${username}_loans`);
    if (saved) return JSON.parse(saved);
    if (username === "demo") {
      return [
        { id: "l1", name: "Student Education Loan", principalAmount: 5000, outstandingAmount: 3805, interestRate: 6.5 }
      ];
    }
    return [];
  });

  // Local UI Inputs
  const [newExpDesc, setNewExpDesc] = useState("");
  const [newExpAmt, setNewExpAmt] = useState("");
  const [newExpCat, setNewExpCat] = useState<"necessary" | "unnecessary">("necessary");
  
  // Investments Quick Update Inputs
  const [invStocks, setInvStocks] = useState(investments.stocks.toString());
  const [invGold, setInvGold] = useState(investments.gold.toString());
  const [invProperty, setInvProperty] = useState(investments.property.toString());
  const [invTuition, setInvTuition] = useState(investments.tuition.toString());
  const [invHospital, setInvHospital] = useState(investments.hospital.toString());

  // Keep inputs synchronized when investments change
  useEffect(() => {
    setInvStocks(investments.stocks.toString());
    setInvGold(investments.gold.toString());
    setInvProperty(investments.property.toString());
    setInvTuition(investments.tuition.toString());
    setInvHospital(investments.hospital.toString());
  }, [investments]);

  // EMIs / Loans inputs
  const [newEmiName, setNewEmiName] = useState("");
  const [newEmiAmt, setNewEmiAmt] = useState("");
  const [newEmiDue, setNewEmiDue] = useState("");

  const [newLoanName, setNewLoanName] = useState("");
  const [newLoanPrincipal, setNewLoanPrincipal] = useState("");
  const [newLoanOutstanding, setNewLoanOutstanding] = useState("");
  const [newLoanRate, setNewLoanRate] = useState("");

  // AI response coaching states
  const [aiReport, setAiReport] = useState<any>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Auto persist to localStorage
  useEffect(() => {
    localStorage.setItem(`pg_${username}_expenses`, JSON.stringify(expenses));
  }, [expenses, username]);

  // Sync with MongoDB Compass Community Database
  useEffect(() => {
    fetch(`/api/users/${username}/expenses`)
      .then(res => {
        if (!res.ok) throw new Error("Sync failure");
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setExpenses(data);
          console.log("[MongoDB] Reloaded expenses ledger", data);
        }
      })
      .catch(err => {
        console.warn("[MongoDB Offline] Reverting to local cached expenses ledger.");
      });
  }, [username]);

  useEffect(() => {
    localStorage.setItem(`pg_${username}_investments`, JSON.stringify(investments));
  }, [investments, username]);

  useEffect(() => {
    localStorage.setItem(`pg_${username}_emis`, JSON.stringify(emis));
  }, [emis, username]);

  useEffect(() => {
    localStorage.setItem(`pg_${username}_loans`, JSON.stringify(loans));
  }, [loans, username]);

  // Handle Add Expense via MongoDB with active local fallback
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpDesc.trim() || !newExpAmt) return;

    const amount = parseFloat(newExpAmt);
    const dateStr = new Date().toISOString().split("T")[0];

    // Optimistic Update
    const tempId = "temp-" + Date.now().toString();
    const tempItem: Expense = {
      id: tempId,
      description: newExpDesc.trim(),
      amount,
      category: newExpCat,
      date: dateStr,
    };

    setExpenses(prev => [tempItem, ...prev]);
    setNewExpDesc("");
    setNewExpAmt("");

    try {
      const response = await fetch(`/api/users/${username}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: tempItem.description,
          amount: tempItem.amount,
          category: tempItem.category,
          date: tempItem.date
        })
      });

      if (!response.ok) {
        throw new Error("Remote server rejected saving.");
      }

      const realItem = await response.json();
      // Swap temp ID for persistent MongoDB ID
      setExpenses(prev => prev.map(item => item.id === tempId ? { ...item, id: realItem.id } : item));
    } catch (err: any) {
      console.warn("[MongoDB Offline] Expense saved to local cache fallback:", err.message);
      // Replace with unique timestamp ID
      setExpenses(prev => prev.map(item => item.id === tempId ? { ...item, id: Date.now().toString() } : item));
    }
  };

  const handleDeleteExpense = async (id: string) => {
    // Immediate local UI purge
    setExpenses(prev => prev.filter(item => item.id !== id));

    try {
      await fetch(`/api/users/${username}/expenses/${id}`, {
        method: "DELETE"
      });
      console.log("[MongoDB] Expunged expense document:", id);
    } catch (err: any) {
      console.warn("[MongoDB Offline] Expense deleted locally only:", err.message);
    }
  };

  // Necessary checking + Enterainment movies counter
  const detectMovieWarnings = () => {
    const movieSpendings = expenses.filter(exp => 
      exp.description.toLowerCase().includes("movie") || 
      exp.description.toLowerCase().includes("theater") || 
      exp.description.toLowerCase().includes("cinema")
    );
    
    if (movieSpendings.length > 1) {
      return {
        hasWarning: true,
        count: movieSpendings.length,
        message: `High Entertainment Alert: You recorded ${movieSpendings.length} movie spendings. Seeing a movie once is fine for mental stress relief, but multiple times is flagged. Consider saving instead.`
      };
    }
    return { hasWarning: false, count: movieSpendings.length, message: "" };
  };

  const movieStatus = detectMovieWarnings();

  // Academic Period Alert (June, July, August)
  const isAcademicSeason = () => {
    const month = new Date().getMonth(); // 0-indexed (5 = June, 6 = July, 7 = August)
    return month === 5 || month === 6 || month === 7;
  };

  // Handle Investments Update
  const handleSaveInvestments = () => {
    setInvestments({
      stocks: parseFloat(invStocks) || 0,
      gold: parseFloat(invGold) || 0,
      property: parseFloat(invProperty) || 0,
      tuition: parseFloat(invTuition) || 0,
      hospital: parseFloat(invHospital) || 0
    });
  };

  // Add EMI
  const handleAddEmi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmiName || !newEmiAmt) return;
    const item: Emi = {
      id: Date.now().toString(),
      name: newEmiName,
      amount: parseFloat(newEmiAmt),
      dueDate: newEmiDue || new Date().toISOString().split("T")[0]
    };
    setEmis([...emis, item]);
    setNewEmiName("");
    setNewEmiAmt("");
    setNewEmiDue("");
  };

  // Add Loan
  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoanName || !newLoanOutstanding) return;
    const item: Loan = {
      id: Date.now().toString(),
      name: newLoanName,
      principalAmount: parseFloat(newLoanPrincipal) || parseFloat(newLoanOutstanding),
      outstandingAmount: parseFloat(newLoanOutstanding),
      interestRate: parseFloat(newLoanRate) || 0
    };
    setLoans([...loans, item]);
    setNewLoanName("");
    setNewLoanPrincipal("");
    setNewLoanOutstanding("");
    setNewLoanRate("");
  };

  // Delete Emi/Loan
  const handleDeleteEmi = (id: string) => {
    setEmis(emis.filter(item => item.id !== id));
  };

  const handleDeleteLoan = (id: string) => {
    setLoans(loans.filter(item => item.id !== id));
  };

  // Fetch AI Audit report
  const handleFetchAiAudit = async () => {
    setLoadingReport(true);
    setReportError(null);
    try {
      const response = await fetch("/api/finance/analyze-budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registeredDailyBudget: profile.registeredDailyBudget,
          expensesList: expenses,
          investments: investments,
          emis: emis,
          loans: loans
        })
      });

      if (!response.ok) {
        throw new Error("Unable to connect with financial coach database.");
      }
      const data = await response.json();
      setAiReport(data);
    } catch (err: any) {
      console.error(err);
      setReportError(err.message || "Failed to analyze budget.");
    } finally {
      setLoadingReport(false);
    }
  };

  // Calculate high-level stats
  const totalSpend = expenses.reduce((acc, exp) => acc + exp.amount, 0);
  const necessarySpend = expenses.filter(e => e.category === "necessary").reduce((acc, exp) => acc + exp.amount, 0);
  const unnecessarySpend = expenses.filter(e => e.category === "unnecessary").reduce((acc, exp) => acc + exp.amount, 0);
  const totalInvestments = investments.stocks + investments.gold + investments.property + investments.tuition + investments.hospital;
  const totalEMIs = emis.reduce((acc, emi) => acc + emi.amount, 0);
  const totalDebt = loans.reduce((acc, loan) => acc + loan.outstandingAmount, 0);

  const expensePieData = [
  {
    name: "Necessary",
    value: necessarySpend,
  },
  {
    name: "Unnecessary",
    value: unnecessarySpend,
  },
];

const investmentBarData = [
  {
    category: "Stocks",
    amount: investments.stocks,
  },
  {
    category: "Gold",
    amount: investments.gold,
  },
  {
    category: "Property",
    amount: investments.property,
  },
  {
    category: "Tuition",
    amount: investments.tuition,
  },
  {
    category: "Hospital",
    amount: investments.hospital,
  },
];

const COLORS = ["#22c55e", "#ef4444"];
  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            📊 Personal Finance Coach
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Analyze spend targets, optimize investments, receive tuition reminders, and reduce unnecessary debris.
          </p>
        </div>
        <button
          id="coaching-audit-btn"
          onClick={handleFetchAiAudit}
          disabled={loadingReport}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
        >
          {loadingReport ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>Request Financial AI Coach Audit</span>
        </button>
      </div>

      {/* Critical Reminders / Notifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Cinema warning */}
        {movieStatus.hasWarning ? (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 p-4 rounded-xl flex items-start gap-3">
            <BadgeAlert className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold tracking-tight">Entertainment Threshold Breached</h4>
              <p className="text-xs mt-1 leading-relaxed">{movieStatus.message}</p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/20 text-emerald-800 dark:text-emerald-400 p-4 rounded-xl flex items-start gap-3">
            <Coins className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold tracking-tight">Healthy Leisure Balanced</h4>
              <p className="text-xs mt-1 leading-relaxed">
                Leisures like movie theaters once or twice a month are great for mental stress relief. No warnings generated.
              </p>
            </div>
          </div>
        )}

        {/* Academic season reminder (June, July, August) */}
        <div className="bg-amber-50 dark:bg-amber-950/15 border border-amber-200 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 p-4 rounded-xl flex items-start gap-3">
          <CalendarDays className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-semibold tracking-tight">Academic Tuition Checker</h4>
              {isAcademicSeason() && (
                <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase tracking-wider">
                  Critical Month
                </span>
              )}
            </div>
            <p className="text-xs mt-1 leading-relaxed">
              {isAcademicSeason() 
                ? "WARNING: We are in the June/July/August tuition window! Please review your Children/College tuition fees and delay tertiary luxury expenses immediately."
                : `We are currently outside the critical June/July/August school/college semesters enrollment quarter. Plan ahead by adding tuition allocations below.`}
            </p>
          </div>
        </div>
      </div>

      {/* Overview Stats Bento Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">Total Spend Ledger</div>
          <div className="text-xl font-bold font-mono mt-1 text-slate-900 dark:text-slate-100">{currencySy}{totalSpend.toFixed(2)}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">Daily Budget: {currencySy}{profile.registeredDailyBudget}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">Necessary vs Unnecessary</div>
          <div className="text-xl font-bold font-mono mt-1 text-slate-800 dark:text-slate-250">
            {currencySy}{necessarySpend} / <span className="text-rose-500">{currencySy}{unnecessarySpend}</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">
            Unnecessary is {totalSpend ? Math.round((unnecessarySpend / totalSpend) * 100) : 0}% of spend
          </div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">Total Investments Log</div>
          <div className="text-xl font-bold font-mono mt-1 text-emerald-500">{currencySy}{totalInvestments}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">Building real, long-term reserves</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">EMIs & Debt Burden</div>
          <div className="text-xl font-bold font-mono mt-1 text-rose-500 dark:text-rose-400">{currencySy}{totalEMIs}/mo</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">Debt: {currencySy}{totalDebt} outstanding</div>
        </div>
      </div>
      {/* Analytics Dashboard */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

  {/* Pie Chart */}
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
    <h3 className="font-semibold text-sm mb-4">
      Expense Distribution
    </h3>

    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={expensePieData}
          dataKey="value"
          nameKey="name"
          outerRadius={100}
          label
          isAnimationActive
          animationDuration={1200}
        >
          {expensePieData.map((entry, index) => (
            <Cell
              key={index}
              fill={COLORS[index]}
            />
          ))}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>

  {/* Bar Graph */}
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
    <h3 className="font-semibold text-sm mb-4">
      Investment Portfolio
    </h3>

    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={investmentBarData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="category" />
        <YAxis />
        <Tooltip />

        <Bar
          dataKey="amount"
          radius={[8, 8, 0, 0]}
          animationDuration={1500}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

</div>

      {/* Financial Coaching Report */}
      {aiReport && (
        <div className="bg-white dark:bg-slate-900 border border-amber-500/20 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">AI Coach Personal Audit Report</h3>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
              aiReport.budgetStatus === "on-track" 
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                : aiReport.budgetStatus === "warning"
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400"
                  : "bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400"
            }`}>
              Status: {aiReport.budgetStatus || "N/A"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Warnings list */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Unnecessary Spend Warnings</h4>
              {aiReport.warnings && aiReport.warnings.length > 0 ? (
                <div className="space-y-1.5">
                  {aiReport.warnings.map((w: any, i: number) => (
                    <div key={i} className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/20 border-l-4 border-rose-500 text-slate-700 dark:text-slate-300">
                      {w.message}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">Perfect! No warnings raised on redundant luxury spending.</p>
              )}
            </div>

            {/* Reminders section */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Upcoming Critical Milestones</h4>
              {aiReport.upcomingReminders && aiReport.upcomingReminders.length > 0 ? (
                <div className="space-y-1.5">
                  {aiReport.upcomingReminders.map((r: any, i: number) => (
                    <div key={i} className="p-2.5 rounded bg-blue-50 dark:bg-blue-950/20 border-l-4 border-blue-500 text-slate-700 dark:text-slate-300">
                      <strong>{r.title}</strong>: {r.actionNeeded}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No pressing annual deadlines or semester tuition alerts found.</p>
              )}
            </div>
          </div>

          {/* Coach insights bullets */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <h4 className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-2">Coach Saving Strategies</h4>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {aiReport.coachSuggestions?.map((s: string, i: number) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {reportError && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 text-rose-700 rounded-lg text-xs">
          {reportError}
        </div>
      )}

      {/* Main Ledger Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Ledger Logging & Expenses (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Add Expense Form */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Log Daily Cash/Card Expense</h3>
            <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Where did you spend?</label>
                <input
                  id="expense-desc-input"
                  type="text"
                  required
                  placeholder="e.g. Cinema Tickets, Uber, Oats"
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                  className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-550"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Amount Spent</label>
                <input
                  id="expense-amount-input"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder={currencySy}
                  value={newExpAmt}
                  onChange={(e) => setNewExpAmt(e.target.value)}
                  className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-850 dark:text-slate-100 font-mono placeholder-slate-400 dark:placeholder-slate-550"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[10px] text-slate-400 font-medium uppercase mb-1">Urgency Classification</label>
                <select
                  id="expense-cat-select"
                  value={newExpCat}
                  onChange={(e) => setNewExpCat(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-800 dark:text-slate-100 font-medium"
                >
                  <option value="necessary">Necessary (Survival, Commute, Bills)</option>
                  <option value="unnecessary">Unnecessary (Redundant snacks, double screens)</option>
                </select>
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  id="add-expense-btn"
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 rounded text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log to Coach Ledger</span>
                </button>
              </div>
            </form>
          </div>

          {/* Expenses List Panel */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Itemized Spent Logs</h3>
              <span className="text-[10px] text-slate-400 font-mono">Latest first</span>
            </div>

            {expenses.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Your coach ledger is empty. Add spendings above to evaluate targets!</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                      exp.category === "unnecessary" 
                        ? "bg-rose-50/40 dark:bg-rose-950/10 border-rose-100 dark:border-rose-950" 
                        : "bg-slate-50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{exp.description}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-medium uppercase tracking-wider ${
                          exp.category === "necessary"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400"
                        }`}>
                          {exp.category}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">{exp.date}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100">{currencySy}{exp.amount.toFixed(2)}</span>
                      <button
                        id={`delete-expense-${exp.id}`}
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="p-1 text-slate-400 hover:text-rose-500 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Investments, EMIs, Loans (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Investments Configuration Grid */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Investments & Provisions</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Stocks & Shares ({currencySy})</label>
                <input
                  id="inv-stocks-input"
                  type="number"
                  value={invStocks}
                  onChange={(e) => setInvStocks(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none font-mono text-slate-800 dark:text-slate-100 placeholder-slate-450 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Gold reserves ({currencySy})</label>
                <input
                  id="inv-gold-input"
                  type="number"
                  value={invGold}
                  onChange={(e) => setInvGold(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none font-mono text-slate-800 dark:text-slate-100 placeholder-slate-450 focus:border-amber-500"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] text-slate-400 mb-1">Real Estate / Property ({currencySy})</label>
                <input
                  id="inv-property-input"
                  type="number"
                  value={invProperty}
                  onChange={(e) => setInvProperty(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 outline-none font-mono text-slate-800 dark:text-slate-100 placeholder-slate-450 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Tuition reserves ({currencySy})</label>
                <input
                  id="inv-tuition-input"
                  type="number"
                  value={invTuition}
                  onChange={(e) => setInvTuition(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none font-mono text-slate-850 dark:text-slate-100 placeholder-slate-450 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Hospital reserves ({currencySy})</label>
                <input
                  id="inv-hospital-input"
                  type="number"
                  value={invHospital}
                  onChange={(e) => setInvHospital(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none font-mono text-slate-850 dark:text-slate-100 placeholder-slate-450 focus:border-amber-500"
                />
              </div>
            </div>
            <button
              id="save-investments-btn"
              onClick={handleSaveInvestments}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 rounded text-xs font-semibold transition-colors"
            >
              Update Investments Ledger
            </button>
          </div>

          {/* EMIs List & Log */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Active EMIs Tracker</h3>
            <form onSubmit={handleAddEmi} className="space-y-2">
              <input
                id="emi-name-input"
                type="text"
                required
                placeholder="EMI Purpose (e.g. House loan, Laptop)"
                value={newEmiName}
                onChange={(e) => setNewEmiName(e.target.value)}
                className="w-full p-2 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-550"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="emi-amt-input"
                  type="number"
                  required
                  placeholder={`Monthly Amount (${currencySy})`}
                  value={newEmiAmt}
                  onChange={(e) => setNewEmiAmt(e.target.value)}
                  className="p-2 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-850 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-550"
                />
                <input
                  id="emi-due-input"
                  type="date"
                  placeholder="Due Date"
                  value={newEmiDue}
                  onChange={(e) => setNewEmiDue(e.target.value)}
                  className="p-2 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100"
                />
              </div>
              <button
                id="add-emi-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 text-white dark:bg-slate-800 text-xs font-semibold rounded hover:bg-slate-850 transition-colors"
              >
                Log Active EMI
              </button>
            </form>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
              {emis.map(e => (
                <div key={e.id} className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 text-xs flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-slate-700 dark:text-slate-200">{e.name}</div>
                    <div className="text-[10px] text-slate-400">Next due: {e.dueDate}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-500 font-mono">-{currencySy}{e.amount}/mo</span>
                    <button id={`delete-emi-${e.id}`} onClick={() => handleDeleteEmi(e.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Loans active tracker */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Outstanding Loans Ledger</h3>
            
            <form onSubmit={handleAddLoan} className="space-y-2">
              <input
                id="loan-name-input"
                type="text"
                required
                placeholder="Lender / Loan Name (e.g. State Bank)"
                value={newLoanName}
                onChange={(e) => setNewLoanName(e.target.value)}
                className="w-full p-2 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  id="loan-principal-input"
                  type="number"
                  placeholder={`Principal (${currencySy})`}
                  value={newLoanPrincipal}
                  onChange={(e) => setNewLoanPrincipal(e.target.value)}
                  className="p-2 text-[11px] rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-850 dark:text-slate-100 placeholder-slate-400"
                />
                <input
                  id="loan-outstanding-input"
                  type="number"
                  required
                  placeholder={`Oust (${currencySy})`}
                  value={newLoanOutstanding}
                  onChange={(e) => setNewLoanOutstanding(e.target.value)}
                  className="p-2 text-[11px] rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-850 dark:text-slate-100 placeholder-slate-405"
                />
                <input
                  id="loan-rate-input"
                  type="number"
                  step="0.1"
                  placeholder="Rate %"
                  value={newLoanRate}
                  onChange={(e) => setNewLoanRate(e.target.value)}
                  className="p-2 text-[11px] rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-slate-850 dark:text-slate-100"
                />
              </div>
              <button
                id="add-loan-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 text-white dark:bg-slate-800 text-xs font-semibold rounded hover:bg-slate-850 transition-colors"
              >
                Log Active Loan
              </button>
            </form>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
              {loans.map(l => (
                <div key={l.id} className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-700 dark:text-slate-305">{l.name}</span>
                    <button id={`delete-loan-${l.id}`} onClick={() => handleDeleteLoan(l.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>Principal: {currencySy}{l.principalAmount}</span>
                    <span className="text-rose-405">Outstanding: {currencySy}{l.outstandingAmount} ({l.interestRate}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contextual Finance Coach Chat */}
          <AiCoachChat 
            profile={profile}
            username={username}
            section="finance"
            coachName="Finance Coach"
            themeColor="emerald"
            placeholder="Ask savings strategy, loan advice, or luxury spends pruning..."
          />

        </div>

      </div>

    </div>
  );
}
