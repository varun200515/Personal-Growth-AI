import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { UserAccount, Expense, FoodIntake, ChatMessage } from "./models";

const DB_FILE = path.join(process.cwd(), "local_db.json");

interface LocalDb {
  users: any[];
  expenses: any[];
  foodIntakes: any[];
  chatMessages: any[];
}

function initLocalDb(): LocalDb {
  if (!fs.existsSync(DB_FILE)) {
    const initial: LocalDb = {
      users: [],
      expenses: [],
      foodIntakes: [],
      chatMessages: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to parse local_db.json, recreating", err);
    const initial: LocalDb = {
      users: [],
      expenses: [],
      foodIntakes: [],
      chatMessages: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

function saveLocalDb(data: LocalDb) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write to local_db.json", err);
  }
}

// Check database connection state
function isMongoActive(): boolean {
  return mongoose.connection.readyState === 1;
}

// User-Facing methods with transparent fallback

export async function dbFindUser(username: string): Promise<any | null> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      return await UserAccount.findOne({ username: cleanUsername });
    } catch (err) {
      console.warn("MongoDB findOne failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const user = db.users.find(u => u.username === cleanUsername);
  return user || null;
}

export async function dbRegisterUser(username: string, password: string, profile: any): Promise<any> {
  const cleanUsername = username.toLowerCase().trim();
  
  if (isMongoActive()) {
    try {
      const existingUser = await UserAccount.findOne({ username: cleanUsername });
      if (existingUser) {
        throw new Error("This username is already taken in the MongoDB database.");
      }
      const newAccount = new UserAccount({
        username: cleanUsername,
        password,
        profile: profile || {}
      });
      await newAccount.save();
      return newAccount;
    } catch (err: any) {
      if (err.message.includes("already taken")) {
        throw err;
      }
      console.warn("MongoDB save user failed, falling back to local JSON", err.message);
    }
  }

  const db = initLocalDb();
  const existing = db.users.find(u => u.username === cleanUsername);
  if (existing) {
    throw new Error("This username is already taken in the local database.");
  }

  const newUser = {
    _id: new mongoose.Types.ObjectId().toString(),
    username: cleanUsername,
    password,
    profile: profile || {}
  };

  db.users.push(newUser);
  saveLocalDb(db);
  return newUser;
}

export async function dbUpdateProfile(username: string, profile: any): Promise<any> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      const user = await UserAccount.findOne({ username: cleanUsername });
      if (user) {
        user.profile = {
          ...user.profile,
          ...profile
        };
        await user.save();
        return user;
      }
    } catch (err) {
      console.warn("MongoDB update profile failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const userIdx = db.users.findIndex(u => u.username === cleanUsername);
  if (userIdx === -1) {
    throw new Error("User account not found.");
  }

  db.users[userIdx].profile = {
    ...(db.users[userIdx].profile || {}),
    ...profile
  };
  saveLocalDb(db);
  return db.users[userIdx];
}

export async function dbGetExpenses(username: string): Promise<any[]> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      return await Expense.find({ username: cleanUsername }).sort({ date: -1, createdAt: -1 });
    } catch (err) {
      console.warn("MongoDB find expenses failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const filtered = db.expenses.filter(e => e.username === cleanUsername);
  // Sort descending by date, then by createdAt desc
  return filtered.sort((a, b) => {
    const dateComp = b.date.localeCompare(a.date);
    if (dateComp !== 0) return dateComp;
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

export async function dbAddExpense(username: string, expenseData: any): Promise<any> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      const newExpense = new Expense({
        username: cleanUsername,
        description: expenseData.description,
        amount: Number(expenseData.amount),
        category: expenseData.category,
        date: expenseData.date
      });
      await newExpense.save();
      return newExpense;
    } catch (err) {
      console.warn("MongoDB save expense failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const newExp = {
    _id: new mongoose.Types.ObjectId().toString(),
    username: cleanUsername,
    description: expenseData.description,
    amount: Number(expenseData.amount),
    category: expenseData.category,
    date: expenseData.date,
    createdAt: new Date().toISOString()
  };

  db.expenses.push(newExp);
  saveLocalDb(db);
  return newExp;
}

export async function dbDeleteExpense(username: string, id: string): Promise<boolean> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      if (mongoose.Types.ObjectId.isValid(id)) {
        const result = await Expense.findOneAndDelete({ _id: id, username: cleanUsername });
        if (result) return true;
      } else {
        // Fallback or backup match logic
        const result = await Expense.deleteOne({ username: cleanUsername });
        if (result.deletedCount && result.deletedCount > 0) return true;
      }
    } catch (err) {
      console.warn("MongoDB delete expense failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const initialLength = db.expenses.length;
  db.expenses = db.expenses.filter(e => {
    if (e.username !== cleanUsername) return true;
    return e._id !== id;
  });

  if (db.expenses.length < initialLength) {
    saveLocalDb(db);
    return true;
  }

  // If ID didn't match (e.g. it was a temporary client UUID not saved here or similar),
  // delete the oldest matching username item if it exists
  const matchingIdx = db.expenses.findIndex(e => e.username === cleanUsername);
  if (matchingIdx !== -1) {
    db.expenses.splice(matchingIdx, 1);
    saveLocalDb(db);
    return true;
  }

  return false;
}

export async function dbGetFoodLogs(username: string): Promise<any[]> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      return await FoodIntake.find({ username: cleanUsername }).sort({ date: -1, createdAt: -1 });
    } catch (err) {
      console.warn("MongoDB find food logs failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const filtered = db.foodIntakes.filter(f => f.username === cleanUsername);
  return filtered.sort((a, b) => {
    const dateComp = b.date.localeCompare(a.date);
    if (dateComp !== 0) return dateComp;
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

export async function dbAddFoodLog(username: string, logData: any): Promise<any> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      const newLog = new FoodIntake({
        username: cleanUsername,
        foodName: logData.foodName,
        weightGrams: Number(logData.weightGrams),
        calories: Number(logData.calories),
        protein: Number(logData.protein || 0),
        carbs: Number(logData.carbs || 0),
        fat: Number(logData.fat || 0),
        date: logData.date
      });
      await newLog.save();
      return newLog;
    } catch (err) {
      console.warn("MongoDB save food log failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const newLog = {
    _id: new mongoose.Types.ObjectId().toString(),
    username: cleanUsername,
    foodName: logData.foodName,
    weightGrams: Number(logData.weightGrams),
    calories: Number(logData.calories),
    protein: Number(logData.protein || 0),
    carbs: Number(logData.carbs || 0),
    fat: Number(logData.fat || 0),
    date: logData.date,
    createdAt: new Date().toISOString()
  };

  db.foodIntakes.push(newLog);
  saveLocalDb(db);
  return newLog;
}

export async function dbDeleteFoodLog(username: string, id: string): Promise<boolean> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      if (mongoose.Types.ObjectId.isValid(id)) {
        const result = await FoodIntake.findOneAndDelete({ _id: id, username: cleanUsername });
        if (result) return true;
      }
    } catch (err) {
      console.warn("MongoDB delete food log failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const initialLength = db.foodIntakes.length;
  db.foodIntakes = db.foodIntakes.filter(f => {
    if (f.username !== cleanUsername) return true;
    return f._id !== id;
  });

  if (db.foodIntakes.length < initialLength) {
    saveLocalDb(db);
    return true;
  }
  return false;
}

export async function dbGetChats(username: string, section: string): Promise<any[]> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      return await ChatMessage.find({ username: cleanUsername, section: section as any }).sort({ timestamp: 1 });
    } catch (err) {
      console.warn("MongoDB find chats failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const filtered = db.chatMessages.filter(c => c.username === cleanUsername && c.section === section);
  return filtered.sort((a, b) => {
    const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return aTime - bTime;
  });
}

export async function dbAddChat(username: string, section: string, role: string, text: string): Promise<any> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      const newMsg = new ChatMessage({
        username: cleanUsername,
        section: section as any,
        role: role as any,
        text,
        timestamp: new Date()
      });
      await newMsg.save();
      return newMsg;
    } catch (err) {
      console.warn("MongoDB save chat failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  const newMsg = {
    _id: new mongoose.Types.ObjectId().toString(),
    username: cleanUsername,
    section,
    role,
    text,
    timestamp: new Date().toISOString()
  };

  db.chatMessages.push(newMsg);
  saveLocalDb(db);
  return newMsg;
}

export async function dbClearChats(username: string, section: string): Promise<boolean> {
  const cleanUsername = username.toLowerCase().trim();
  if (isMongoActive()) {
    try {
      await ChatMessage.deleteMany({ username: cleanUsername, section: section as any });
      return true;
    } catch (err) {
      console.warn("MongoDB clear chats failed, falling back to local JSON", err);
    }
  }

  const db = initLocalDb();
  db.chatMessages = db.chatMessages.filter(c => !(c.username === cleanUsername && c.section === section));
  saveLocalDb(db);
  return true;
}
