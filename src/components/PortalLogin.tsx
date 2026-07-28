import React, { useState } from "react";
import { ShieldAlert, Users, Landmark, Key, Briefcase, FilePlus, AlertCircle, RefreshCw } from "lucide-react";
import { defaultPermissions } from "../data/banks";
import { validateUserId, validatePassword } from "../utils/validation";

interface PortalLoginProps {
  onLoginSuccess: (user: any, role: string) => void;
  onResetAdmin: () => void;
}

export default function PortalLogin({ onLoginSuccess }: PortalLoginProps) {
  const [role, setRole] = useState<"admin" | "staff" | "dsa" | "branch">("admin");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  
  // Staff fields
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");

  // Branch Registration Mode State
  const [isRegisteringBranch, setIsRegisteringBranch] = useState(false);
  const [bName, setBName] = useState("");
  const [bHead, setBHead] = useState("");
  const [bMobile, setBMobile] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bAddress, setBAddress] = useState("");
  const [bUserId, setBUserId] = useState("");
  const [bPassword, setBPassword] = useState("");
  const [bCustomId, setBCustomId] = useState("");

  // DSA Registration Mode State
  const [isRegisteringDsa, setIsRegisteringDsa] = useState(false);
  const [dName, setDName] = useState("");
  const [dContactPerson, setDContactPerson] = useState("");
  const [dMobile, setDMobile] = useState("");
  const [dEmail, setDEmail] = useState("");
  const [dCity, setDCity] = useState("");
  const [dUserId, setDUserId] = useState("");
  const [dPassword, setDPassword] = useState("");
  const [dComm, setDComm] = useState("2.5");
  const [dCustomId, setDCustomId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleDsaRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!dName.trim() || !dMobile.trim() || !dUserId.trim() || !dPassword.trim()) {
      setError("Please fill in all mandatory fields for DSA Partner Registration.");
      return;
    }

    const uRes = validateUserId(dUserId.trim());
    if (!uRes.valid) {
      setError(uRes.message || "Invalid User ID.");
      return;
    }

    const pRes = validatePassword(dPassword.trim());
    if (!pRes.valid) {
      setError(pRes.message || "Invalid Password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/dsa/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: dName,
          contactPerson: dContactPerson,
          mobile: dMobile,
          email: dEmail,
          city: dCity,
          userId: dUserId,
          password: dPassword,
          commissionRate: dComm,
          customId: dCustomId
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(data.message || "DSA Partner ID registered successfully!");
        setUserId(dUserId);
        setPassword(dPassword);
        setIsRegisteringDsa(false);
        // Clear DSA form
        setDName("");
        setDContactPerson("");
        setDMobile("");
        setDEmail("");
        setDCity("");
        setDUserId("");
        setDPassword("");
        setDCustomId("");
      } else {
        setError(data.error || "Failed to register DSA Partner ID. Please try again.");
      }
    } catch (err: any) {
      setError("Network or Server error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBranchRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!bName.trim() || !bHead.trim() || !bMobile.trim() || !bUserId.trim() || !bPassword.trim()) {
      setError("Please fill in all mandatory fields for Branch ID Registration.");
      return;
    }

    const uRes = validateUserId(bUserId.trim());
    if (!uRes.valid) {
      setError(uRes.message || "Invalid User ID.");
      return;
    }

    const pRes = validatePassword(bPassword.trim());
    if (!pRes.valid) {
      setError(pRes.message || "Invalid Password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/branches/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: bName,
          head: bHead,
          mobile: bMobile,
          email: bEmail,
          address: bAddress,
          userId: bUserId,
          password: bPassword,
          customId: bCustomId
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(data.message || "Branch ID registered successfully!");
        setUserId(bUserId);
        setPassword(bPassword);
        setIsRegisteringBranch(false);
        // Clear branch form
        setBName("");
        setBHead("");
        setBMobile("");
        setBEmail("");
        setBAddress("");
        setBUserId("");
        setBPassword("");
        setBCustomId("");
      } else {
        setError(data.error || "Failed to register Branch ID. Please try again.");
      }
    } catch (err: any) {
      setError("Network or Server error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!userId.trim() || !password.trim()) {
      setError("Please provide both User ID and Password.");
      return;
    }

    if (role === "staff") {
      if (!department || !designation) {
        setError("Staff login requires selecting Department and Designation.");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          userId,
          password,
          department,
          designation,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onLoginSuccess(data.user, data.role);
      } else {
        setError(data.error || "Incorrect credentials. Please verify your entries.");
      }
    } catch (err: any) {
      setError("Network or Server error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900/90 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-2xl border border-gray-100 dark:border-gray-800 space-y-6 relative">
        
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl text-white font-display font-extrabold text-2xl shadow-lg shadow-blue-500/10">
            VE
          </div>
          <h2 className="font-display font-bold text-2xl tracking-tight text-gray-900 dark:text-white">Vishal Enterprises</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isRegisteringBranch
              ? "Branch ID Self-Registration Console"
              : isRegisteringDsa
              ? "DSA Partner Self-Registration Console"
              : "Secure Loan CRM Authorization Console"}
          </p>
        </div>

        {/* Roles Toggles */}
        {!isRegisteringBranch && !isRegisteringDsa && (
          <div className="grid grid-cols-4 gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl">
            {(["admin", "staff", "dsa", "branch"] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRole(r);
                  setError("");
                  setSuccessMsg("");
                }}
                className={`py-2 px-1 text-center text-[11px] font-bold tracking-wider uppercase rounded-xl transition cursor-pointer ${
                  role === r
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
                }`}
              >
                {r === "admin" ? "Admin" : r === "staff" ? "Staff" : r === "dsa" ? "DSA" : "Branch"}
              </button>
            ))}
          </div>
        )}

        {/* Register for DSA Option Banner when DSA role is selected */}
        {role === "dsa" && !isRegisteringDsa && !isRegisteringBranch && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-3.5 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-extrabold text-xs text-emerald-900 dark:text-emerald-300 block">Don't have a DSA ID yet?</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block">Register new DSA Partner ID for instant Admin & Branch panel sync.</span>
            </div>
            <button
              onClick={() => {
                setIsRegisteringDsa(true);
                setError("");
                setSuccessMsg("");
              }}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer whitespace-nowrap"
            >
              Register DSA ID
            </button>
          </div>
        )}

        {/* Register for Branch Option Banner when Branch role is selected */}
        {role === "branch" && !isRegisteringBranch && !isRegisteringDsa && (
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-3.5 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-extrabold text-xs text-blue-900 dark:text-blue-300 block">Don't have a Branch ID yet?</span>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 block">Register new Branch details for instant Admin approval.</span>
            </div>
            <button
              onClick={() => {
                setIsRegisteringBranch(true);
                setError("");
                setSuccessMsg("");
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer whitespace-nowrap"
            >
              Register Branch ID
            </button>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 text-xs p-3.5 rounded-xl flex items-start gap-2 font-semibold">
            <span>✓ {successMsg}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs p-3.5 rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* DSA Self-Registration Form */}
        {isRegisteringDsa ? (
          <form onSubmit={handleDsaRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Agency / DSA Partner Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Apex Financial DSA"
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Contact Person Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={dContactPerson}
                  onChange={(e) => setDContactPerson(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Mobile Contact *</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  value={dMobile}
                  onChange={(e) => setDMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. dsa@apex.com"
                  value={dEmail}
                  onChange={(e) => setDEmail(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">City / Region</label>
                <input
                  type="text"
                  placeholder="e.g. Patna / Bihar"
                  value={dCity}
                  onChange={(e) => setDCity(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Requested Commission %</label>
                <select
                  value={dComm}
                  onChange={(e) => setDComm(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                >
                  <option value="2.0">2.0% Per Disbursal</option>
                  <option value="2.5">2.5% Per Disbursal (Standard)</option>
                  <option value="3.0">3.0% Per Disbursal</option>
                  <option value="3.5">3.5% Per Disbursal (Executive)</option>
                </select>
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">DSA User ID (For Login) *</label>
                <input
                  type="text"
                  placeholder="e.g. apex_dsa"
                  value={dUserId}
                  onChange={(e) => setDUserId(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Login Password *</label>
                <input
                  type="password"
                  placeholder="Set Password"
                  value={dPassword}
                  onChange={(e) => setDPassword(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field md:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Custom DSA ID Code (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. DSA1001 (Leave blank to auto-assign)"
                  value={dCustomId}
                  onChange={(e) => setDCustomId(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsRegisteringDsa(false);
                  setError("");
                }}
                className="px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Cancel / Back to Login
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/15 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                Register DSA Partner ID
              </button>
            </div>
          </form>
        ) : isRegisteringBranch ? (
          <form onSubmit={handleBranchRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Branch Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Patna Main Branch"
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Branch Manager Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={bHead}
                  onChange={(e) => setBHead(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Mobile Contact *</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  value={bMobile}
                  onChange={(e) => setBMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Branch Email</label>
                <input
                  type="email"
                  placeholder="e.g. branch.patna@vishal.com"
                  value={bEmail}
                  onChange={(e) => setBEmail(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>

              <div className="field md:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Branch Address / City</label>
                <input
                  type="text"
                  placeholder="e.g. Boring Road, Patna, Bihar - 800001"
                  value={bAddress}
                  onChange={(e) => setBAddress(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Branch User ID (For Login) *</label>
                <input
                  type="text"
                  placeholder="e.g. patna_brn"
                  value={bUserId}
                  onChange={(e) => setBUserId(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Login Password *</label>
                <input
                  type="password"
                  placeholder="Set Password"
                  value={bPassword}
                  onChange={(e) => setBPassword(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="field md:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Custom Branch ID Code (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. BRN101 (Leave blank to auto-assign)"
                  value={bCustomId}
                  onChange={(e) => setBCustomId(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsRegisteringBranch(false);
                  setError("");
                }}
                className="px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Cancel / Back to Login
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/15 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                Register Branch ID
              </button>
            </div>
          </form>
        ) : (
          /* Standard Login Form */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {role === "staff" && (
              <div className="grid grid-cols-2 gap-3 bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-200/50 dark:border-gray-800/50">
                <div className="field">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none"
                    required
                  >
                    <option value="">-- Select --</option>
                    <option value="Sales">Sales</option>
                    <option value="Loan Processing">Loan Processing</option>
                    <option value="Verification">Verification</option>
                    <option value="HR Accounts">HR Accounts</option>
                    <option value="IT">IT</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>

                <div className="field">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Designation</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none"
                    required
                  >
                    <option value="">-- Select --</option>
                    {Object.keys(defaultPermissions).map((des) => (
                      <option key={des} value={des}>{des}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">
                  {role === "branch" ? "Branch User ID or Mobile" : "Login User ID"}
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={role === "branch" ? "Enter Branch User ID / Mobile" : "Enter User ID"}
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full bg-transparent border border-gray-200 dark:border-gray-700 focus:border-blue-500 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Private Password</label>
                <div className="relative">
                  <Key className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent border border-gray-200 dark:border-gray-700 focus:border-blue-500 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/15 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Secure CRM Entrance
            </button>
          </form>
        )}

        {/* Footer brand notice without Reset Admin Setup */}
        <div className="pt-2 text-center text-xs text-gray-400 border-t border-gray-100 dark:border-gray-800">
          <span>© 2026 Vishal Enterprises • Bank & NBFC Loan Distribution Console</span>
        </div>

      </div>
    </div>
  );
}
