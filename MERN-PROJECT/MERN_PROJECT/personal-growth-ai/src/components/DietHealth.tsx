import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Heart, 
  Dumbbell, 
  Scale, 
  Activity, 
  Plus, 
  Trash2, 
  Loader2, 
  Upload, 
  Apple, 
  Droplet,
  Info
} from "lucide-react";
import { UserProfile, FoodIntake } from "../types";
import AiCoachChat from "./AiCoachChat";

interface DietHealthProps {
  profile: UserProfile;
  username: string;
}

export default function DietHealth({ profile, username }: DietHealthProps) {
  // Local states loaded from localstorage partitioned by username
  const [currentWeight, setCurrentWeight] = useState(() => {
    const saved = localStorage.getItem(`pg_${username}_current_weight`);
    return saved ? parseFloat(saved) : profile.weight;
  });

  const [physicsWork, setPhysicsWork] = useState(() => {
    const saved = localStorage.getItem(`pg_${username}_physics_work`);
    return saved ? saved : "6 hours of heavy dynamic lab work + 30 mins brisk walking";
  });

  const [foodLogs, setFoodLogs] = useState<FoodIntake[]>(() => {
    const saved = localStorage.getItem(`pg_${username}_food_logs`);
    return saved ? JSON.parse(saved) : [
      { id: "f1", foodName: "Two boiled eggs with Toast", weightGrams: 150, calories: 280, protein: 18, carbs: 24, fat: 12, date: "2026-06-18" },
      { id: "f2", foodName: "Grilled chicken bowl", weightGrams: 350, calories: 512, protein: 42, carbs: 35, fat: 14, date: "2026-06-18" }
    ];
  });

  // Food Image Calculator States
  const [calcFoodName, setCalcFoodName] = useState("");
  const [calcWeight, setCalcWeight] = useState("200");
  const [calcImageBase64, setCalcImageBase64] = useState<string | null>(null);
  const [calcMimeType, setCalcMimeType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [calcResult, setCalcResult] = useState<any>(null);
  const [calculatingCalories, setCalculatingCalories] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  // Overall Health Plan States
  const [healthPlan, setHealthPlan] = useState<any>(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // Manual fast food logger logs
  const [manualFoodName, setManualFoodName] = useState("");
  const [manualGrams, setManualGrams] = useState("");
  const [manualCals, setManualCals] = useState("");

  const [waterLimitLiters, setWaterLimitLiters] = useState(2.5);

  useEffect(() => {
    localStorage.setItem(`pg_${username}_current_weight`, currentWeight.toString());
    localStorage.setItem(`pg_${username}_physics_work`, physicsWork);
    localStorage.setItem(`pg_${username}_food_logs`, JSON.stringify(foodLogs));
  }, [username, currentWeight, physicsWork, foodLogs]);

  // Synchronize food logs directly with MongoDB connected database
  useEffect(() => {
    fetch(`/api/users/${username}/food-logs`)
      .then(res => {
        if (!res.ok) throw new Error("Sync failure");
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setFoodLogs(data);
          console.log("[MongoDB] Loaded food logs from collection", data);
        }
      })
      .catch(err => {
        console.warn("[MongoDB Offline] Reverting to cached food logs.");
      });
  }, [username]);

  // Compute BMI & Fitness level
  const heightMeters = profile.height / 100;
  const bmiRaw = currentWeight / (heightMeters * heightMeters);
  const bmi = parseFloat(bmiRaw.toFixed(1));

  let bodyLevel: "skinny" | "fit" | "obese" = "fit";
  let colorClass = "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/25";
  let sliderPercent = 50; // default centered

  if (bmi < 18.5) {
    bodyLevel = "skinny";
    colorClass = "text-amber-500 bg-amber-50 dark:bg-amber-950/25";
    sliderPercent = (bmi / 18.5) * 33; // fit between 0 and 33%
  } else if (bmi >= 18.5 && bmi < 25.0) {
    bodyLevel = "fit";
    colorClass = "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/25";
    sliderPercent = 33 + ((bmi - 18.5) / 6.5) * 33; // fit between 33% and 66%
  } else {
    bodyLevel = "obese";
    colorClass = "text-rose-500 bg-rose-50 dark:bg-rose-950/25";
    sliderPercent = 66 + Math.min(((bmi - 25) / 15) * 33, 33); // fit between 66% and 100%
  }

  // Handle uploading simulation or attachment
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCalcMimeType(file.type);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCalcImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Calorie calculation trigger
  const handleCalculateCalories = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calcFoodName && !calcImageBase64) {
      setCalcError("Please describe the food items or upload an image file!");
      return;
    }

    setCalculatingCalories(true);
    setCalcError(null);
    setCalcResult(null);

    try {
      const response = await fetch("/api/health/calculate-calories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          foodName: calcFoodName,
          weightGrams: parseFloat(calcWeight) || null,
          base64Image: calcImageBase64,
          mimeType: calcMimeType
        })
      });

      if (!response.ok) {
        throw new Error("Unable to analyze meal image or database descriptions.");
      }
      const data = await response.json();
      setCalcResult(data);
    } catch (err: any) {
      console.error(err);
      setCalcError(err.message || "Failed to calculate calories.");
    } finally {
      setCalculatingCalories(false);
    }
  };

  // Add analyzed meal into daily logs list via MongoDB with active local fallback
  const handleAddCalculatedToLogs = async () => {
    if (!calcResult) return;
    const tempId = "temp-" + Date.now().toString();
    const item: FoodIntake = {
      id: tempId,
      foodName: calcResult.foodItemName || calcFoodName || "Scanned Food",
      weightGrams: parseFloat(calcWeight) || 200,
      calories: calcResult.calories || 0,
      protein: calcResult.proteinGrams || 0,
      carbs: calcResult.carbsGrams || 0,
      fat: calcResult.fatGrams || 0,
      date: new Date().toISOString().split("T")[0]
    };

    setFoodLogs(prev => [item, ...prev]);

    // Save states reset
    setCalcResult(null);
    setCalcFoodName("");
    setCalcImageBase64(null);
    setCalcMimeType(null);

    try {
      const response = await fetch(`/api/users/${username}/food-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      });
      if (!response.ok) throw new Error("Could not sync food item");
      const realItem = await response.json();
      setFoodLogs(prev => prev.map(f => f.id === tempId ? { ...f, id: realItem.id } : f));
    } catch (err: any) {
      console.warn("[MongoDB Offline] Meal logged locally:", err.message);
      setFoodLogs(prev => prev.map(f => f.id === tempId ? { ...f, id: Date.now().toString() } : f));
    }
  };

  // Manual logger fast path via MongoDB
  const handleAddManualFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualFoodName || !manualCals) return;

    const tempId = "temp-" + Date.now().toString();
    const item: FoodIntake = {
      id: tempId,
      foodName: manualFoodName.trim(),
      weightGrams: parseFloat(manualGrams) || 100,
      calories: parseFloat(manualCals),
      protein: Math.round((parseFloat(manualCals) * 0.1) / 4),
      carbs: Math.round((parseFloat(manualCals) * 0.5) / 4),
      fat: Math.round((parseFloat(manualCals) * 0.4) / 9),
      date: new Date().toISOString().split("T")[0]
    };

    setFoodLogs(prev => [item, ...prev]);
    setManualFoodName("");
    setManualGrams("");
    setManualCals("");

    try {
      const response = await fetch(`/api/users/${username}/food-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      });
      if (!response.ok) throw new Error("Database rejected food log.");
      const realItem = await response.json();
      setFoodLogs(prev => prev.map(f => f.id === tempId ? { ...f, id: realItem.id } : f));
    } catch (err: any) {
      console.warn("[MongoDB Offline] Manual food tracking stored in local storage fallback:", err.message);
      setFoodLogs(prev => prev.map(f => f.id === tempId ? { ...f, id: Date.now().toString() } : f));
    }
  };

  const handleDeleteFoodLog = async (id: string) => {
    setFoodLogs(prev => prev.filter(f => f.id !== id));

    try {
      await fetch(`/api/users/${username}/food-logs/${id}`, {
        method: "DELETE"
      });
      console.log("[MongoDB] Deleted diet log document:", id);
    } catch (err: any) {
      console.warn("[MongoDB Offline] Purged diet log locally only:", err.message);
    }
  };

  // Analyze Healthy Diet Plan via API
  const handleGenerateHealthPlan = async () => {
    setGeneratingPlan(true);
    setPlanError(null);
    try {
      const response = await fetch("/api/health/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          dailyFood: foodLogs.map(f => `${f.foodName} (${f.weightGrams}g, ${f.calories}kcal)`).join(", "),
          physicalWork: physicsWork,
          currentWeight
        })
      });

      if (!response.ok) {
        throw new Error("Unable to formulate diet matrix advice.");
      }
      const data = await response.json();
      setHealthPlan(data);
    } catch (err: any) {
      console.error(err);
      setPlanError(err.message || "Failed to analyze healthy diet parameters.");
    } finally {
      setGeneratingPlan(false);
    }
  };

  const loggedCalsToday = foodLogs.reduce((acc, f) => acc + f.calories, 0);
  const loggedProteinToday = foodLogs.reduce((acc, f) => acc + f.protein, 0);

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            🍏 Diet & Physical Coach
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Evaluate heights/weights for age parameters, audit daily calorie density, and capture age-based cardio/weight routines.
          </p>
        </div>
        <button
          id="health-coaching-btn"
          onClick={handleGenerateHealthPlan}
          disabled={generatingPlan}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
        >
          {generatingPlan ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>Request Healthy Diet & Exercises Plan</span>
        </button>
      </div>

      {/* Main Stats Bento Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Height-to-Weight Indicator & Health Risks (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Level Meter (Skinny | Fit | Obese) */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5">
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Body Fitness Proportions</h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded">
                <span className="text-slate-400 block mb-0.5 font-medium uppercase text-[10px]">Registered Height</span>
                <span className="font-bold text-sm tracking-tight text-slate-700 dark:text-slate-200">{profile.height} cm</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded relative group">
                <span className="text-slate-400 block mb-0.5 font-medium uppercase text-[10px]">Daily Weight Scale</span>
                <div className="flex items-center gap-2">
                  <input
                    id="current-weight-input"
                    type="number"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(parseFloat(e.target.value) || 0)}
                    className="w-16 font-bold text-sm bg-transparent outline-none text-slate-700 dark:text-slate-200 border-b border-dashed border-slate-310"
                  />
                  <span className="font-semibold text-slate-550 text-xs">kg</span>
                </div>
              </div>
            </div>

            {/* Level Meter Box representation */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <span className="text-amber-500">Skinny</span>
                <span className="text-emerald-500">Fit Center</span>
                <span className="text-rose-500">Obese</span>
              </div>

              {/* Slider rail */}
              <div className="relative h-6 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border dark:border-slate-700 flex">
                <div className="w-[33%] h-full bg-amber-500/20" />
                <div className="w-[33%] h-full bg-emerald-500/20" />
                <div className="w-[34%] h-full bg-rose-500/20" />
                {/* sliding needle pointer */}
                <div 
                  className="absolute top-0 bottom-0 w-1.5 bg-slate-800 dark:bg-slate-50 shadow-md transition-all duration-300"
                  style={{ left: `${sliderPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Calculated BMI Score: <strong className="text-slate-755 dark:text-slate-200">{bmi}</strong></span>
                <span className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${colorClass}`}>
                  Status: {bodyLevel}
                </span>
              </div>
            </div>

            {/* Age context warning note */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded text-xs space-y-1 text-slate-650 dark:text-slate-350 leading-relaxed">
              <div className="font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                <Scale className="w-3.5 h-3.5 text-amber-500" />
                Proportional Risk Factors For Age {profile.age}
              </div>
              <p className="text-[11px]">
                Height-to-weight alignment decreases cardiovascular risk markers as you age. Keep BMI between <strong className="text-emerald-500">18.5 - 24.9</strong> and balance metabolic load with direct physical exercise routines daily.
              </p>
            </div>
          </div>

          {/* Activity / Exertion Log card */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <h3 className="font-semibold text-sm text-slate-855 dark:text-slate-100 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-amber-500" />
              Physical Work / Activity Log
            </h3>
            <p className="text-xs text-slate-400">
              Type or describe critical physical tasks completed today (such as industrial labor hours, agricultural duties, cleaning, moving boxes, or sports sprints).
            </p>
            <textarea
              id="exertion-activity-input"
              rows={3}
              value={physicsWork}
              onChange={(e) => setPhysicsWork(e.target.value)}
              placeholder="e.g. Worked 8 hours standing in packaging line + 45 mins cardio workout"
              className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none focus:border-amber-500 text-slate-700 dark:text-slate-300"
            />
            {/* Activity/Exertion instruction updates */}
            <div className="flex justify-between items-center text-[10.5px]">
              <span className="text-slate-450">Updated metrics are integrated in AI Diet formulations.</span>
              <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-mono py-0.5 px-2 rounded">
                Active context
              </span>
            </div>
          </div>

          {/* Contextual Diet & Physical Assistant */}
          <AiCoachChat
            profile={profile}
            username={username}
            section="health"
            coachName="Diet & Gym Coach"
            themeColor="rose"
            placeholder="Ask customized fitness meal plan, hydration goals, or reps guide..."
          />

        </div>

        {/* RIGHT COLUMN: Calorie analyzer & Diet Recommendations (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Food Scanner & Calorie Counter by Image/Details */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Nutrition Calorie Calculator</h3>
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                Gemini Vision Powered
              </span>
            </div>

            <form onSubmit={handleCalculateCalories} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                <div className="sm:col-span-8">
                  <label className="block text-[10px] text-slate-400 font-medium mb-1">Food name/description</label>
                  <input
                    id="calc-food-desc"
                    type="text"
                    required={!calcImageBase64}
                    placeholder="e.g. 2 pieces of sourdough and smashed avocado"
                    value={calcFoodName}
                    onChange={(e) => setCalcFoodName(e.target.value)}
                    className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[10px] text-slate-400 font-medium mb-1">Grams Weight</label>
                  <input
                    id="calc-food-weight"
                    type="number"
                    min="1"
                    placeholder="Weight (g)"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="w-full p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none"
                  />
                </div>
              </div>

              {/* Photo uploader input */}
              <div className="border border-dashed border-slate-200 dark:border-slate-800 hover:border-amber-500 rounded-xl p-4 text-center cursor-pointer transition-all" onClick={triggerFileSelect}>
                <input
                  id="calc-image-uploader"
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                />
                
                {calcImageBase64 ? (
                  <div className="space-y-2">
                    <img src={calcImageBase64} alt="Scanned portion preview" className="max-h-24 mx-auto rounded-lg object-cover" />
                    <span className="text-[10px] text-amber-500 block">Food picture attached successfully! Click submit or select another file.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5 py-4">
                    <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                    <span className="text-xs text-slate-500 block">Drag or select food photo to calculate properties</span>
                    <span className="text-[10px] text-slate-400">Supports .png, .jpg, .webp</span>
                  </div>
                )}
              </div>

              {calcError && (
                <div className="text-xs text-rose-500 bg-rose-50 p-2 rounded">
                  {calcError}
                </div>
              )}

              <div className="flex justify-between items-center pt-1 border-t border-slate-100 dark:border-slate-850">
                <span className="text-[10px] text-slate-400">Specifying weight helps estimate precision.</span>
                <button
                  id="run-calc-calories-btn"
                  type="submit"
                  disabled={calculatingCalories}
                  className="px-4 py-2 bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {calculatingCalories ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Calculate Calories & Macros</span>
                </button>
              </div>
            </form>

            {/* Simulated Scanner Response breakdown */}
            {calcResult && (
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3.5 text-xs">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight">Analyzed: {calcResult.foodItemName}</span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-mono font-bold">Health Index: {calcResult.healthScore || 7}/10</span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  <div className="p-2 bg-white dark:bg-slate-900 rounded shadow-xs">
                    <span className="block text-[8px] text-slate-400 uppercase">Calories</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">{calcResult.calories} kcal</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded shadow-xs">
                    <span className="block text-[8px] text-slate-400 uppercase">Protein</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">{calcResult.proteinGrams}g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded shadow-xs">
                    <span className="block text-[8px] text-slate-400 uppercase">Carbs</span>
                    <span className="font-bold text-indigo-500">{calcResult.carbsGrams}g</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-slate-900 rounded shadow-xs">
                    <span className="block text-[8px] text-slate-400 uppercase">Fat</span>
                    <span className="font-bold text-rose-500">{calcResult.fatGrams}g</span>
                  </div>
                </div>

                {calcResult.micronutrients && calcResult.micronutrients.length > 0 && (
                  <div className="flex flex-wrap gap-1 text-[10px] text-slate-500 font-mono">
                    <span>Key Micros:</span>
                    {calcResult.micronutrients.map((m: string, i: number) => (
                      <span key={i} className="bg-slate-100 px-1.5 py-0.2 rounded">{m}</span>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-slate-650 dark:text-slate-400 italic">
                  "{calcResult.verdict}"
                </p>

                <button
                  id="append-meal-to-logs"
                  onClick={handleAddCalculatedToLogs}
                  className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-[11px] uppercase transition-all"
                >
                  Append Scanned portion into Daily Log List
                </button>
              </div>
            )}
          </div>

          {/* 2. Daily Log list */}
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-slate-855 dark:text-slate-100">Daily Food Intake Journal</h3>
              <span className="text-[10px] font-mono text-slate-405">Today's Total: <strong className="text-slate-800 dark:text-slate-200">{loggedCalsToday} kcal</strong> ({loggedProteinToday}g protein)</span>
            </div>

            {/* Quick Manual adding */}
            <form onSubmit={handleAddManualFood} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                id="manual-food-name"
                type="text"
                required
                placeholder="Meal description..."
                value={manualFoodName}
                onChange={(e) => setManualFoodName(e.target.value)}
                className="text-xs p-2 rounded bg-slate-50 dark:bg-slate-450 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100 sm:col-span-2"
              />
              <input
                id="manual-food-cals"
                type="number"
                required
                placeholder="Calories"
                value={manualCals}
                onChange={(e) => setManualCals(e.target.value)}
                className="text-xs p-2 rounded bg-slate-50 dark:bg-slate-450 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-100"
              />
              <button
                id="add-manual-food-btn"
                type="submit"
                className="bg-slate-900 text-white text-xs font-semibold py-2 rounded hover:bg-slate-800"
              >
                Log Meal
              </button>
            </form>

            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
              {foodLogs.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No meal elements recorded today.</p>
              ) : (
                foodLogs.map(f => (
                  <div key={f.id} className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 text-xs flex justify-between items-center border dark:border-slate-800">
                    <div>
                      <div className="font-semibold text-slate-700 dark:text-slate-200">{f.foodName}</div>
                      <div className="text-[10px] text-slate-400">{f.weightGrams}g | P: {f.protein}g | C: {f.carbs}g | F: {f.fat}g</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{f.calories} kcal</span>
                      <button id={`delete-food-${f.id}`} onClick={() => handleDeleteFoodLog(f.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Formulated AI Health Plan Panel */}
          {healthPlan && (
            <div className="bg-white dark:bg-slate-900 border border-amber-500/20 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-amber-500 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  AI Structured Diet Plan & Exercise Regime
                </span>
                <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 text-[10px] px-2.2 py-0.5 rounded font-mono font-bold uppercase">
                  Fitness Rating: {healthPlan.physicalFitnessScore}%
                </span>
              </div>

              {/* High level Advice */}
              <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed bg-amber-500/10 p-3 rounded-lg border border-amber-500/15">
                {healthPlan.dietAdvice}
              </p>

              {/* Diet list */}
              <div className="text-xs space-y-1.5">
                <h4 className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">Custom Age-Proportioned Daily Menu</h4>
                <div className="grid grid-cols-2 gap-2 font-mono text-[10.5px]">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded border dark:border-slate-800">
                    <span className="block font-semibold text-amber-500">Breakfast</span>
                    <span className="text-slate-650 dark:text-slate-400">{healthPlan.suggestedDietMenu?.breakfast}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded border dark:border-slate-800">
                    <span className="block font-semibold text-emerald-500">Lunch</span>
                    <span className="text-slate-650 dark:text-slate-400">{healthPlan.suggestedDietMenu?.lunch}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded border dark:border-slate-800">
                    <span className="block font-semibold text-indigo-500">Dinner</span>
                    <span className="text-slate-650 dark:text-slate-400">{healthPlan.suggestedDietMenu?.dinner}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded border dark:border-slate-800">
                    <span className="block font-semibold text-pink-500">Snacks & Hydration</span>
                    <span className="text-slate-650 dark:text-slate-400">{healthPlan.suggestedDietMenu?.snacks || "Fruits or raw nuts"}</span>
                  </div>
                </div>
              </div>

              {/* Exercises suggested */}
              <div className="pt-2 text-xs border-t border-slate-100 dark:border-slate-850 space-y-1.5">
                <h4 className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">Clinical Core Physical Workouts For Age {profile.age}</h4>
                <div className="space-y-1.5">
                  {healthPlan.suggestedExercises?.map((ex: any, idx: number) => (
                    <div key={idx} className="p-2.5 bg-slate-5.0 dark:bg-slate-950 rounded border dark:border-slate-800 text-xs">
                      <div className="flex justify-between items-center font-semibold">
                        <span className="text-slate-800 dark:text-slate-200">{ex.name}</span>
                        <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 text-[10px] px-1.5 py-0.2 rounded font-mono">{ex.repDuration}</span>
                      </div>
                      <p className="text-[11px] text-slate-505 dark:text-slate-400 mt-1">{ex.description}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
