import React, { useState, useEffect } from "react";
import { 
  Building2, 
  TrendingUp, 
  Users, 
  Landmark, 
  Settings, 
  Sliders, 
  Table, 
  LogOut, 
  Bell, 
  Sparkles, 
  Clock, 
  CheckSquare, 
  Menu, 
  X,
  AlertCircle,
  Sun,
  Moon,
  UserCheck,
  FileText,
  HelpCircle,
  ShieldCheck
} from "lucide-react";
import { DbState, Client, AuditLogItem } from "./types";

// Import Custom components
import RegistrationWizard from "./components/RegistrationWizard";
import PortalLogin from "./components/PortalLogin";
import DashboardView from "./components/DashboardView";
import ClientManagement from "./components/ClientManagement";
import LoanManagement from "./components/LoanManagement";
import EmployeeManagement from "./components/EmployeeManagement";
import DSAPartnerPanel from "./components/DSAPartnerPanel";
import BranchManagement from "./components/BranchManagement";
import MasterSettings from "./components/MasterSettings";
import ReportModule from "./components/ReportModule";
import KycVerificationPanel from "./components/KycVerificationPanel";
import DocumentLibrary from "./components/DocumentLibrary";
import ServiceRequestsPanel from "./components/ServiceRequestsPanel";
import AuditLogModule from "./components/AuditLogModule";
import GlobalSearchBar from "./components/GlobalSearchBar";
import UserDetailsModal from "./components/UserDetailsModal";
import ReferralLeadModal from "./components/ReferralLeadModal";

export default function App() {
  // Authentication & DB Sync State
  const [adminRegistered, setAdminRegistered] = useState<boolean | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [currentRole, setCurrentRole] = useState<string>("");
  const [dbState, setDbState] = useState<DbState | null>(null);

  // URL Referral Parameters check (Real-time Link Referral)
  const [urlReferral, setUrlReferral] = useState<{ refType: "staff" | "dsa"; refId: string } | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("ref_type");
    const id = params.get("ref_id");
    if ((type === "staff" || type === "dsa") && id) {
      return { refType: type, refId: id };
    }
    return null;
  });

  // Layout UI State
  const [activePanel, setActivePanel] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [selectedUserModal, setSelectedUserModal] = useState<{ id: string; type: "staff" | "dsa" | "branch" } | null>(null);

  // Theme matching staff profile (Blue, Black, Purple, Orange)
  const [themeColor, setThemeColor] = useState<"blue" | "black" | "purple" | "orange">("blue");
  const [brightness, setBrightness] = useState<number>(100);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("darkMode");
    return saved !== null ? saved === "true" : true;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  // Fetch initial auth state and database on mount
  useEffect(() => {
    fetchAuthState();
    fetchDbState();
  }, []);

  // Sync theme color with staff configuration
  useEffect(() => {
    if (currentUser && currentRole === "staff" && currentUser.color) {
      setThemeColor(currentUser.color);
    } else {
      setThemeColor("blue");
    }
  }, [currentUser, currentRole]);

  // Sync currentUser with latest dbState record for real-time KYC approvals
  useEffect(() => {
    if (!dbState || !currentUser) return;
    
    if (currentRole === "staff") {
      const latest = dbState.employees?.find(e => e.id === currentUser.id);
      if (latest && (latest.kycStatus !== currentUser.kycStatus || JSON.stringify(latest.documents) !== JSON.stringify(currentUser.documents))) {
        setCurrentUser(latest);
      }
    } else if (currentRole === "dsa") {
      const latest = dbState.dsas?.find(d => d.dsaId === currentUser.dsaId);
      if (latest && (latest.kycStatus !== currentUser.kycStatus || JSON.stringify(latest.documents) !== JSON.stringify(currentUser.documents))) {
        setCurrentUser(latest);
      }
    } else if (currentRole === "branch") {
      const latest = dbState.branches?.find(b => b.id === currentUser.id);
      if (latest && (latest.kycStatus !== currentUser.kycStatus || JSON.stringify(latest.documents) !== JSON.stringify(currentUser.documents))) {
        setCurrentUser(latest);
      }
    }
  }, [dbState, currentRole, currentUser]);

  const isKycRequired = () => {
    if (currentRole === "admin") return false;
    const kycReqList = dbState?.permissions?.["kyc_required"] || ["staff", "dsa", "branch"];
    return kycReqList.includes(currentRole);
  };

  const kycApproved = currentUser?.kycStatus === "Approved";
  const mustCompleteKyc = isKycRequired() && !kycApproved;

  useEffect(() => {
    if (mustCompleteKyc && activePanel !== "kyc") {
      setActivePanel("kyc");
    }
  }, [mustCompleteKyc, activePanel]);

  const fetchAuthState = async () => {
    try {
      const res = await fetch("/api/auth/state");
      const data = await res.json();
      setAdminRegistered(data.registered);
    } catch (err) {
      console.error("Auth status error:", err);
      setAdminRegistered(false);
    }
  };

  const fetchDbState = async () => {
    try {
      const res = await fetch("/api/db");
      const data = await res.json();
      if (res.ok) {
        setDbState(data);
      }
    } catch (err) {
      console.error("Database fetch error:", err);
    }
  };

  // Safe wrapper to commit database state changes back to server with audit tracking
  const handleUpdateDb = async (updatedDb: DbState) => {
    // Identify modified collections compared to current dbState
    const changedCollections: string[] = [];
    if (dbState) {
      const keys: (keyof DbState)[] = ['clients', 'loans', 'employees', 'dsas', 'branches', 'attendance', 'leaves', 'notifications', 'permissions', 'bankDocuments', 'serviceRequests'];
      keys.forEach((key) => {
        if (JSON.stringify(dbState[key]) !== JSON.stringify(updatedDb[key])) {
          changedCollections.push(key);
        }
      });
    }

    let newAuditLogs = updatedDb.auditLogs || dbState?.auditLogs || [];
    const callerAddedLog = updatedDb.auditLogs && updatedDb.auditLogs.length > (dbState?.auditLogs?.length || 0);

    if (!callerAddedLog) {
      const activeUserId = currentUser?.id || (currentUser as any)?.dsaId || currentUser?.userId || "ADMIN";
      const activeUserName = currentUser?.name || (currentRole === "admin" ? "System Administrator" : "Authenticated User");
      const activeRole = currentRole || "admin";
      const timestamp = new Date().toLocaleString("en-IN");
      const actionText = changedCollections.length > 0
        ? `Database Updated (${changedCollections.join(", ")})`
        : "Database Sync / System Update";

      const autoLog: AuditLogItem = {
        id: "AUDIT_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        timestamp,
        userId: String(activeUserId),
        userName: String(activeUserName),
        userRole: String(activeRole),
        action: actionText,
        details: changedCollections.length > 0
          ? `Modified collection(s): ${changedCollections.map(c => `${c} (${(updatedDb as any)[c]?.length ?? 0} items)`).join(", ")}`
          : "System state commit or metadata update",
        collectionsModified: changedCollections,
        changesCount: changedCollections.length
      };

      newAuditLogs = [autoLog, ...newAuditLogs];
    }

    const finalDbState: DbState = {
      ...updatedDb,
      auditLogs: newAuditLogs
    };

    setDbState(finalDbState); // update instantly client-side for ultra-responsive UI
    try {
      const res = await fetch("/api/db/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalDbState)
      });
      if (!res.ok) {
        console.error("Failed to persist database updates to node server.");
      }
    } catch (err) {
      console.error("Update DB network error:", err);
    }
  };

  // Full administrative db reset trigger
  const handleResetAdmin = async () => {
    if (confirm("Reset CRM database state and clear active admin setup? This requires completing the mobile OTP registration again.")) {
      try {
        const res = await fetch("/api/auth/reset", { method: "POST" });
        if (res.ok) {
          setCurrentUser(null);
          setCurrentRole("");
          setAdminRegistered(false);
          fetchAuthState();
          fetchDbState();
          alert("Database reset completed successfully!");
        }
      } catch (err) {
        alert("Reset failed: " + err);
      }
    }
  };

  const handleStaffAttendance = () => {
    if (!dbState || !currentUser) return;

    const todayStr = new Date().toISOString().split("T")[0];
    const updatedAttendance = [...dbState.attendance];

    if (!checkedIn) {
      // Check-In Action
      const record = {
        date: todayStr,
        empId: currentUser.id,
        name: currentUser.name,
        inTime: new Date().toLocaleTimeString("en-IN"),
        outTime: "--",
        hours: "9 Hours"
      };
      updatedAttendance.unshift(record);
      setCheckedIn(true);
      alert("Good morning! Your check-in attendance timestamp is verified.");
    } else {
      // Check-Out Action
      const idx = updatedAttendance.findIndex(a => a.empId === currentUser.id && a.date === todayStr);
      if (idx !== -1) {
        updatedAttendance[idx].outTime = new Date().toLocaleTimeString("en-IN");
      }
      setCheckedIn(false);
      alert("Check-out timestamp registered successfully. Have a great evening!");
    }

    handleUpdateDb({ ...dbState, attendance: updatedAttendance });
  };

  const handleClearNotification = (id: string) => {
    if (!dbState) return;
    const filtered = dbState.notifications.filter(n => n.id !== id);
    handleUpdateDb({ ...dbState, notifications: filtered });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentRole("");
    setActivePanel("dashboard");
  };

  // Loading state
  if (adminRegistered === null || !dbState) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-teal-400 gap-4">
        <Sparkles className="w-12 h-12 animate-spin" />
        <span className="font-display font-bold text-lg tracking-wider animate-pulse">Initializing Vishal Enterprises CRM Portal...</span>
      </div>
    );
  }

  // Registration wizard flow for brand new servers (if admin count is 0)
  if (!adminRegistered) {
    return (
      <RegistrationWizard 
        onSuccess={() => {
          setAdminRegistered(true);
          fetchDbState();
        }} 
      />
    );
  }

  // Unified login flow if not authenticated yet
  if (!currentUser) {
    return (
      <>
        <PortalLogin 
          onLoginSuccess={(user, role) => {
            setCurrentUser(user);
            setCurrentRole(role);
          }}
          onResetAdmin={handleResetAdmin}
        />
        {urlReferral && dbState && (
          <ReferralLeadModal
            refType={urlReferral.refType}
            refId={urlReferral.refId}
            dbState={dbState}
            onUpdateDb={handleUpdateDb}
            onClose={() => {
              setUrlReferral(null);
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
          />
        )}
      </>
    );
  }

  // Theme color styling mappings
  const themeStyles = {
    blue: "from-blue-600 to-indigo-700 bg-blue-600 text-blue-600 border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-600 focus:border-blue-600",
    black: "from-gray-800 to-black bg-gray-950 text-gray-900 border-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/20 hover:text-gray-900 focus:border-gray-950",
    purple: "from-purple-600 to-fuchsia-700 bg-purple-600 text-purple-600 border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/20 hover:text-purple-600 focus:border-purple-600",
    orange: "from-amber-500 to-orange-600 bg-orange-600 text-orange-600 border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/20 hover:text-orange-600 focus:border-orange-600"
  };

  const activeTheme = themeStyles[themeColor];

  // Permissions gate check helper
  const hasAccess = (panel: string) => {
    if (panel === "docs" || panel === "serviceRequests") return true;
    if (panel === "audit") return currentRole === "admin";
    if (currentRole === "admin") return true;

    if (currentRole === "staff") {
      const liveEmp = dbState?.employees?.find(e => e.id === currentUser?.id || e.userId === currentUser?.userId);
      const perms = liveEmp?.permissions || currentUser?.permissions;

      if (perms && Array.isArray(perms)) {
        if (panel === "dashboard" || panel === "docs" || panel === "serviceRequests") return true;
        return perms.includes(panel);
      }

      return ["dashboard", "clients", "loans", "reports", "docs", "serviceRequests"].includes(panel);
    }

    // Use dynamic admin permissions if present
    if (dbState?.permissions?.[currentRole]) {
      if (dbState.permissions[currentRole].includes(panel)) return true;
    }

    if (currentRole === "branch") {
      return ["dashboard", "clients", "loans", "reports", "dsa", "hrms", "branchOffices", "docs", "serviceRequests"].includes(panel);
    }
    if (currentRole === "dsa") {
      return ["dashboard", "clients", "loans", "dsa", "reports", "docs", "serviceRequests"].includes(panel);
    }
    if (currentRole === "staff") {
      return ["dashboard", "clients", "loans", "reports", "branchOffices", "docs", "serviceRequests"].includes(panel);
    }
    return false;
  };

  return (
    <div className={`min-h-screen ${darkMode ? "dark" : ""} bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100`}>
      
      {/* Primary Shell */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Sidebar Drawer */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0">
          
          {/* Sidebar Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">VISHAL ENTERPRISES</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Enterprise CRM v2.0</p>
            </div>
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`flex-1 p-4 space-y-1 ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
            
            {mustCompleteKyc ? (
              <div className="bg-rose-950/30 p-4 rounded-xl border border-rose-900/60 mb-3 text-center space-y-2">
                <span className="text-rose-400 text-xs font-bold block uppercase tracking-wider animate-pulse">KYC Verification Required</span>
                <p className="text-[10px] text-gray-400">Please complete identity verification to unlock full CRM features.</p>
                <button
                  onClick={() => { setActivePanel("kyc"); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                    activePanel === "kyc" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  Verify KYC Now
                </button>
              </div>
            ) : (
              <>
                {hasAccess("dashboard") && (
                  <button
                    onClick={() => { setActivePanel("dashboard"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "dashboard" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Dashboard Overview
                  </button>
                )}

                {hasAccess("clients") && (
                  <button
                    onClick={() => { setActivePanel("clients"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "clients" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    Client Management
                  </button>
                )}

                {hasAccess("loans") && (
                  <button
                    onClick={() => { setActivePanel("loans"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "loans" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Landmark className="w-4 h-4" />
                    Loan Management
                  </button>
                )}

                {hasAccess("hrms") && (
                  <button
                    onClick={() => { setActivePanel("hrms"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "hrms" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    HRMS Portal
                  </button>
                )}

                {hasAccess("dsa") && (
                  <button
                    onClick={() => { setActivePanel("dsa"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "dsa" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    DSA Partner
                  </button>
                )}

                {hasAccess("branchOffices") && (
                  <button
                    onClick={() => { setActivePanel("branchOffices"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "branchOffices" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-amber-400" />
                    Branch Offices
                  </button>
                )}

                {hasAccess("creation") && (
                  <button
                    onClick={() => { setActivePanel("creation"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "creation" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Sliders className="w-4 h-4" />
                    Master Creation Settings
                  </button>
                )}

                {hasAccess("reports") && (
                  <button
                    onClick={() => { setActivePanel("reports"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "reports" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <Table className="w-4 h-4" />
                    MIS Reports / Downloads
                  </button>
                )}

                {hasAccess("docs") && (
                  <button
                    onClick={() => { setActivePanel("docs"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "docs" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <FileText className="w-4 h-4 text-amber-400" />
                    Bank Docs & Checklists
                  </button>
                )}

                {hasAccess("serviceRequests") && (
                  <button
                    onClick={() => { setActivePanel("serviceRequests"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "serviceRequests" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <HelpCircle className="w-4 h-4 text-emerald-400" />
                    Service Requests
                  </button>
                )}

                {hasAccess("audit") && (
                  <button
                    onClick={() => { setActivePanel("audit"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "audit" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Audit Log
                  </button>
                )}

                {currentRole !== "admin" && (
                  <button
                    onClick={() => { setActivePanel("kyc"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                      activePanel === "kyc" ? "bg-blue-600 text-white" : "hover:bg-slate-800/60"
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-emerald-500" />
                    KYC Verification
                    {currentUser?.kycStatus === "Approved" ? (
                      <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded font-extrabold uppercase ml-auto">Verified</span>
                    ) : (
                      <span className="w-2 h-2 bg-rose-500 rounded-full ml-auto animate-ping"></span>
                    )}
                  </button>
                )}
              </>
            )}

          </nav>

          {/* Sidebar Footer User session profile details */}
          <div className="p-4 border-t border-slate-800 space-y-3">
            
            {/* Brightness Control Widget */}
            <div className="bg-slate-850 p-3 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} /> Screen Brightness
                </span>
                <span>{brightness}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div className="bg-slate-850/60 p-3 rounded-xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 font-bold text-sm text-white">
                {currentUser.name ? currentUser.name.substring(0, 2).toUpperCase() : "AD"}
              </div>
              <div className="overflow-hidden">
                <span className="font-semibold text-white text-xs block truncate">{currentUser.name || "Default Admin"}</span>
                <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider">{currentRole} Portal</span>
              </div>
            </div>

            {/* Attendance trigger button for Staff */}
            {currentRole === "staff" && (
              <button
                onClick={handleStaffAttendance}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  checkedIn 
                    ? "bg-rose-100 text-rose-700 hover:bg-rose-200" 
                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {checkedIn ? "Clock Out Duty" : "Clock In Duty"}
              </button>
            )}

            <button
              onClick={handleLogout}
              className="w-full py-2 px-3 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-1.5 hover:bg-slate-850 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out Session
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          
          {/* Top Bar Navigation */}
          <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-gray-500 dark:text-gray-400 text-xs font-semibold hidden md:block">
                Corporate Office Console &bull; {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </div>
              <GlobalSearchBar
                dbState={dbState}
                onSelectUser={(u) => setSelectedUserModal(u)}
                onSelectClient={() => setActivePanel("clients")}
                onSelectLoan={() => setActivePanel("loans")}
              />
            </div>
            
            <div className="flex items-center gap-4 relative">
              
              {/* Brightness slider widget in top header */}
              <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-700">
                <Sun className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: "15s" }} />
                <span className="text-[10px] font-bold text-gray-400 hidden sm:inline">BRIGHTNESS:</span>
                <input
                  type="range"
                  min="30"
                  max="100"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-16 sm:w-20 h-1 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  title="Adjust screen brightness"
                />
                <span className="text-[10px] font-mono font-bold text-gray-500">{brightness}%</span>
              </div>

              {/* Dark/Light Mode Toggle Button */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-500 dark:text-amber-400 transition rounded-xl border border-gray-100 dark:border-gray-700 cursor-pointer"
                title="Toggle Dark/Light Mode"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span className="text-[10px] font-bold uppercase text-gray-400">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-800" />
                    <span className="text-[10px] font-bold uppercase text-gray-600">Dark</span>
                  </>
                )}
              </button>
              
              {/* Notification Alerts Bell Button */}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-500 hover:text-gray-850 dark:hover:text-white transition rounded-xl cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {dbState.notifications && dbState.notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
                )}
              </button>

              {/* Notification Pop-up card */}
              {showNotifications && (
                <div className="absolute right-0 top-11 w-80 bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-display font-bold text-xs uppercase text-gray-400">System Activity Logs</span>
                    <button onClick={() => setShowNotifications(false)} className="text-xs text-teal-600 hover:underline">Close</button>
                  </div>
                  <div className="space-y-3.5 max-h-72 overflow-y-auto">
                    {dbState.notifications && dbState.notifications.map((n) => (
                      <div key={n.id} className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl space-y-1 relative group">
                        <span className="font-bold text-xs text-gray-800 dark:text-white block">{n.title}</span>
                        <p className="text-[11px] text-gray-500 leading-normal">{n.message}</p>
                        <span className="text-[10px] text-gray-400 font-mono block mt-1">{n.time}</span>
                        <button
                          onClick={() => handleClearNotification(n.id)}
                          className="absolute right-2 top-2 text-[10px] text-rose-500 hover:underline font-bold opacity-0 group-hover:opacity-100 transition"
                        >
                          Clear
                        </button>
                      </div>
                    ))}
                    {(!dbState.notifications || dbState.notifications.length === 0) && (
                      <div className="text-center py-6 text-xs text-gray-400 italic">No new system messages logged.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </header>

          {/* Active Router Panels Container */}
          <div className="p-6 md:p-8 space-y-6">
            
            {activePanel === "dashboard" && (
              <DashboardView 
                dbState={dbState} 
                currentUser={currentUser} 
                currentRole={currentRole} 
                onNavigate={(panel) => setActivePanel(panel)}
                onOpenReferral={() => setActivePanel("dsa")}
              />
            )}

            {activePanel === "clients" && (
              <ClientManagement 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
              />
            )}

            {activePanel === "loans" && (
              <LoanManagement 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
                currentUser={currentUser} 
                currentRole={currentRole} 
              />
            )}

            {activePanel === "hrms" && (
              <EmployeeManagement 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
              />
            )}

            {activePanel === "dsa" && (
              <DSAPartnerPanel 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
                currentUser={currentUser} 
                currentRole={currentRole} 
              />
            )}

            {activePanel === "branchOffices" && (
              <BranchManagement 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
                currentUser={currentUser} 
                currentRole={currentRole} 
              />
            )}

            {activePanel === "creation" && currentRole === "admin" && (
              <MasterSettings 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb} 
              />
            )}

            {activePanel === "reports" && (
              <ReportModule 
                dbState={dbState} 
                onUpdateDb={handleUpdateDb}
                currentUser={currentUser}
                currentRole={currentRole}
              />
            )}

            {activePanel === "docs" && (
              <DocumentLibrary
                dbState={dbState}
                onUpdateDb={handleUpdateDb}
                currentUser={currentUser}
                currentRole={currentRole}
              />
            )}

            {activePanel === "serviceRequests" && (
              <ServiceRequestsPanel
                dbState={dbState}
                currentUser={currentUser}
                currentRole={currentRole}
                onUpdateDb={handleUpdateDb}
              />
            )}

            {activePanel === "audit" && currentRole === "admin" && (
              <AuditLogModule
                dbState={dbState}
                currentUser={currentUser}
              />
            )}

            {activePanel === "kyc" && (
              <KycVerificationPanel
                currentUser={currentUser}
                currentRole={currentRole}
                dbState={dbState}
                onUpdateDb={handleUpdateDb}
                onUpdateCurrentUser={(updatedUser) => setCurrentUser(updatedUser)}
              />
            )}

          </div>

        </main>
      </div>
      {selectedUserModal && (
        <UserDetailsModal
          userType={selectedUserModal.type === "dsa" ? "dsa" : "staff"}
          userId={selectedUserModal.id}
          dbState={dbState}
          currentRole={currentRole}
          onClose={() => setSelectedUserModal(null)}
          onUpdateDb={handleUpdateDb}
        />
      )}

      {urlReferral && dbState && (
        <ReferralLeadModal
          refType={urlReferral.refType}
          refId={urlReferral.refId}
          dbState={dbState}
          onUpdateDb={handleUpdateDb}
          onClose={() => {
            setUrlReferral(null);
            window.history.replaceState({}, document.title, window.location.pathname);
          }}
        />
      )}

      {brightness < 100 && (
        <div 
          className="fixed inset-0 pointer-events-none z-[99999] bg-black transition-opacity duration-200"
          style={{ opacity: (100 - brightness) / 100 }}
        />
      )}
    </div>
  );
}
