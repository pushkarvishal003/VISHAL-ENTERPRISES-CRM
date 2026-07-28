import React, { useState } from "react";
import { 
  Building2, 
  Search, 
  Plus, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  ShieldCheck, 
  FileText, 
  Key, 
  TrendingUp, 
  Users, 
  Landmark, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  RefreshCw, 
  Copy, 
  Eye, 
  EyeOff,
  UserCheck,
  Calendar,
  Lock
} from "lucide-react";
import { DbState, Branch } from "../types";
import { validateUserId, validatePassword } from "../utils/validation";

interface BranchManagementProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser: any;
  currentRole: string;
}

export default function BranchManagement({
  dbState,
  onUpdateDb,
  currentUser,
  currentRole
}: BranchManagementProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [kycFilter, setKycFilter] = useState<string>("ALL");
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  // New Branch Registration Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [bName, setBName] = useState("");
  const [bHead, setBHead] = useState("");
  const [bMobile, setBMobile] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bAddress, setBAddress] = useState("");
  const [bUserId, setBUserId] = useState("");
  const [bPassword, setBPassword] = useState("");
  const [bCustomId, setBCustomId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password Generator State inside Branch Detail Modal
  const [generatedPass, setGeneratedPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [passSaved, setPassSaved] = useState(false);

  const isAdmin = currentRole === "admin";
  const branches = dbState.branches || [];

  // Filter branches
  const filteredBranches = branches.filter((b) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = 
      !query ||
      b.name.toLowerCase().includes(query) ||
      b.id.toLowerCase().includes(query) ||
      b.head.toLowerCase().includes(query) ||
      (b.mobile && b.mobile.includes(query)) ||
      (b.address && b.address.toLowerCase().includes(query));

    const matchesKyc = kycFilter === "ALL" || (b.kycStatus || "Pending") === kycFilter;
    return matchesQuery && matchesKyc;
  });

  // Calculate per day live metrics for a specific branch (EXCLUDING ADMIN DATA)
  const getBranchPerDayMetrics = (branchId: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayFormatted = new Date().toLocaleDateString("en-IN");

    // All loans for this branch ONLY (exclude admin)
    const branchLoans = (dbState.loans || []).filter(l => {
      // Must belong to this branch or an employee/DSA of this branch
      if (l.focusEmpId === "ADM001" || l.focusEmpId === "admin2026") return false; // STRICTLY EXCLUDE ADMIN DATA
      const isBranchLoan = l.branchId === branchId || l.focusEmpId === branchId;
      const isEmpOfBranch = (dbState.employees || []).some(e => e.id === l.focusEmpId);
      return isBranchLoan || isEmpOfBranch;
    });

    // Today's loan applications
    const perDayLoanApply = branchLoans.filter(l => l.date === todayStr || l.date === todayFormatted).length;

    // Today's disbursed loans
    const todayDisbursedLoans = branchLoans.filter(l => 
      (l.status === "Disbursed" || l.status === "Closed") && 
      (l.date === todayStr || l.date === todayFormatted)
    );
    const perDayLoanDisbursedCount = todayDisbursedLoans.length;
    const perDayLoanDisbursedVal = todayDisbursedLoans.reduce((sum, l) => sum + parseFloat(l.amount || "0"), 0);

    // Today's sales (Total volume of applied loans today)
    const perDaySalesVal = branchLoans
      .filter(l => l.date === todayStr || l.date === todayFormatted)
      .reduce((sum, l) => sum + parseFloat(l.amount || "0"), 0);

    // Today's Client Logins / Onboarding for this branch
    const branchClients = (dbState.clients || []).filter(c => {
      if (c.registeredBy === "ADM001" || c.registeredBy === "admin2026") return false;
      return c.branchId === branchId || c.referredById === branchId;
    });
    const perDayClientLogin = branchClients.filter(c => c.referralDate === todayStr || c.referralDate === todayFormatted).length;

    // Today's Staff Hire / Active for this branch
    const branchStaff = (dbState.employees || []).filter(e => {
      if (e.id === "ADM001" || e.userId === "admin2026") return false;
      return (e as any).branchId === branchId;
    });
    const perDayStaffHire = branchStaff.filter(e => (e as any).createdAt === todayStr || (e as any).createdAt === todayFormatted).length;

    // Today's DSA Hire for this branch
    const branchDsas = (dbState.dsas || []).filter(d => {
      if (d.dsaId === "ADM001") return false;
      return (d as any).branchId === branchId;
    });
    const perDayDsaHire = branchDsas.filter(d => (d as any).createdAt === todayStr || (d as any).createdAt === todayFormatted).length;

    return {
      perDaySalesVal,
      perDayClientLogin,
      perDayStaffHire,
      perDayLoanApply,
      perDayLoanDisbursedCount,
      perDayLoanDisbursedVal,
      perDayDsaHire,
      totalBranchStaff: branchStaff.length,
      totalBranchDsas: branchDsas.length,
      totalBranchClients: branchClients.length,
      totalBranchLoans: branchLoans.length
    };
  };

  // Generate strong random password
  const generateNewPassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$!";
    let pass = "";
    pass += "Vishal"; // Base tag
    for (let i = 0; i < 4; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    pass += "@2026";
    setGeneratedPass(pass);
    setPassSaved(false);
  };

  // Update Branch Password
  const handleSaveNewPassword = () => {
    if (!selectedBranch || !generatedPass) return;
    
    const updatedBranches = branches.map((b) => {
      if (b.id === selectedBranch.id) {
        return {
          ...b,
          password: generatedPass
        };
      }
      return b;
    });

    const updatedNotif = [
      {
        id: "NOTIF_PASS_" + Date.now(),
        title: `Branch Password Reset (${selectedBranch.id})`,
        message: `Admin generated a new password for Branch Office '${selectedBranch.name}' (${selectedBranch.id}).`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({
      ...dbState,
      branches: updatedBranches,
      notifications: updatedNotif
    });

    setSelectedBranch({
      ...selectedBranch,
      password: generatedPass
    });

    setPassSaved(true);
    alert(`New Password successfully saved for Branch ${selectedBranch.id}: ${generatedPass}`);
  };

  // Add new branch form submit
  const handleAddBranchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || !bHead.trim() || !bUserId.trim() || !bPassword.trim() || !bMobile.trim()) {
      alert("Please fill in all mandatory fields!");
      return;
    }

    const uRes = validateUserId(bUserId.trim());
    if (!uRes.valid) {
      alert(uRes.message);
      return;
    }

    const pRes = validatePassword(bPassword.trim());
    if (!pRes.valid) {
      alert(pRes.message);
      return;
    }

    setIsSubmitting(true);

    const autoId = `BRN${100 + branches.length + 1}`;
    const newBranchId = bCustomId.trim() !== "" ? bCustomId.trim() : autoId;

    if (branches.some(b => b.id === newBranchId || b.userId === bUserId.trim())) {
      alert("A branch with this Branch ID or User ID already exists!");
      setIsSubmitting(false);
      return;
    }

    const newBranch: Branch = {
      id: newBranchId,
      name: bName.trim(),
      head: bHead.trim(),
      userId: bUserId.trim(),
      password: bPassword.trim(),
      mobile: bMobile.trim(),
      email: bEmail.trim(),
      address: bAddress.trim(),
      kycStatus: "Pending",
      createdAt: new Date().toLocaleDateString("en-IN")
    };

    // Auto add Service Request for Admin Approval
    const newServiceReq = {
      id: `SRV_BRN_${Date.now()}`,
      type: "Branch Registration" as const,
      requesterType: "branch" as const,
      requesterId: newBranchId,
      requesterName: `${bName.trim()} (${bHead.trim()})`,
      mobile: bMobile.trim(),
      email: bEmail.trim(),
      city: bAddress.trim(),
      title: `New Branch ID Registration: ${bName.trim()} [${newBranchId}]`,
      description: `New Branch Office registration created by ${bHead.trim()}. Mobile: ${bMobile.trim()}, Email: ${bEmail.trim() || 'N/A'}, Address: ${bAddress.trim() || 'N/A'}. User ID: ${bUserId.trim()}. Pending Admin Review & KYC Approval.`,
      status: "Pending" as const,
      createdAt: new Date().toLocaleString("en-IN")
    };

    const updatedBranches = [newBranch, ...branches];
    const updatedServiceRequests = [newServiceReq, ...(dbState.serviceRequests || [])];
    const updatedNotifs = [
      {
        id: `NOTIF_BRN_${Date.now()}`,
        title: "New Branch Office Created",
        message: `Branch '${bName.trim()}' (${newBranchId}) was registered. Instant approval request sent to Service Requests panel.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({
      ...dbState,
      branches: updatedBranches,
      serviceRequests: updatedServiceRequests,
      notifications: updatedNotifs
    });

    setIsSubmitting(false);
    setShowAddModal(false);
    // Reset form
    setBName("");
    setBHead("");
    setBMobile("");
    setBEmail("");
    setBAddress("");
    setBUserId("");
    setBPassword("");
    setBCustomId("");

    alert(`Branch ID ${newBranchId} created successfully! Registration details pushed to Service Requests panel.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl border border-blue-800/40">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Building2 className="w-7 h-7 text-amber-400" />
            <h1 className="font-display font-bold text-2xl tracking-tight">Branch Offices Desk (ब्रांच ऑफिस)</h1>
          </div>
          <p className="text-xs text-blue-200">
            Manage all corporate branch locations, KYC documents, daily performance metrics, and manager credentials.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Register New Branch ID
          </button>
        )}
      </div>

      {/* Info Callout Box */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Landmark className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900 dark:text-amber-200 font-medium">
            <strong>Don't have a Branch ID yet?</strong> Register new Branch details for instant Admin approval. As soon as a branch is registered, its request automatically appears in the <strong>Service Requests</strong> panel for KYC review.
          </p>
        </div>
        {isAdmin && (
          <span className="text-[10px] font-mono font-bold bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 px-2.5 py-1 rounded-lg shrink-0">
            Total Branches: {branches.length}
          </span>
        )}
      </div>

      {/* Search & Filters Bar */}
      <div className="glass-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search branch name, code, manager..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-800 dark:text-white outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-1">KYC Status:</span>
          {["ALL", "Pending", "Submitted / Under Review", "Approved", "Rejected"].map((status) => (
            <button
              key={status}
              onClick={() => setKycFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                kycFilter === status
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Branch Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredBranches.map((b) => {
          const metrics = getBranchPerDayMetrics(b.id);
          const kycStatus = b.kycStatus || "Pending";

          return (
            <div
              key={b.id}
              onClick={() => {
                setSelectedBranch(b);
                setGeneratedPass("");
                setPassSaved(false);
              }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 space-y-4 hover:shadow-xl hover:border-blue-500 transition cursor-pointer relative group flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-xl">
                      <Building2 className="w-5 h-5" />
                    </span>
                    <div>
                      <span className="font-mono text-[10px] font-bold text-gray-400 block uppercase">
                        BRANCH ID: {b.id}
                      </span>
                      <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-blue-600 transition truncate max-w-[180px]">
                        {b.name}
                      </h3>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    kycStatus === "Approved" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200" :
                    kycStatus === "Rejected" ? "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200" :
                    "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200"
                  }`}>
                    {kycStatus}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-gray-600 dark:text-gray-400 pt-1">
                  <p className="flex items-center gap-1.5 font-semibold text-gray-800 dark:text-gray-200">
                    <User className="w-3.5 h-3.5 text-blue-500" />
                    Manager: {b.head}
                  </p>
                  <p className="flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    {b.mobile || "N/A"}
                  </p>
                  <p className="flex items-center gap-1.5 truncate text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    {b.address || "Main Office Location"}
                  </p>
                </div>
              </div>

              {/* Per Day Metrics Snippet */}
              <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2 text-xs">
                <span className="text-[10px] font-extrabold uppercase text-gray-400 block tracking-wider">
                  Today's Live Branch Activity
                </span>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-white dark:bg-gray-900 p-2 rounded-lg border">
                    <span className="text-[9px] text-gray-400 uppercase block font-bold">Daily Sales</span>
                    <strong className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{metrics.perDaySalesVal.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div className="bg-white dark:bg-gray-900 p-2 rounded-lg border">
                    <span className="text-[9px] text-gray-400 uppercase block font-bold">Daily Disbursed</span>
                    <strong className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                      ₹{metrics.perDayLoanDisbursedVal.toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
                <span>View Full Details & Metrics →</span>
                <span className="text-[10px] font-mono text-gray-400">User: {b.userId}</span>
              </div>
            </div>
          );
        })}

        {filteredBranches.length === 0 && (
          <div className="col-span-full py-16 text-center space-y-3 bg-white dark:bg-gray-900 rounded-3xl border border-dashed p-6">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-bold text-gray-700 dark:text-gray-300 text-sm">No Branch Offices Found</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              No branch matches your search criteria. Click "Register New Branch ID" above to add branch locations.
            </p>
          </div>
        )}
      </div>

      {/* DETAILED BRANCH MODAL (Full information, KYC, Per Day metrics, Password reset) */}
      {selectedBranch && (() => {
        const branchMetrics = getBranchPerDayMetrics(selectedBranch.id);
        const docs = selectedBranch.documents || {};

        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-3xl w-full shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-600 text-white rounded-2xl">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-extrabold uppercase bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                        ID: {selectedBranch.id}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        selectedBranch.kycStatus === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        KYC: {selectedBranch.kycStatus || "Pending"}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mt-1">
                      {selectedBranch.name}
                    </h2>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedBranch(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-xl text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body Grid */}
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">

                {/* 1. Branch Personal & Office Information */}
                <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-blue-600 dark:text-blue-400 flex items-center gap-2 tracking-wider">
                    <UserCheck className="w-4 h-4" />
                    Personal & Branch Office Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block font-semibold">Manager / Head Name</span>
                      <strong className="text-gray-900 dark:text-white text-sm">{selectedBranch.head}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-semibold">Mobile Contact</span>
                      <strong className="text-gray-900 dark:text-white font-mono text-sm">{selectedBranch.mobile || "N/A"}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-semibold">Email Address</span>
                      <strong className="text-gray-900 dark:text-white truncate block">{selectedBranch.email || "N/A"}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-semibold">Login User ID</span>
                      <strong className="text-blue-600 dark:text-blue-400 font-mono font-bold">{selectedBranch.userId}</strong>
                    </div>
                    <div className="md:col-span-2">
                      <span className="text-gray-400 block font-semibold">Location / Office Address</span>
                      <strong className="text-gray-800 dark:text-gray-200">{selectedBranch.address || "Main Office Location"}</strong>
                    </div>
                  </div>
                </div>

                {/* 2. Per Day Branch Performance Metrics (Admin Data Excluded) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-2 tracking-wider">
                      <TrendingUp className="w-4 h-4" />
                      Per Day Live Metrics (Excluding Admin Data)
                    </h3>
                    <span className="text-[10px] text-gray-400 font-mono">Real-time Branch Scope</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase block">Per Day Sales</span>
                      <strong className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 block mt-1">
                        ₹{branchMetrics.perDaySalesVal.toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div className="p-3 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase block">Per Day Client Login</span>
                      <strong className="text-lg font-mono font-bold text-blue-700 dark:text-blue-400 block mt-1">
                        {branchMetrics.perDayClientLogin} Clients
                      </strong>
                    </div>

                    <div className="p-3 bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-purple-800 dark:text-purple-300 uppercase block">Per Day Staff Hire</span>
                      <strong className="text-lg font-mono font-bold text-purple-700 dark:text-purple-400 block mt-1">
                        {branchMetrics.perDayStaffHire} Staff
                      </strong>
                    </div>

                    <div className="p-3 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase block">Per Day Loan Apply</span>
                      <strong className="text-lg font-mono font-bold text-amber-700 dark:text-amber-400 block mt-1">
                        {branchMetrics.perDayLoanApply} Files
                      </strong>
                    </div>

                    <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-indigo-800 dark:text-indigo-300 uppercase block">Per Day Loan Disbursed</span>
                      <strong className="text-lg font-mono font-bold text-indigo-700 dark:text-indigo-400 block mt-1">
                        ₹{branchMetrics.perDayLoanDisbursedVal.toLocaleString("en-IN")} ({branchMetrics.perDayLoanDisbursedCount})
                      </strong>
                    </div>

                    <div className="p-3 bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 rounded-2xl text-center">
                      <span className="text-[10px] font-bold text-teal-800 dark:text-teal-300 uppercase block">Per Day DSA Hire</span>
                      <strong className="text-lg font-mono font-bold text-teal-700 dark:text-teal-400 block mt-1">
                        {branchMetrics.perDayDsaHire} DSAs
                      </strong>
                    </div>
                  </div>
                </div>

                {/* 3. KYC Verification Documents Desk */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400 flex items-center gap-2 tracking-wider">
                    <FileText className="w-4 h-4" />
                    KYC & Submitted Verification Documents
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border flex flex-col justify-between space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Aadhaar Card Document</span>
                      {docs.aadhaar ? (
                        <div className="space-y-1">
                          <span className="text-xs text-emerald-600 font-bold block">✓ File Attached</span>
                          <a
                            href={docs.aadhaar}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-blue-600 hover:underline font-bold block"
                          >
                            View Aadhaar PDF →
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 italic">Pending Submission</span>
                      )}
                    </div>

                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border flex flex-col justify-between space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">PAN Card Document</span>
                      {docs.pan ? (
                        <div className="space-y-1">
                          <span className="text-xs text-emerald-600 font-bold block">✓ File Attached</span>
                          <a
                            href={docs.pan}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-blue-600 hover:underline font-bold block"
                          >
                            View PAN Card →
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 italic">Pending Submission</span>
                      )}
                    </div>

                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border flex flex-col justify-between space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Bank Passbook / Registration</span>
                      {docs.passbook ? (
                        <div className="space-y-1">
                          <span className="text-xs text-emerald-600 font-bold block">✓ File Attached</span>
                          <a
                            href={docs.passbook}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-blue-600 hover:underline font-bold block"
                          >
                            View Document →
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 italic">Pending Submission</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. Generate New Password Section */}
                {isAdmin && (
                  <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-amber-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                          Branch Credentials & New Password Generator
                        </h3>
                      </div>
                      <span className="text-[10px] text-slate-400">Current Password: <code className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-amber-300">{selectedBranch.password || "••••••••"}</code></span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <button
                        type="button"
                        onClick={generateNewPassword}
                        className="w-full sm:w-auto px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl transition cursor-pointer shrink-0"
                      >
                        ⚡ Generate New Password
                      </button>

                      {generatedPass && (
                        <div className="flex items-center gap-2 w-full bg-slate-950 p-2 rounded-xl border border-slate-800">
                          <input
                            type={showPass ? "text" : "password"}
                            value={generatedPass}
                            onChange={(e) => setGeneratedPass(e.target.value)}
                            className="w-full bg-transparent font-mono text-xs text-amber-300 outline-none px-2 font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPass(!showPass)}
                            className="p-1 text-slate-400 hover:text-white"
                          >
                            {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedPass);
                              alert("Copied to clipboard!");
                            }}
                            className="p-1 text-slate-400 hover:text-white"
                            title="Copy Password"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveNewPassword}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold uppercase rounded-lg cursor-pointer shrink-0"
                          >
                            Save Password
                          </button>
                        </div>
                      )}
                    </div>
                    {passSaved && (
                      <p className="text-[11px] font-bold text-emerald-400">
                        ✓ New password saved successfully! Branch manager can now log in using User ID '{selectedBranch.userId}' and the updated password.
                      </p>
                    )}
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button
                  onClick={() => setSelectedBranch(null)}
                  className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close Branch Profile
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* REGISTER NEW BRANCH MODAL (Admin Action) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base text-gray-900 dark:text-white">
                  Register New Branch Office ID
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBranchSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Patna Central Branch"
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Manager / Head Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Verma"
                    value={bHead}
                    onChange={(e) => setBHead(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 9876543210"
                    value={bMobile}
                    onChange={(e) => setBMobile(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. patna@vishal.com"
                    value={bEmail}
                    onChange={(e) => setBEmail(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Branch Office Full Address / Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fraser Road, Near Station, Patna, Bihar - 800001"
                  value={bAddress}
                  onChange={(e) => setBAddress(e.target.value)}
                  className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    User ID (Username) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. branch_patna"
                    value={bUserId}
                    onChange={(e) => setBUserId(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    placeholder="e.g. Vishal1234@$"
                    value={bPassword}
                    onChange={(e) => setBPassword(e.target.value)}
                    className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Custom Branch Code / ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder={`Auto-generated e.g. BRN${100 + branches.length + 1}`}
                  value={bCustomId}
                  onChange={(e) => setBCustomId(e.target.value)}
                  className="w-full font-semibold border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none font-mono"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow"
                >
                  {isSubmitting ? "Saving Branch..." : "Save & Register Branch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
