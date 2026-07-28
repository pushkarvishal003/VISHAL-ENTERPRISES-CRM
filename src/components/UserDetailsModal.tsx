import React, { useState } from "react";
import {
  User,
  Building,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Calendar,
  Wallet,
  TrendingUp,
  Clock,
  Download,
  Lock,
  Eye,
  Users,
  X,
  CreditCard,
  Landmark,
  BadgeCheck
} from "lucide-react";
import { DbState, Employee, DSA, Loan } from "../types";
import { validatePassword } from "../utils/validation";

interface UserDetailsModalProps {
  userType: "staff" | "dsa";
  userId: string;
  dbState: DbState;
  onClose: () => void;
  onUpdateDb: (updated: DbState) => void;
  currentRole: string;
}

export default function UserDetailsModal({
  userType,
  userId,
  dbState,
  onClose,
  onUpdateDb,
  currentRole
}: UserDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"info" | "kyc" | "todayLoans" | "allLoans" | "attendance" | "subDsa">("info");
  const [newPassword, setNewPassword] = useState("");

  const staff = userType === "staff" ? dbState.employees.find((e) => e.id === userId || e.userId === userId) : null;
  const dsa = userType === "dsa" ? dbState.dsas.find((d) => d.dsaId === userId || d.userId === userId) : null;

  const [customSalaryInput, setCustomSalaryInput] = useState(staff?.salary || "25000");
  const [customCommInput, setCustomCommInput] = useState(dsa?.commissionRate || "2.5");

  const handleUpdateCustomSalary = () => {
    if (!staff) return;
    const updatedEmps = dbState.employees.map(e => e.id === staff.id ? { ...e, salary: customSalaryInput } : e);
    onUpdateDb({ ...dbState, employees: updatedEmps });
    alert(`Custom Monthly Salary for ${staff.name} updated to ₹${parseFloat(customSalaryInput).toLocaleString("en-IN")} successfully!`);
  };

  const handleUpdateCustomCommRate = () => {
    if (!dsa) return;
    const updatedDsas = dbState.dsas.map(d => d.dsaId === dsa.dsaId ? { ...d, commissionRate: customCommInput } : d);
    onUpdateDb({ ...dbState, dsas: updatedDsas });
    alert(`Custom Commission Rate for ${dsa.name} updated to ${customCommInput}% successfully!`);
  };

  if (!staff && !dsa) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-md w-full text-center space-y-4">
          <p className="text-gray-500 font-bold">Member profile for code <span className="font-mono text-rose-500">{userId}</span> not found.</p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const name = staff?.name || dsa?.name || "";
  const code = staff?.id || dsa?.dsaId || "";
  const loginUserId = staff?.userId || dsa?.userId || "";
  const mobile = staff?.mobile || dsa?.mobile || "";
  const email = (dsa?.email || (staff as any)?.email) || "Not Provided";
  const roleTitle = staff ? `${staff.role} (${staff.department})` : `DSA Partner (Rate: ${dsa?.commissionRate}%)`;
  const kycStatus = staff?.kycStatus || dsa?.kycStatus || "Pending";
  const isBlocked = staff ? staff.blocked : (dsa ? (dsa.blocked || dsa.status === "Blocked") : false);

  // Documents
  const docs = staff?.documents || dsa?.documents || {};

  // Loans created by this staff/DSA
  const userLoans = dbState.loans.filter(
    (l) => l.focusEmpId === code || l.focusEmpId === loginUserId
  );

  // Today's Loans
  const todayStr = new Date().toLocaleDateString("en-IN");
  const todayIso = new Date().toISOString().split("T")[0];
  const todayLoans = userLoans.filter((l) => {
    if (!l.date) return false;
    return (
      l.date.includes(todayStr) ||
      l.date.includes(todayIso) ||
      l.date === todayStr ||
      l.date === todayIso
    );
  });

  // Loan Stats
  const totalAppliedAmount = userLoans.reduce((sum, l) => sum + (parseFloat(l.amount) || 0), 0);
  const disbursedLoans = userLoans.filter((l) => l.status === "Disbursed" || l.status === "Closed");
  const totalDisbursedAmount = disbursedLoans.reduce((sum, l) => sum + (parseFloat(l.amount) || 0), 0);
  
  // DSA Commission calculation
  const commRate = parseFloat(dsa?.commissionRate || "2.5");
  const totalEarnedCommission = disbursedLoans.reduce((sum, l) => {
    if (l.dsaCommissionAmount) return sum + parseFloat(l.dsaCommissionAmount);
    return sum + Math.round(((parseFloat(l.amount) || 0) * commRate) / 100);
  }, 0);

  // Attendance (if staff)
  const userAttendance = dbState.attendance.filter(
    (a) => a.empId === code || a.empId === loginUserId
  );

  // KYC Approval Handler
  const handleApproveKyc = (status: "Approved" | "Rejected") => {
    if (staff) {
      const updatedEmps = dbState.employees.map((e) =>
        e.id === staff.id ? { ...e, kycStatus: status } : e
      );
      onUpdateDb({ ...dbState, employees: updatedEmps });
    } else if (dsa) {
      const updatedDsas = dbState.dsas.map((d) =>
        d.dsaId === dsa.dsaId ? { ...d, kycStatus: status } : d
      );
      onUpdateDb({ ...dbState, dsas: updatedDsas });
    }
    alert(`KYC status updated to ${status} for ${name}`);
  };

  // Block/Unblock Handler
  const handleToggleBlock = () => {
    if (staff) {
      const updatedEmps = dbState.employees.map((e) =>
        e.id === staff.id ? { ...e, blocked: !e.blocked } : e
      );
      onUpdateDb({ ...dbState, employees: updatedEmps });
      alert(`Staff member ${staff.name} is now ${!staff.blocked ? "Blocked" : "Active"}`);
    } else if (dsa) {
      const nextBlocked = !(dsa.blocked || dsa.status === "Blocked");
      const updatedDsas = dbState.dsas.map((d) =>
        d.dsaId === dsa.dsaId ? { ...d, blocked: nextBlocked, status: nextBlocked ? ("Blocked" as const) : ("Active" as const) } : d
      );
      onUpdateDb({ ...dbState, dsas: updatedDsas });
      alert(`DSA Partner ${dsa.name} is now ${nextBlocked ? "Blocked" : "Active"}`);
    }
  };

  // Delete User Handler
  const handleDeleteUser = () => {
    if (!confirm(`Are you sure you want to permanently delete ${name}? This action cannot be reversed.`)) return;
    if (staff) {
      const updatedEmps = dbState.employees.filter((e) => e.id !== staff.id);
      onUpdateDb({ ...dbState, employees: updatedEmps });
    } else if (dsa) {
      const updatedDsas = dbState.dsas.filter((d) => d.dsaId !== dsa.dsaId);
      onUpdateDb({ ...dbState, dsas: updatedDsas });
    }
    alert(`${name} deleted successfully.`);
    onClose();
  };

  // Update Password
  const handleResetPassword = () => {
    const pwdErr = validatePassword(newPassword);
    if (!pwdErr.valid) {
      alert(pwdErr.message || "Password must be at least 8 characters long with uppercase, lowercase, number and special character.");
      return;
    }
    if (staff) {
      const updatedEmps = dbState.employees.map((e) =>
        e.id === staff.id ? { ...e, password: newPassword } : e
      );
      onUpdateDb({ ...dbState, employees: updatedEmps });
    } else if (dsa) {
      const updatedDsas = dbState.dsas.map((d) =>
        d.dsaId === dsa.dsaId ? { ...d, password: newPassword } : d
      );
      onUpdateDb({ ...dbState, dsas: updatedDsas });
    }
    alert("Password changed successfully!");
    setNewPassword("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 relative border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-display font-extrabold text-2xl shadow-lg border-2 border-white/20">
                {name.charAt(0).toUpperCase()}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display font-extrabold text-xl text-white">{name}</h2>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    {code}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                    kycStatus === "Approved" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  }`}>
                    KYC: {kycStatus}
                  </span>
                </div>

                <p className="text-xs text-indigo-200 font-medium">{roleTitle}</p>
                <div className="flex items-center gap-4 text-[11px] text-gray-300">
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-blue-400" /> {mobile}</span>
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-blue-400" /> {email}</span>
                </div>
              </div>
            </div>

            {/* Admin Quick Action Controls */}
            {currentRole === "admin" && (
              <div className="flex flex-wrap items-center gap-2">
                {kycStatus !== "Approved" && (
                  <button
                    onClick={() => handleApproveKyc("Approved")}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition shadow cursor-pointer"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Approve KYC
                  </button>
                )}

                <button
                  onClick={handleToggleBlock}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                    isBlocked ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "bg-amber-600 hover:bg-amber-500 text-white"
                  }`}
                >
                  {isBlocked ? "Unblock Account" : "Block Account"}
                </button>

                <button
                  onClick={handleDeleteUser}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition shadow cursor-pointer"
                >
                  Delete Account
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 px-6 pt-2 flex items-center gap-2 overflow-x-auto text-xs font-bold text-gray-600 dark:text-gray-300">
          <button
            onClick={() => setActiveTab("info")}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "info"
                ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                : "border-transparent hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <User className="w-4 h-4" /> Personal & Account Details
          </button>

          <button
            onClick={() => setActiveTab("kyc")}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "kyc"
                ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                : "border-transparent hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <FileText className="w-4 h-4" /> KYC Documents ({Object.keys(docs).length})
          </button>

          <button
            onClick={() => setActiveTab("todayLoans")}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 relative ${
              activeTab === "todayLoans"
                ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                : "border-transparent hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <Calendar className="w-4 h-4" /> Today's Loans ({todayLoans.length})
            {todayLoans.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping absolute top-0 right-0"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("allLoans")}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "allLoans"
                ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                : "border-transparent hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4" /> All Applications ({userLoans.length})
          </button>

          {staff && (
            <button
              onClick={() => setActiveTab("attendance")}
              className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "attendance"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                  : "border-transparent hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Clock className="w-4 h-4" /> Attendance Log ({userAttendance.length})
            </button>
          )}

          {dsa && (
            <button
              onClick={() => setActiveTab("subDsa")}
              className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "subDsa"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                  : "border-transparent hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" /> Sub-DSA Network ({dsa.subDsas?.length || 0})
            </button>
          )}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">

          {/* TAB 1: PERSONAL & ACCOUNT INFO */}
          {activeTab === "info" && (
            <div className="space-y-6">
              {/* Summary Metrics Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">Total Loans Filed</span>
                  <span className="text-2xl font-black font-mono text-gray-900 dark:text-white">{userLoans.length}</span>
                </div>

                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Disbursed Amount</span>
                  <span className="text-xl font-black font-mono text-emerald-700 dark:text-emerald-300">₹{totalDisbursedAmount.toLocaleString("en-IN")}</span>
                </div>

                {dsa ? (
                  <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider block">Total Commission</span>
                    <span className="text-xl font-black font-mono text-purple-700 dark:text-purple-300">₹{totalEarnedCommission.toLocaleString("en-IN")}</span>
                  </div>
                ) : (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">Monthly Salary</span>
                    <span className="text-xl font-black font-mono text-amber-700 dark:text-amber-300">₹{parseFloat(staff?.salary || "0").toLocaleString("en-IN")}</span>
                  </div>
                )}

                <div className="bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-800 p-4 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Account Status</span>
                  <span className="text-sm font-extrabold uppercase text-emerald-600 flex items-center gap-1 mt-1">
                    <BadgeCheck className="w-4 h-4" /> {isBlocked ? "BLOCKED" : "ACTIVE"}
                  </span>
                </div>
              </div>

              {/* Personal Details Form/Grid */}
              <div className="bg-white dark:bg-gray-850 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-4">
                <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide border-b border-gray-100 dark:border-gray-800 pb-2">
                  Profile & Credentials Overview
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Full Legal Name</span>
                    <span className="font-extrabold text-gray-800 dark:text-white text-sm">{name}</span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Member Unique ID</span>
                    <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 text-sm">{code}</span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Portal Username (User ID)</span>
                    <span className="font-mono font-extrabold text-gray-800 dark:text-white text-sm">{loginUserId}</span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Mobile Phone</span>
                    <span className="font-bold text-gray-800 dark:text-white">{mobile}</span>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block">Email Address</span>
                    <span className="font-bold text-gray-800 dark:text-white">{email}</span>
                  </div>

                  {staff && (
                    <>
                      <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Role / Designation</span>
                        <span className="font-bold text-gray-800 dark:text-white">{staff.role}</span>
                      </div>

                      <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Department</span>
                        <span className="font-bold text-gray-800 dark:text-white">{staff.department}</span>
                      </div>

                      <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Sales Target</span>
                        <span className="font-bold text-gray-800 dark:text-white">₹{parseFloat(staff.target || "0").toLocaleString("en-IN")}</span>
                      </div>
                    </>
                  )}

                  {dsa && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl space-y-0.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block">Commission Structure</span>
                      <span className="font-bold text-emerald-600 text-sm">{dsa.commissionRate}% Payout</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Salary & Commission Admin Settings */}
              {currentRole === "admin" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {staff && (
                    <div className="bg-emerald-50/70 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 space-y-2">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 block text-xs uppercase tracking-wide">
                        Set Custom Base Salary (Admin Override)
                      </span>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Enter exact custom monthly salary for this staff ID. Reflected instantly in HRMS & staff dashboard.
                      </p>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-2.5 text-xs font-bold text-gray-400">₹</span>
                          <input
                            type="number"
                            placeholder="e.g. 35000"
                            value={customSalaryInput}
                            onChange={(e) => setCustomSalaryInput(e.target.value)}
                            className="w-full pl-7 pr-3 py-2 border border-emerald-300 dark:border-emerald-800 rounded-xl bg-white dark:bg-gray-900 text-xs font-extrabold outline-none"
                          />
                        </div>
                        <button
                          onClick={handleUpdateCustomSalary}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-sm"
                        >
                          Save Custom Salary
                        </button>
                      </div>
                    </div>
                  )}

                  {dsa && (
                    <div className="bg-blue-50/70 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-900/60 space-y-2">
                      <span className="font-bold text-blue-800 dark:text-blue-300 block text-xs uppercase tracking-wide">
                        Set Custom Commission Rate (Admin Override)
                      </span>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Enter exact custom commission percentage for this DSA ID. Reflected in DSA portal.
                      </p>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="number"
                            step="0.1"
                            placeholder="e.g. 3.0"
                            value={customCommInput}
                            onChange={(e) => setCustomCommInput(e.target.value)}
                            className="w-full px-3 py-2 border border-blue-300 dark:border-blue-800 rounded-xl bg-white dark:bg-gray-900 text-xs font-extrabold outline-none"
                          />
                          <span className="absolute right-3 top-2.5 text-xs font-bold text-gray-400">%</span>
                        </div>
                        <button
                          onClick={handleUpdateCustomCommRate}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-sm"
                        >
                          Save Custom Rate
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Password Reset Action for Admin */}
                  <div className="bg-amber-50/60 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/60 space-y-2">
                    <span className="font-bold text-amber-800 dark:text-amber-300 block text-xs uppercase tracking-wide">Reset Portal Password</span>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Update security key for user login access.</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="flex-1 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 bg-white dark:bg-gray-900 text-xs font-bold outline-none"
                      />
                      <button
                        onClick={handleResetPassword}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                      >
                        Update Password
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: KYC DOCUMENTS */}
          {activeTab === "kyc" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide">
                  Verified Identity & KYC Proofs
                </h4>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  kycStatus === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}>
                  Current Status: {kycStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Aadhaar */}
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-blue-600" /> Aadhaar Card
                    </span>
                    {(docs as any).aadhaar || (docs as any).aadhar ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">Uploaded</span>
                    ) : (
                      <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-bold">Not Uploaded</span>
                    )}
                  </div>
                  {((docs as any).aadhaar || (docs as any).aadhar) ? (
                    <div className="space-y-2">
                      {((docs as any).aadhaar || (docs as any).aadhar).startsWith("data:image/") && (
                        <img
                          src={(docs as any).aadhaar || (docs as any).aadhar}
                          alt="Aadhaar Preview"
                          className="h-28 max-w-full object-cover rounded-xl border border-gray-200 shadow-sm"
                        />
                      )}
                      <a
                        href={(docs as any).aadhaar || (docs as any).aadhar}
                        download={`${code}_Aadhaar`}
                        className="inline-flex items-center gap-1.5 text-blue-600 font-bold underline text-xs block"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Aadhaar Document
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-400 italic text-[11px]">No document file attached yet.</p>
                  )}
                </div>

                {/* PAN Card */}
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-indigo-600" /> PAN Card
                    </span>
                    {docs.pan ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">Uploaded</span>
                    ) : (
                      <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-bold">Not Uploaded</span>
                    )}
                  </div>
                  {docs.pan ? (
                    <div className="space-y-2">
                      {docs.pan.startsWith("data:image/") && (
                        <img
                          src={docs.pan}
                          alt="PAN Card Preview"
                          className="h-28 max-w-full object-cover rounded-xl border border-gray-200 shadow-sm"
                        />
                      )}
                      <a
                        href={docs.pan}
                        download={`${code}_PAN`}
                        className="inline-flex items-center gap-1.5 text-blue-600 font-bold underline text-xs block"
                      >
                        <Download className="w-3.5 h-3.5" /> Download PAN Card File
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-400 italic text-[11px]">No document file attached yet.</p>
                  )}
                </div>

                {/* Bank Passbook / Cheque */}
                <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
                      <Landmark className="w-4 h-4 text-emerald-600" /> Bank Passbook / Cheque
                    </span>
                    {docs.passbook ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">Uploaded</span>
                    ) : (
                      <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-bold">Not Uploaded</span>
                    )}
                  </div>
                  {docs.passbook ? (
                    <div className="space-y-2">
                      {docs.passbook.startsWith("data:image/") && (
                        <img
                          src={docs.passbook}
                          alt="Passbook Preview"
                          className="h-28 max-w-full object-cover rounded-xl border border-gray-200 shadow-sm"
                        />
                      )}
                      <a
                        href={docs.passbook}
                        download={`${code}_Passbook`}
                        className="inline-flex items-center gap-1.5 text-blue-600 font-bold underline text-xs block"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Passbook Copy
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-400 italic text-[11px]">No document file attached yet.</p>
                  )}
                </div>

                {/* Render any additional dynamically attached documents */}
                {Object.entries(docs).map(([key, val]) => {
                  if (["aadhaar", "aadhar", "pan", "passbook", "education"].includes(key) || !val) return null;
                  return (
                    <div key={key} className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800 dark:text-white flex items-center gap-1.5 capitalize">
                          <FileText className="w-4 h-4 text-teal-600" /> {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">Uploaded</span>
                      </div>
                      <div className="space-y-2">
                        {typeof val === "string" && val.startsWith("data:image/") && (
                          <img
                            src={val}
                            alt={`${key} Preview`}
                            className="h-28 max-w-full object-cover rounded-xl border border-gray-200 shadow-sm"
                          />
                        )}
                        {typeof val === "string" && (
                          <a
                            href={val}
                            download={`${code}_${key}`}
                            className="inline-flex items-center gap-1.5 text-blue-600 font-bold underline text-xs block"
                          >
                            <Download className="w-3.5 h-3.5" /> Download {key} Document
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: TODAY'S LOAN APPLICATIONS */}
          {activeTab === "todayLoans" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <div>
                  <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide">
                    Today's Loan Applications (आज के लोन)
                  </h4>
                  <p className="text-gray-400 text-[11px]">Applications processed or created today by {name}</p>
                </div>
                <span className="font-mono font-extrabold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-3 py-1 rounded-xl">
                  {todayLoans.length} Files Today
                </span>
              </div>

              {todayLoans.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 dark:bg-gray-800/60">
                      <tr>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">File ID</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Customer</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Type & Bank</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Amount</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {todayLoans.map((l) => (
                        <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/40">
                          <td className="p-2.5 font-mono font-bold text-blue-600">{l.id}</td>
                          <td className="p-2.5 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                          <td className="p-2.5">
                            <span className="font-bold text-gray-700 dark:text-gray-300 block">{l.bank}</span>
                            <span className="text-[10px] text-gray-400">{l.type}</span>
                          </td>
                          <td className="p-2.5 font-mono font-bold text-emerald-600">
                            ₹{parseFloat(l.amount || "0").toLocaleString("en-IN")}
                          </td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              l.status === "Disbursed" || l.status === "Closed" ? "bg-emerald-100 text-emerald-800" :
                              l.status === "Approved" ? "bg-blue-100 text-blue-800" :
                              "bg-amber-100 text-amber-800"
                            }`}>
                              {l.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400 bg-gray-50 dark:bg-gray-800/20 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 space-y-2">
                  <Calendar className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="font-bold text-gray-600 dark:text-gray-300">No new loan applications filed today.</p>
                  <p className="text-[11px] text-gray-400">All historical loans are listed under "All Applications" tab.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ALL LOAN APPLICATIONS & ANALYTICS */}
          {activeTab === "allLoans" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide">
                  Complete Historical Loan Pipeline
                </h4>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Total Sanctioned Volume</span>
                  <span className="font-mono font-extrabold text-emerald-600 text-sm">
                    ₹{totalAppliedAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {userLoans.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 dark:bg-gray-800/60">
                      <tr>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">File ID</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Date</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Customer</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Bank & Type</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Amount</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Status</th>
                        {dsa && <th className="p-2.5 text-right font-bold text-gray-500 uppercase">Commission</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {userLoans.map((l) => (
                        <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/40">
                          <td className="p-2.5 font-mono font-bold text-blue-600">{l.id}</td>
                          <td className="p-2.5 font-mono text-gray-500">{l.date}</td>
                          <td className="p-2.5 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                          <td className="p-2.5">
                            <span className="font-bold text-gray-700 dark:text-gray-300 block">{l.bank}</span>
                            <span className="text-[10px] text-gray-400">{l.type}</span>
                          </td>
                          <td className="p-2.5 font-mono font-bold text-gray-900 dark:text-white">
                            ₹{parseFloat(l.amount || "0").toLocaleString("en-IN")}
                          </td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              l.status === "Closed" ? "bg-emerald-100 text-emerald-800" :
                              l.status === "Disbursed" ? "bg-blue-100 text-blue-800" :
                              "bg-amber-100 text-amber-800"
                            }`}>
                              {l.status}
                            </span>
                          </td>
                          {dsa && (
                            <td className="p-2.5 text-right font-mono font-bold text-emerald-600">
                              ₹{(l.status === "Disbursed" || l.status === "Closed")
                                ? (l.dsaCommissionAmount ? parseFloat(l.dsaCommissionAmount) : Math.round(((parseFloat(l.amount) || 0) * commRate) / 100)).toLocaleString("en-IN")
                                : 0}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400">
                  No loan applications found for code {code}.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: ATTENDANCE LOG (STAFF ONLY) */}
          {activeTab === "attendance" && staff && (
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide border-b border-gray-100 dark:border-gray-800 pb-2">
                Daily Check-In & Attendance History
              </h4>

              {userAttendance.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 dark:bg-gray-800/60">
                      <tr>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Date</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Check-In</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Check-Out</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Hours Worked</th>
                        <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {userAttendance.map((a, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/40">
                          <td className="p-2.5 font-semibold text-gray-800 dark:text-white">{a.date}</td>
                          <td className="p-2.5 text-emerald-600 font-bold">{a.inTime}</td>
                          <td className="p-2.5 text-gray-500">{a.outTime}</td>
                          <td className="p-2.5 font-mono font-bold">{a.hours}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400">
                  No attendance records logged for {name} yet.
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SUB-DSA NETWORK (DSA ONLY) */}
          {activeTab === "subDsa" && dsa && (
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wide border-b border-gray-100 dark:border-gray-800 pb-2">
                Referral Sub-Agents under {name} ({dsa.dsaId})
              </h4>

              {dsa.subDsas && dsa.subDsas.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dsa.subDsas.map((subId, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-bold text-gray-800 dark:text-white block">{subId}</span>
                        <span className="text-[10px] text-gray-400 font-semibold">Associated Sub-DSA Agent</span>
                      </div>
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">Active Agent</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400">
                  No sub-agents registered under this DSA partner ID.
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-850 border-t border-gray-200 dark:border-gray-800 p-4 flex justify-between items-center text-xs">
          <span className="text-gray-400">Master Employee & Partner Inspection Deck</span>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 hover:bg-slate-950 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold rounded-xl transition cursor-pointer"
          >
            Close Details Window
          </button>
        </div>

      </div>
    </div>
  );
}
