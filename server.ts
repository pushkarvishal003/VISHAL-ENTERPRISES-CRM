import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

// Mongoose Lazy Initialization Helper
let isMongooseConnected = false;
let mongooseErrorNotice: string | null = null;

// Define Mongoose Schema for CRM State in MongoDB Atlas
const CrmStateSchema = new mongoose.Schema({
  key: { type: String, default: "primary_crm_state", unique: true },
  data: { type: mongoose.Schema.Types.Mixed },
  lastSavedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const CrmStateModel = mongoose.models.CrmState || mongoose.model("CrmState", CrmStateSchema);

async function connectMongoose() {
  if (isMongooseConnected) return true;
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    return false;
  }
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isMongooseConnected = true;
    mongooseErrorNotice = null;
    console.log("Successfully connected to MongoDB Atlas via Mongoose!");

    // Check if MongoDB has stored state on connect
    try {
      const doc = await CrmStateModel.findOne({ key: "primary_crm_state" } as any);
      if (doc && (doc as any).data) {
        console.log("[MONGOOSE SYNC] Found CRM database document in MongoDB Atlas.");
      }
    } catch (e) {
      console.warn("[MONGOOSE SYNC] Init query note:", e);
    }

    return true;
  } catch (err: any) {
    isMongooseConnected = false;
    mongooseErrorNotice = err?.message || String(err);
    console.warn("Mongoose connection notice (MongoDB Atlas IP Whitelist check may be needed):", mongooseErrorNotice);
    return false;
  }
}

const app = express();
const PORT = 3000;

// Set up larger limit for base64 file uploads (PDFs, Images, Avatars)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Database persistent JSON storage path
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

// Define Sample Initial Data
const defaultDb = {
  admin: {
    userId: "admin2026",
    password: "Vishal1234@$",
    otpVerified: true,
    registered: true
  },
  clients: [],
  loans: [],
  employees: [],
  dsas: [],
  branches: [],
  attendance: [],
  leaves: [],
  notifications: [
    { id: "NOTIF1", title: "CRM Workspace Live", message: "Vishal Enterprises CRM initialized successfully. Start by registering employees, DSAs, and branches.", time: new Date().toLocaleString("en-IN") }
  ],
  permissions: {
    "Manager": ["Dashboard", "Customer Management", "Loan Management", "Employee Management", "Reports"],
    "Branch Manager": ["Dashboard", "Customer Management", "Loan Management", "Reports", "DSA Partner Panel"],
    "Team Leader": ["Dashboard", "Customer Management", "Loan Management"],
    "Loan Officer": ["Customer Management", "Loan Management"],
    "Sales Executive": ["Customer Management", "Loan Management"],
    "DSA": ["DSA Partner Panel", "Customer Management", "Loan Management"],
    "Field Executive": ["Customer Management"],
    "Telecaller": ["Customer Management"],
    "Accountant": ["Dashboard", "Commission Management"],
    "HR Executive": ["Employee Management", "Reports"]
  }
};

// Database Read/Write Helpers
function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), "utf8");
  } else {
    // If database exists, verify we don't have obsolete static accounts or empty schema structures
    try {
      const data = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
      let updated = false;

      // Purge any legacy hardcoded demo IDs so only Admin-created dynamic IDs can login
      if (data.employees && data.employees.some((e: any) => e.userId === "rajesh2026" || e.userId === "kiran2026")) {
        data.employees = [];
        data.attendance = [];
        data.leaves = [];
        updated = true;
      }
      if (data.dsas && data.dsas.some((d: any) => d.userId === "amitdsa")) {
        data.dsas = [];
        updated = true;
      }
      if (data.branches && data.branches.some((b: any) => b.userId === "branch")) {
        data.branches = [];
        updated = true;
      }

      // Enforce default Admin username and password
      if (!data.admin || data.admin.userId !== "admin2026" || data.admin.password !== "Vishal1234@$") {
        data.admin = {
          mobile: "7645862234",
          userId: "admin2026",
          password: "Vishal1234@$",
          otp: "764586",
          otpVerified: true,
          registered: true
        };
        updated = true;
      }

      if (updated) {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
        console.log("[VISHAL CRM INIT] Cleansed legacy mock credentials and verified admin2026 in JSON DB.");
      }
    } catch (e) {
      console.error("[VISHAL CRM INIT] Error sanitizing db file on start:", e);
    }
  }
}

function getDb() {
  initDb();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw);
}

function saveDb(data: any) {
  initDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");

  // Asynchronously sync with Mongoose MongoDB Atlas if configured
  if (process.env.MONGODB_URI) {
    connectMongoose().then((connected) => {
      if (connected) {
        CrmStateModel.updateOne(
          { key: "primary_crm_state" } as any,
          { data, lastSavedAt: new Date() },
          { upsert: true }
        ).then(() => {
          console.log("[MONGOOSE SYNC] Stored latest CRM update to MongoDB Atlas collection.");
        }).catch((err) => {
          console.warn("[MONGOOSE SYNC ERROR] Failed to sync to MongoDB Atlas:", err?.message);
        });
      }
    }).catch(() => {});
  }
}

// Lazy Initialize Gemini API client to prevent startup crash if API key is missing
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// API Routes
app.get("/api/mongoose-status", async (req, res) => {
  const connected = await connectMongoose();
  res.json({
    installed: true,
    connected,
    mongoUriConfigured: Boolean(process.env.MONGODB_URI),
    mongooseVersion: mongoose.version,
    readyState: mongoose.connection.readyState, // 0: disconnected, 1: connected, 2: connecting, 3: disconnecting
    error: mongooseErrorNotice,
    ipWhitelistGuide: mongooseErrorNotice?.includes("MongooseServerSelectionError") || mongooseErrorNotice?.includes("whitelisted")
      ? "In MongoDB Atlas -> Network Access -> Add IP Address -> set to 0.0.0.0/0 (Allow Access from Anywhere)"
      : null
  });
});

app.get("/api/db", (req, res) => {
  try {
    const db = getDb();
    res.json(db);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/db/get", (req, res) => {
  try {
    const db = getDb();
    res.json(db);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/auth/state", (req, res) => {
  try {
    const db = getDb();
    res.json({ registered: db.admin.registered });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/reset", (req, res) => {
  try {
    // Reset admin configuration to active default
    const db = getDb();
    db.admin = {
      mobile: "7645862234",
      userId: "admin2026",
      password: "Vishal1234@$",
      otp: "764586",
      otpVerified: true,
      registered: true
    };
    db.employees = [];
    db.dsas = [];
    db.branches = [];
    db.clients = [];
    db.loans = [];
    db.attendance = [];
    db.leaves = [];
    db.notifications = [
      { id: "NOTIF_RESET", title: "CRM Reset Completed", message: "Database reset completed. Login using admin2026 / Vishal1234@$.", time: new Date().toLocaleString("en-IN") }
    ];
    saveDb(db);
    res.json({ success: true, message: "CRM database successfully reset. Use admin2026 to log in." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/db/update", (req, res) => {
  try {
    saveDb(req.body);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin OTP Handlers
app.post("/api/auth/otp/send", (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile || mobile.length < 10) {
      return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
    }
    const db = getDb();
    // Generate a 6-digit random OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    db.admin.mobile = mobile;
    db.admin.otp = otp;
    db.admin.otpVerified = false;
    saveDb(db);

    console.log(`[VISHAL ENTERPRISES OTP GATEWAY] Admin verification code: ${otp}`);
    res.json({ success: true, otp, message: "OTP sent successfully." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/otp/verify", (req, res) => {
  try {
    const { mobile, otp } = req.body;
    const db = getDb();
    if (db.admin.mobile === mobile && db.admin.otp === otp) {
      db.admin.otpVerified = true;
      saveDb(db);
      res.json({ success: true, message: "OTP verified successfully. Please configure your Super Admin credentials." });
    } else {
      res.status(400).json({ error: "Invalid OTP. Please check the entered 6-digit code." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

function validateServerUserId(userId: string): { valid: boolean; message?: string } {
  if (!userId || userId.length < 8) return { valid: false, message: "User ID must be at least 8 characters long." };
  if (!/[A-Z]/.test(userId)) return { valid: false, message: "User ID must contain at least one uppercase letter (A-Z)." };
  if (!/[a-z]/.test(userId)) return { valid: false, message: "User ID must contain at least one lowercase letter (a-z)." };
  if (!/[0-9]/.test(userId)) return { valid: false, message: "User ID must contain at least one number (0-9)." };
  return { valid: true };
}

function validateServerPassword(password: string): { valid: boolean; message?: string } {
  if (!password || password.length < 8) return { valid: false, message: "Password must be at least 8 characters long." };
  if (!/[A-Z]/.test(password)) return { valid: false, message: "Password must contain at least one uppercase letter (A-Z)." };
  if (!/[a-z]/.test(password)) return { valid: false, message: "Password must contain at least one lowercase letter (a-z)." };
  if (!/[0-9]/.test(password)) return { valid: false, message: "Password must contain at least one number (0-9)." };
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) return { valid: false, message: "Password must contain at least one special character (e.g. @, #, $, %, !)." };
  return { valid: true };
}

app.post("/api/auth/admin/register", (req, res) => {
  try {
    const { userId, password } = req.body;
    const db = getDb();
    if (!db.admin.otpVerified) {
      return res.status(400).json({ error: "OTP verification is pending. Please verify OTP first." });
    }
    const uRes = validateServerUserId(userId);
    if (!uRes.valid) return res.status(400).json({ error: uRes.message });

    const pRes = validateServerPassword(password);
    if (!pRes.valid) return res.status(400).json({ error: pRes.message });

    db.admin.userId = userId;
    db.admin.password = password;
    db.admin.registered = true;
    db.admin.otpVerified = false; // reset verification status for security
    db.admin.otp = "";
    saveDb(db);
    res.json({ success: true, message: "Super Admin credentials configured successfully. You may now log in." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Unified Login Endpoint
app.post("/api/auth/login", (req, res) => {
  try {
    const { role, userId, password, department, designation } = req.body;
    const db = getDb();

    if (role === "admin") {
      if (!db.admin.registered) {
        return res.status(400).json({ error: "Super Admin registration is not completed. Please register via OTP first." });
      }
      if (db.admin.userId === userId && db.admin.password === password) {
        return res.json({
          success: true,
          role: "admin",
          user: {
            id: "ADM001",
            name: "Super Admin",
            userId: db.admin.userId,
            mobile: db.admin.mobile,
          },
        });
      }
      return res.status(401).json({ error: "user id and password incorrect please contact your managar ya admin" });
    }

    if (role === "branch") {
      // Direct login using created branch accounts - supports Branch User ID or Mobile Contact
      const matchedBranch = db.branches?.find(
        (b: any) => (b.userId === userId || b.mobile === userId) && b.password === password
      );
      if (matchedBranch) {
        return res.json({
          success: true,
          role: "branch",
          user: matchedBranch,
        });
      }
      return res.status(401).json({ error: "user id and password incorrect please contact your managar ya admin" });
    }

    if (role === "staff") {
      // Direct login using created staff accounts - supports Staff User ID or Mobile Contact
      const matchedEmp = db.employees.find(
        (e: any) =>
          (e.userId === userId || e.mobile === userId) &&
          e.password === password &&
          e.department === department &&
          e.role === designation
      );
      if (matchedEmp) {
        if (matchedEmp.blocked) {
          return res.status(403).json({ error: "Your account is temporarily blocked. Please contact the Admin." });
        }
        return res.json({
          success: true,
          role: "staff",
          user: matchedEmp,
        });
      }
      return res.status(401).json({ error: "user id and password incorrect please contact your managar ya admin" });
    }

    if (role === "dsa") {
      // Direct login using created DSA accounts - supports DSA User ID or Mobile Contact
      const matchedDsa = db.dsas.find(
        (d: any) => (d.userId === userId || d.mobile === userId) && d.password === password
      );
      if (matchedDsa) {
        if (matchedDsa.blocked) {
          return res.status(401).json({ error: "user id and password incorrect please contact your managar ya admin" });
        }
        return res.json({
          success: true,
          role: "dsa",
          user: matchedDsa,
        });
      }
      return res.status(401).json({ error: "user id and password incorrect please contact your managar ya admin" });
    }

    return res.status(400).json({ error: "Invalid login role specified." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Branch Self-Registration Endpoint
app.post("/api/branches/register", (req, res) => {
  try {
    const { name, head, userId, password, mobile, email, address, customId } = req.body;

    if (!name || !head || !userId || !password || !mobile) {
      return res.status(400).json({ error: "Please fill in all required fields (Branch Name, Manager, User ID, Password, Mobile)." });
    }

    const uRes = validateServerUserId(userId);
    if (!uRes.valid) return res.status(400).json({ error: uRes.message });

    const pRes = validateServerPassword(password);
    if (!pRes.valid) return res.status(400).json({ error: pRes.message });

    const db = getDb();
    if (!db.branches) db.branches = [];

    // Check if branch user ID or mobile already exists
    const exists = db.branches.some(
      (b: any) => b.userId === userId || b.mobile === mobile || (customId && b.id === customId)
    );

    if (exists) {
      return res.status(400).json({ error: "A branch with this User ID, Mobile Number, or Branch ID already exists." });
    }

    const newBranch = {
      id: customId && customId.trim() !== "" ? customId.trim() : `BRN${100 + db.branches.length + 1}`,
      name,
      head,
      userId,
      password,
      mobile,
      email: email || "",
      address: address || "",
      kycStatus: "Pending",
      createdAt: new Date().toLocaleDateString("en-IN")
    };

    db.branches.push(newBranch);
    if (!db.serviceRequests) db.serviceRequests = [];
    db.serviceRequests.unshift({
      id: `SRV_BRN_${Date.now()}`,
      type: "Branch Registration",
      requesterType: "branch",
      requesterId: newBranch.id,
      requesterName: `${name} (${head})`,
      mobile,
      email: email || "",
      city: address || "",
      title: `New Branch ID Registration: ${name} [${newBranch.id}]`,
      description: `New Branch Office registration submitted by ${head}. Mobile: ${mobile}, Email: ${email || 'N/A'}, Address: ${address || 'N/A'}. User ID: ${userId}. Pending Admin Review & KYC Approval.`,
      status: "Pending",
      createdAt: new Date().toLocaleString("en-IN")
    });
    db.notifications.unshift({
      id: `NOTIF_BRN_${Date.now()}`,
      title: "New Branch Registered",
      message: `Branch '${name}' (${newBranch.id}) registered by ${head} (Mob: ${mobile}). Pending Admin review.`,
      time: new Date().toLocaleString("en-IN")
    });

    saveDb(db);
    res.json({
      success: true,
      branch: newBranch,
      message: `Branch ID ${newBranch.id} registered successfully! You can now log in using User ID '${userId}'.`
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DSA Partner Self-Registration Endpoint
app.post("/api/dsa/register", (req, res) => {
  try {
    const { name, contactPerson, userId, password, mobile, email, city, commissionRate, customId } = req.body;

    if (!name || !userId || !password || !mobile) {
      return res.status(400).json({ error: "Please fill in all required fields (Agency/DSA Name, User ID, Password, Mobile)." });
    }

    const uRes = validateServerUserId(userId);
    if (!uRes.valid) return res.status(400).json({ error: uRes.message });

    const pRes = validateServerPassword(password);
    if (!pRes.valid) return res.status(400).json({ error: pRes.message });

    const db = getDb();
    if (!db.dsas) db.dsas = [];

    // Check if DSA user ID or mobile already exists
    const exists = db.dsas.some(
      (d: any) => d.userId === userId || d.mobile === mobile || (customId && d.dsaId === customId)
    );

    if (exists) {
      return res.status(400).json({ error: "A DSA Partner with this User ID, Mobile Number, or DSA ID already exists." });
    }

    const newDsaId = customId && customId.trim() !== "" ? customId.trim() : `DSA${1000 + db.dsas.length + 1}`;

    const newDsa = {
      dsaId: newDsaId,
      name,
      contactPerson: contactPerson || name,
      mobile,
      email: email || "",
      city: city || "",
      userId,
      password,
      kycStatus: "Pending",
      commissionRate: commissionRate || "2.5",
      documents: {},
      subDsas: [],
      createdAt: new Date().toLocaleDateString("en-IN")
    };

    db.dsas.push(newDsa);
    if (!db.serviceRequests) db.serviceRequests = [];
    db.serviceRequests.unshift({
      id: `SRV_DSA_${Date.now()}`,
      type: "DSA Registration",
      requesterType: "dsa",
      requesterId: newDsaId,
      requesterName: `${name} (${contactPerson || name})`,
      mobile,
      email: email || "",
      city: city || "",
      title: `New DSA Partner ID Registration: ${name} [${newDsaId}]`,
      description: `New DSA Partner registration submitted. Contact Person: ${contactPerson || name}, Mobile: ${mobile}, Email: ${email || 'N/A'}, City: ${city || 'N/A'}. User ID: ${userId}. Commission Rate: ${commissionRate || '2.5'}%. Pending Admin Review & KYC Approval.`,
      status: "Pending",
      createdAt: new Date().toLocaleString("en-IN")
    });
    db.notifications.unshift({
      id: `NOTIF_DSA_${Date.now()}`,
      title: "New DSA Partner Registered",
      message: `DSA Partner '${name}' (${newDsaId}) registered by ${contactPerson || name} (Mob: ${mobile}). Available in Admin & Branch Panels.`,
      time: new Date().toLocaleString("en-IN")
    });

    saveDb(db);
    res.json({
      success: true,
      dsa: newDsa,
      message: `DSA Partner ID ${newDsaId} registered successfully! You can now log in using User ID '${userId}'.`
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Gemini AI Helper Endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { prompt, context } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const aiClient = getGeminiClient();
    const systemInstruction = `
      You are the ultimate server-side AI Financial & Risk Analyst for "Vishal Enterprises", India's leading Loan Consultancy, Loan DSA, and Business Solutions provider.
      You process customer applications, evaluate credit risk profiles, analyze bank statement trends, perform smart verification, and provide high-value strategic recommendations to Loan Officers and DSA partners.
      Keep responses structured in clean markdown, highly professional, objective, actionable, and formatted elegantly for executive presentation.
    `;

    const fullPrompt = context 
      ? `Context details:\n${JSON.stringify(context, null, 2)}\n\nQuery/Instruction:\n${prompt}`
      : prompt;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("[GEMINI ERROR]", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response. Please ensure GEMINI_API_KEY is configured in your secrets." });
  }
});

// Vite Middleware for Hot Reloading during Dev, Static Serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", async () => {
    console.log(`Vishal Enterprises Full-Stack Server booted successfully.`);
    console.log(`Local Access URL: http://localhost:${PORT}`);
    // Connect to MONGODB if configured
    if (process.env.MONGODB_URI) {
      await connectMongoose();
    }
  });
}

startServer();
