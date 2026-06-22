import mongoose, { Schema } from "mongoose";

// Profile Subdocument schema
const ProfileSchema = new Schema({
  name: { type: String, default: "Full Name" },
  email: { type: String, default: "" },
  age: { type: Number, default: 25 },
  height: { type: Number, default: 170 },
  weight: { type: Number, default: 70 },
  country: { type: String, default: "Global" },
  countryCode: { type: String, default: "+1" },
  phoneNumber: { type: String, default: "" },
  address: { type: String, default: "" },
  skills: { type: String, default: "React, Node.js" },
  registeredDailyBudget: { type: Number, default: 50 },
  currencySymbol: { type: String, default: "₹" },
  currencyCode: { type: String, default: "INR" },
  gender: { type: String, default: "Not Specified" },
  
  // Custom job target properties linked directly to profile
  targetRole: { type: String, default: "Senior Software Engineer" },
  targetCompany: { type: String, default: "Google" },
  companyExpectedSkills: { type: String, default: "React, TypeScript, System Design, Algorithms, Cloud Architecture" },
  pastedResume: { type: String, default: "" }
}, { _id: false });

// User Account Schema
const UserAccountSchema = new Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  profile: { type: ProfileSchema, default: () => ({}) }
}, { timestamps: true });

// Expense Ledger Schema
const ExpenseSchema = new Schema({
  username: { type: String, required: true, lowercase: true, index: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, enum: ["necessary", "unnecessary"], default: "necessary" },
  date: { type: String, required: true } // format YYYY-MM-DD
}, { timestamps: true });

// Food Intake Daily Schema
const FoodIntakeSchema = new Schema({
  username: { type: String, required: true, lowercase: true, index: true },
  foodName: { type: String, required: true },
  weightGrams: { type: Number, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fat: { type: Number, required: true },
  date: { type: String, required: true } // format YYYY-MM-DD
}, { timestamps: true });

// Chat conversations schema
const ChatMessageSchema = new Schema({
  username: { type: String, required: true, lowercase: true, index: true },
  section: { type: String, enum: ["finance", "career", "health"], required: true },
  role: { type: String, enum: ["user", "assistant"], required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

// Compile Models
export const UserAccount = mongoose.model("UserAccount", UserAccountSchema);
export const Expense = mongoose.model("Expense", ExpenseSchema);
export const FoodIntake = mongoose.model("FoodIntake", FoodIntakeSchema);
export const ChatMessage = mongoose.model("ChatMessage", ChatMessageSchema);
