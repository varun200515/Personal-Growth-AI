export interface UserProfile {
  name: string;
  email: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  country: string;
  countryCode: string;
  phoneNumber: string;
  address: string;
  skills: string; // Comma separated tags e.g. "React, Node.js, Python"
  registeredDailyBudget: number; // User's self-selected daily expense limit
  currencySymbol: string; // e.g. "₹", "$", "€", "£"
  currencyCode?: string; // e.g. "INR", "USD", "EUR", "GBP"
  gender?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: "necessary" | "unnecessary";
  date: string;
}

export interface Investment {
  stocks: number;
  gold: number;
  property: number;
  tuition: number;
  hospital: number;
}

export interface Emi {
  id: string;
  name: string;
  amount: number;
  dueDate: string; // e.g. "2026-06-25"
}

export interface Loan {
  id: string;
  name: string;
  principalAmount: number;
  outstandingAmount: number;
  interestRate: number; // % e.g. 8.5
}

export interface FoodIntake {
  id: string;
  foodName: string;
  weightGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface AtsResult {
  atsScore: number;
  verdict: string;
  keyStrengths: string[];
  gaps: string[];
  tailoringSuggestions: string;
  suggestedBulletPoints: string[];
}

export interface Milestone {
  title: string;
  timeline: string;
  topics: string[];
  actionItems: string[];
  learningResources: string[];
}

export interface RoadmapResult {
  summary: string;
  expectedNextSteps: string;
  milestones: Milestone[];
  jobTips: string[];
}

export interface DailyScheduleItem {
  day: string;
  timeSpent: string;
  focus: string;
  topics: string[];
  subtopics: string[];
  exercise: string;
}

export interface SkillScheduleResult {
  skillName: string;
  daysToLearn: number;
  overallStructure: string;
  dailySchedule: DailyScheduleItem[];
  resources: string[];
}

