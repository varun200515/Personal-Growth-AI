import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  TrendingUp, 
  Briefcase, 
  Heart, 
  User, 
  Menu, 
  X, 
  LogOut, 
  Sun, 
  Moon, 
  Key,
  Shield,
  HelpCircle,
  Clock,
  Coins
} from "lucide-react";
import { UserProfile } from "./types";
import HomeDashboard from "./components/HomeDashboard";
import ExpenseTracker from "./components/ExpenseTracker";
import CareerEngine from "./components/CareerEngine";
import DietHealth from "./components/DietHealth";

interface UserAccount {
  username: string;
  password?: string;
  profile: UserProfile;
}

export default function App() {
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem("pg_theme") || "dark");

  // Auth States
  const [activeUser, setActiveUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem("pg_active_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem("pg_accounts");
    return saved ? JSON.parse(saved) : [
      {
        username: "demo",
        password: "demo",
        profile: {
          name: "John Doe",
          email: "john.doe@example.com",
          age: 26,
          height: 178,
          weight: 71,
          country: "United States",
          countryCode: "+1",
          phoneNumber: "4155552671",
          address: "555 Mission St, San Francisco, CA",
          skills: "React, Node.js, Python, TypeScript, System Design",
          registeredDailyBudget: 60,
          currencySymbol: "$",
          currencyCode: "USD"
        }
      }
    ];
  });

  // Auth Forms inputs
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // New Account Registration Fields
  const [regCurrency, setRegCurrency] = useState({ symbol: "₹", code: "INR" });
  const [regError, setRegError] = useState<string | null>(null);

  // App Navigation tab
  const [currentTab, setCurrentTab] = useState("home"); // home, expenses, career, diet, profile
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbUri, setDbUri] = useState("");

  // Retrieve MongoDB and Gemini Health on system bootup
  useEffect(() => {
    fetch("/api/health")
      .then(res => res.json())
      .then(data => {
        setDbConnected(!!data.hasMongoDbConnected);
        setDbUri(data.mongodbUri || "");
        console.log("[MongoDB Health]", data);
      })
      .catch(err => {
        console.error("Health query failure", err);
        setDbConnected(false);
      });
  }, []);

  // Synchronize Theme class on top-level HTML root
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("pg_theme", theme);
  }, [theme]);

  // Synchronize Accounts lists
  useEffect(() => {
    localStorage.setItem("pg_accounts", JSON.stringify(accounts));
  }, [accounts]);

  // Synchronize Active log-in session
  useEffect(() => {
    if (activeUser) {
      localStorage.setItem("pg_active_user", JSON.stringify(activeUser));
    } else {
      localStorage.removeItem("pg_active_user");
    }
  }, [activeUser]);

  // Reset profile edit mode when switching tabs
  useEffect(() => {
    setIsEditingProfile(false);
  }, [currentTab]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  // Handle Log-in via MongoDB Compass with safe Local fallback
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUser.trim(),
          password: loginPass
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Login parameters rejected.");
      }

      console.log("[Login] Authentication success from MongoDB database");
      setActiveUser({
        username: resData.username,
        profile: resData.profile
      });
    } catch (err: any) {
      console.warn("[MongoDB Offline] Activating Local Storage Fallback Mode:", err.message);
      // Fallback
      const found = accounts.find(
        acc => acc.username.toLowerCase() === loginUser.trim().toLowerCase() && acc.password === loginPass
      );

      if (found) {
        setActiveUser(found);
      } else {
        setLoginError(err.message || "Invalid credentials. Verify MongoDB configuration.");
      }
    }
  };

  // Handle Registration via MongoDB with local fallback
  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRegError(null);

    const fd = new FormData(e.currentTarget);
    const username = (fd.get("username") as string || "").trim();
    const password = fd.get("password") as string || "";
    const name = fd.get("name") as string || "";
    const ageRaw = fd.get("age") as string;
    const email = fd.get("email") as string || "";
    const budgetRaw = fd.get("budget") as string;

    if (!username || !password || !name || !ageRaw || !email || !budgetRaw) {
      setRegError("Please input all required statistics marked with (*).");
      return;
    }

    const newProfile: UserProfile = {
      name,
      email,
      age: parseInt(ageRaw) || 20,
      height: parseFloat(fd.get("height") as string) || 170,
      weight: parseFloat(fd.get("weight") as string) || 65,
      country: (fd.get("country") as string) || "Global",
      countryCode: (fd.get("countryCode") as string) || "+1",
      phoneNumber: (fd.get("phone") as string) || "555-0100",
      address: (fd.get("address") as string) || "Earth",
      skills: (fd.get("skills") as string) || "Full Stack web creation",
      registeredDailyBudget: parseFloat(budgetRaw) || 50,
      currencySymbol: regCurrency.symbol,
      currencyCode: regCurrency.code,
      gender: (fd.get("gender") as string) || "Not Specified"
    };

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, profile: newProfile })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Registration details rejected by MongoDB.");
      }

      const newAccount: UserAccount = {
        username: resData.username,
        password,
        profile: resData.profile
      };

      setAccounts(prev => [...prev.filter(a => a.username.toLowerCase() !== resData.username), newAccount]);
      setActiveUser(newAccount);
      setIsRegistering(false);
      e.currentTarget.reset();
    } catch (err: any) {
      console.warn("[MongoDB Offline] Registering user in Local Storage Fallback Mode:", err.message);
      if (accounts.some(acc => acc.username.toLowerCase() === username.toLowerCase())) {
        setRegError("This username is already taken locally. Select another alias.");
        return;
      }
      const newAccount: UserAccount = { username, password, profile: newProfile };
      setAccounts(prev => [...prev, newAccount]);
      setActiveUser(newAccount);
      setIsRegistering(false);
      e.currentTarget.reset();
    }
  };

  const handleLogout = () => {
    setActiveUser(null);
    setCurrentTab("home");
  };

  // Safe Account profiles update with MongoDB saving
  const handleUpdateProfile = async (updatedProfile: UserProfile) => {
    if (!activeUser) return;
    
    try {
      const response = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: activeUser.username,
          profile: updatedProfile
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Failed to persist profile settings.");
      }

      console.log("[MongoDB] Profiles synced success!");
      setActiveUser({
        username: resData.username,
        profile: resData.profile
      });
      alert("✅ Profile updated successfully in MongoDB database!");
    } catch (err: any) {
      console.warn("[MongoDB Offline] Profile update cached locally:", err.message);
      const updatedAccount: UserAccount = {
        ...activeUser,
        profile: updatedProfile
      };
      setActiveUser(updatedAccount);
      setAccounts(prev => prev.map(acc => 
        acc.username.toLowerCase() === activeUser.username.toLowerCase() ? updatedAccount : acc
      ));
      alert("Profile status updated locally (offline mode)!");
    }
    setIsEditingProfile(false);
  };

  // Tab routing configurations
  const navigationItems = [
    { id: "home", label: "💬 Personal Mentor AI", icon: Sparkles },
    { id: "expenses", label: "💵 Personal Finance Coach", icon: TrendingUp },
    { id: "career", label: "💼 Skills & Resume Builder", icon: Briefcase },
    { id: "diet", label: "🍏 Diet & Physical Coach", icon: Heart },
    { id: "profile", label: "👤 Account Information", icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      
      {/* 1. AUTHENTICATION SCREENS */}
      {!activeUser ? (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-150 dark:bg-slate-950">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            
            {/* Logo Header */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Personal Growth AI
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-850 dark:text-slate-50">
                {isRegistering ? "Register Account" : "Access Personal Growth Coach"}
              </h1>
              <p className="text-xs sm:text-sm text-slate-450 dark:text-slate-400">
                One-stop mentor for budgets, skills roadmaps, diets, and cardio exercises.
              </p>
            </div>

            {/* Toggle themes control */}
            <div className="flex justify-center">
              <button
                id="auth-theme-toggle"
                onClick={toggleTheme}
                className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl hover:bg-slate-100 transition-all text-xs flex items-center gap-2 text-slate-500 dark:text-slate-400"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>Switch to {theme === "light" ? "Dark Mode" : "Light Mode"}</span>
              </button>
            </div>

            {/* A. SIGN-IN MODE FORM */}
            {!isRegistering ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Username</label>
                  <input
                    id="login-username-input"
                    type="text"
                    required
                    placeholder="e.g. demo"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider">Password</label>
                  <input
                    id="login-password-input"
                    type="password"
                    required
                    placeholder="e.g. demo"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100"
                  />
                </div>

                {loginError && (
                  <div className="text-xs text-rose-500 dark:text-rose-450 leading-relaxed bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                    {loginError}
                  </div>
                )}

                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 text-xs font-semibold rounded-xl hover:bg-slate-800 hover:scale-[1.01] transition-all"
                >
                  Verify credentials
                </button>

                <div className="text-center text-xs pt-2">
                  <span className="text-slate-400">First time in Personal Growth AI? </span>
                  <button
                    id="auth-toggle-register"
                    type="button"
                    onClick={() => {
                      setIsRegistering(true);
                      setRegError(null);
                    }}
                    className="text-amber-500 font-semibold hover:underline"
                  >
                    Register Account
                  </button>
                </div>
              </form>
            ) : (
              // B. REGISTRATION SIGN-UP SCROLLABLE FORM
              <form onSubmit={handleRegisterSubmit} className="space-y-3 max-h-[460px] overflow-y-auto pr-2 scrollbar-thin">
                <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/15 space-y-1 text-xs text-amber-500 leading-relaxed mb-1">
                  <strong>Requirements checklist:</strong>
                  <p>Register with your real physical stats and target skills so our Personal AI Coach recommends fitting routines.</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Username *</label>
                    <input
                      id="reg-username"
                      name="username"
                      type="text"
                      required
                      placeholder="Login alias"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Password *</label>
                    <input
                      id="reg-password"
                      name="password"
                      type="password"
                      required
                      placeholder="Secret block"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Full Name *</label>
                    <input
                      id="reg-fullname"
                      name="name"
                      type="text"
                      required
                      placeholder="e.g. Alexis Carter"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Age *</label>
                    <input
                      id="reg-age"
                      name="age"
                      type="number"
                      required
                      min="1"
                      placeholder="Years"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Gender</label>
                  <select
                    id="reg-gender"
                    name="gender"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100"
                  >
                    <option value="Not Specified">Not Specified</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Height (cm)</label>
                    <input
                      id="reg-height"
                      name="height"
                      type="number"
                      placeholder="Height cm"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none placeholder-slate-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Weight (kg)</label>
                    <input
                      id="reg-weight"
                      name="weight"
                      type="number"
                      placeholder="Weight kg"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Preferred Currency *</label>
                    <select
                      id="reg-currency"
                      value={`${regCurrency.symbol}:${regCurrency.code}`}
                      onChange={(e) => {
                        const [sym, key] = e.target.value.split(":");
                        setRegCurrency({ symbol: sym, code: key });
                      }}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 font-medium"
                    >
                      <option value="₹:INR font-sans">Rupee (RS / ₹) - India</option>
                      <option value="$:USD font-sans">Dollar ($) - US</option>
                      <option value="€:EUR font-sans">Euro (€) - EU</option>
                      <option value="£:GBP font-sans">Pound (£) - UK</option>
                      <option value="¥:JPY font-sans">Yen (¥) - Japan</option>
                      <option value="C$:CAD font-sans">Canadian Dollar (C$)</option>
                      <option value="A$:AUD font-sans">Australian Dollar (A$)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Daily Budget Limit *</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-slate-450 font-mono text-xs">{regCurrency.symbol}</span>
                      <input
                        id="reg-budget"
                        name="budget"
                        type="number"
                        required
                        placeholder="e.g. 50"
                        className="w-full p-2 pl-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none font-mono placeholder-slate-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Email Address *</label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    placeholder="e.g. alexas@email.com"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Code</label>
                    <input
                      id="reg-phone-code"
                      name="countryCode"
                      type="text"
                      placeholder="+1"
                      defaultValue="+1"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Phone Number</label>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      placeholder="Phone"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Address</label>
                    <input
                      id="reg-address"
                      name="address"
                      type="text"
                      placeholder="City/St"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-slate-400 uppercase">Country</label>
                    <input
                      id="reg-country"
                      name="country"
                      type="text"
                      placeholder="Country"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-medium text-slate-400 uppercase">Professional Skills (comma separated)</label>
                  <input
                    id="reg-skills"
                    name="skills"
                    type="text"
                    placeholder="e.g. React, C++, Machine learning"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>



                {regError && (
                  <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 p-2 rounded">
                    {regError}
                  </div>
                )}

                <button
                  id="reg-submit-btn"
                  type="submit"
                  className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold rounded-xl tracking-wide transition-all"
                >
                  Create & Initialize Coach
                </button>

                <div className="text-center text-xs pt-1">
                  <span className="text-slate-400">Already completed? </span>
                  <button
                    id="auth-toggle-login"
                    type="button"
                    onClick={() => setIsRegistering(false)}
                    className="text-amber-500 font-semibold hover:underline"
                  >
                    Login back here
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : (
        // 2. MAIN Claude AI APPLICATION PORTAL
        <div className="flex flex-col md:flex-row min-h-screen">
          
          {/* A. DESKTOP CLAUDE SIDEBAR (md and above) */}
          <aside className="hidden md:flex flex-col w-64 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 p-5 h-screen sticky top-0 justify-between transition-colors duration-200">
            <div className="space-y-6">
              
              {/* App Branded Header */}
              <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  🤖
                </div>
                <div>
                  <h2 className="font-semibold text-sm tracking-tight text-slate-900 dark:text-white leading-tight">Personal Growth AI</h2>
                  <span className="text-[10px] text-amber-600 dark:text-amber-500 uppercase tracking-widest font-mono">Continuous Multi coach</span>
                </div>
              </div>

              {/* Navigation list */}
              <nav className="space-y-1">
                {navigationItems.map(item => {
                  const Icon = item.icon;
                  const active = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-${item.id}`}
                      onClick={() => {
                        setCurrentTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                        active 
                          ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-l-4 border-amber-500 shadow-xs" 
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? "text-amber-600 dark:text-amber-500" : "text-slate-500 dark:text-slate-400"}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

            </div>

            {/* Bottom Section Accounts with Theme toggler */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              
              {/* Quick stats indicators */}
              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl space-y-1.5 text-[10.5px] border border-slate-200 dark:border-slate-850 font-mono text-slate-500 dark:text-slate-400 shadow-xs">
                <div className="flex justify-between">
                  <span>Logged weight:</span>
                  <span className="text-slate-800 dark:text-white font-bold">{activeUser.profile.weight} kg</span>
                </div>
                <div className="flex justify-between">
                  <span>Target Role:</span>
                  <span className="text-amber-600 dark:text-amber-500 text-[10px] truncate max-w-[110px] text-right">Engineer</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 dark:border-slate-850/50 pt-1.5 mt-1.5">
                  <span>MongoDB Service:</span>
                  {dbConnected ? (
                    <span className="text-emerald-500 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      CONNECTED
                    </span>
                  ) : (
                    <span className="text-rose-500 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      LOCAL RESILIELD
                    </span>
                  )}
                </div>
              </div>

              {/* Theme toggle btn */}
              <button
                id="sidebar-theme-toggle"
                onClick={toggleTheme}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-250 dark:hover:bg-slate-750 transition-colors text-slate-705 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white"
              >
                {theme === "light" ? (
                  <>
                    <Moon className="w-4 h-4 text-amber-500" />
                    <span>Dark UI mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>Light UI mode</span>
                  </>
                )}
              </button>

              {/* User profile & Logout */}
              <div className="flex items-center justify-between p-1 bg-slate-200/60 dark:bg-slate-850 rounded-xl">
                <div className="flex items-center gap-2 pl-2">
                  <div className="w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-700 flex items-center justify-center font-bold text-xs uppercase text-amber-605 dark:text-amber-500">
                    {activeUser.profile.name[0]}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-semibold leading-tight text-slate-800 dark:text-white max-w-[95px] truncate">{activeUser.profile.name}</div>
                    <div className="text-[9px] text-slate-500 font-mono">Member logged</div>
                  </div>
                </div>
                <button
                  id="side-logout-btn"
                  onClick={handleLogout}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-500 rounded-lg transition-colors"
                  title="Logout Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>
          </aside>

          {/* B. MOBILE COMPANION TOP NAVIGATION HEADER PANEL */}
          <header className="md:hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white p-4 flex items-center justify-between sticky top-0 z-50 transition-colors duration-200">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <span className="font-bold text-xs">Personal Growth AI</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                id="mobile-theme-toggle"
                onClick={toggleTheme}
                className="p-2 text-slate-505 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              <button
                id="mobile-hamburger"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-505 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white rounded"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </header>

          {/* C. MOBILE HAMBURGER MENU DROPDOWN LIST */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-800 p-4 space-y-3 z-40 relative transition-colors duration-200">
              <nav className="flex flex-col gap-2">
                {navigationItems.map(item => {
                  const Icon = item.icon;
                  const active = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`mobile-tab-${item.id}`}
                      onClick={() => {
                        setCurrentTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        active 
                          ? "bg-white dark:bg-slate-850 text-slate-900 dark:text-white border-l-2 border-amber-500 shadow-xs" 
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? "text-amber-600 dark:text-amber-500" : "text-slate-500 dark:text-slate-400"}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-center text-xs">
                <span>Logged: <strong className="text-slate-900 dark:text-white">{activeUser.profile.name}</strong></span>
                <button
                  id="mobile-logout-btn"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:text-rose-500 font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {/* D. WORKSPACE VIEWPORT COMPONENT MOUNT ROUTER */}
          <main className="flex-1 overflow-x-hidden min-h-[calc(100vh-60px)] md:min-h-screen">
            {currentTab === "home" && (
              <HomeDashboard 
                profile={activeUser.profile} 
                onNavigate={(t) => setCurrentTab(t)} 
              />
            )}
            
            {currentTab === "expenses" && (
              <ExpenseTracker profile={activeUser.profile} username={activeUser.username} />
            )}

            {currentTab === "career" && (
              <CareerEngine profile={activeUser.profile} username={activeUser.username} />
            )}

            {currentTab === "diet" && (
              <DietHealth profile={activeUser.profile} username={activeUser.username} />
            )}

            {currentTab === "profile" && (
              <div className="p-6 max-w-2xl mx-auto w-full space-y-6">
                <div className="border-b border-slate-200 dark:border-slate-850 pb-5">
                  <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    👤 Account Information
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-450">
                    Maintain your structural biometric stats and career targets. Keeping this updated ensures highly optimized coach logs.
                  </p>
                </div>

                {/* Live interactive form updating account details */}
                <form 
                  id="profile-update-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const name = fd.get("name") as string;
                    const email = fd.get("email") as string;
                    const age = parseInt(fd.get("age") as string) || 20;
                    const height = parseFloat(fd.get("height") as string) || 170;
                    const weight = parseFloat(fd.get("weight") as string) || 60;
                    const country = fd.get("country") as string;
                    const countryCode = fd.get("countryCode") as string;
                    const phoneNumber = fd.get("phoneNumber") as string;
                    const address = fd.get("address") as string;
                    const skills = fd.get("skills") as string;
                    const budget = parseFloat(fd.get("budget") as string) || 50;
                    const gender = (fd.get("gender") as string) || "Not Specified";

                    const currencySymbolAndCode = fd.get("currencySymbolAndCode") as string;
                    const [currencySymbol, currencyCode] = currencySymbolAndCode ? currencySymbolAndCode.split(":") : ["₹", "INR"];

                    handleUpdateProfile({
                      name, email, age, height, weight, country, countryCode, phoneNumber, address, skills, registeredDailyBudget: budget, currencySymbol, currencyCode, gender
                    });
                  }}
                  className="space-y-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs text-xs"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Full Name</label>
                      <input name="name" type="text" required defaultValue={activeUser.profile.name} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Email address</label>
                      <input name="email" type="email" required defaultValue={activeUser.profile.email} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Gender</label>
                    <select
                      name="gender"
                      defaultValue={activeUser.profile.gender || "Not Specified"}
                      disabled={!isEditingProfile}
                      className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      <option value="Not Specified">Not Specified</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Current Age (Years)</label>
                      <input name="age" type="number" required defaultValue={activeUser.profile.age} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Height (cm)</label>
                      <input name="height" type="number" required defaultValue={activeUser.profile.height} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Weight (kg)</label>
                      <input name="weight" type="number" required defaultValue={activeUser.profile.weight} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Code</label>
                      <input name="countryCode" type="text" defaultValue={activeUser.profile.countryCode} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Phone Number</label>
                      <input name="phoneNumber" type="text" defaultValue={activeUser.profile.phoneNumber} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Permanent country</label>
                      <input name="country" type="text" defaultValue={activeUser.profile.country} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-805 dark:text-slate-200 outline-none disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Preferred Currency</label>
                      <select
                        name="currencySymbolAndCode"
                        defaultValue={`${activeUser.profile.currencySymbol || "₹"}:${activeUser.profile.currencyCode || "INR"}`}
                        disabled={!isEditingProfile}
                        className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        <option value="₹:INR">Rupee (RS / ₹) - India</option>
                        <option value="$:USD">Dollar ($) - US</option>
                        <option value="€:EUR">Euro (€) - EU</option>
                        <option value="£:GBP">Pound (£) - UK</option>
                        <option value="¥:JPY">Yen (¥) - Japan</option>
                        <option value="C$:CAD">Canadian Dollar (C$)</option>
                        <option value="A$:AUD">Australian Dollar (A$)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-medium mb-1">Daily Budget ({activeUser.profile.currencySymbol || "₹"})</label>
                      <input name="budget" type="number" required defaultValue={activeUser.profile.registeredDailyBudget} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none font-mono disabled:opacity-70 disabled:cursor-not-allowed" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Residential Address</label>
                    <input name="address" type="text" defaultValue={activeUser.profile.address} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-200 outline-none disabled:opacity-70 disabled:cursor-not-allowed" />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Professional Skills (comma separated list)</label>
                    <textarea name="skills" rows={3} defaultValue={activeUser.profile.skills} disabled={!isEditingProfile} className="w-full p-2.5 rounded bg-slate-5.0 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none text-slate-700 dark:text-slate-300 disabled:opacity-70 disabled:cursor-not-allowed" />
                  </div>

                  <div className="flex justify-end gap-3 pt-3">
                    {!isEditingProfile ? (
                      <button
                        id="start-edit-profile-btn"
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs transition-all tracking-wide active:scale-95 shadow-sm"
                      >
                        ✏️ Edit Information
                      </button>
                    ) : (
                      <>
                        <button
                          id="cancel-edit-profile-btn"
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-semibold text-xs transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          id="save-profile-btn"
                          type="submit"
                          className="px-6 py-2.5 bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950 rounded-xl font-bold text-xs transition-all hover:scale-[1.01] tracking-wide shadow-md"
                        >
                          Update Information
                        </button>
                      </>
                    )}
                  </div>
                </form>
              </div>
            )}
          </main>

        </div>
      )}

    </div>
  );
}
