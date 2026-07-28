import React, { useState } from "react";
import { Sliders, UserPlus, ShieldAlert, Award, FileText, Landmark, RefreshCw, Search, Eye, CheckCircle2, XCircle, Clock } from "lucide-react";
import { DbState } from "../types";
import { defaultPermissions } from "../data/banks";
import { validateUserId, validatePassword, generateEmployeeId } from "../utils/validation";
import UserDetailsModal from "./UserDetailsModal";

interface MasterSettingsProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
}

export default function MasterSettings({ dbState, onUpdateDb }: MasterSettingsProps) {
  const [tab, setTab] = useState<"employee" | "dsa" | "branch" | "permissions_kyc" | "id_lookup">("employee");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [editingPermissionsEmpId, setEditingPermissionsEmpId] = useState<string | null>(null);
  const [selectedModalUser, setSelectedModalUser] = useState<{ id: string; type: "staff" | "dsa" } | null>(null);

  // Quick ID Lookup State
  const [lookupType, setLookupType] = useState<"loan" | "employee" | "dsa">("loan");
  const [lookupQuery, setLookupQuery] = useState("");

  // Employee Form State
  const [empName, setEmpName] = useState("");
  const [empMobile, setEmpMobile] = useState("");
  const [empRole, setEmpRole] = useState("Loan Officer");
  const [empDept, setEmpDept] = useState("Sales");
  const [empColor, setEmpColor] = useState<"blue" | "black" | "purple" | "orange">("blue");
  const [empSalary, setEmpSalary] = useState("25000");
  const [empUserId, setEmpUserId] = useState("");
  const [empPassword, setEmpPassword] = useState("");

  // DSA Form State
  const [dsaName, setDsaName] = useState("");
  const [dsaMobile, setDsaMobile] = useState("");
  const [dsaEmail, setDsaEmail] = useState("");
  const [dsaUserId, setDsaUserId] = useState("");
  const [dsaPassword, setDsaPassword] = useState("");
  const [dsaComm, setDsaComm] = useState("2.5");

  // Branch Form State
  const [branchName, setBranchName] = useState("");
  const [branchHead, setBranchHead] = useState("");
  const [branchUserId, setBranchUserId] = useState("");
  const [branchPassword, setBranchPassword] = useState("");
  const [branchMobile, setBranchMobile] = useState("");

  // Custom ID State Overrides
  const [customEmpId, setCustomEmpId] = useState("");
  const [customDsaId, setCustomDsaId] = useState("");
  const [customBranchId, setCustomBranchId] = useState("");

  // Individual Employee Permissions State
  const [empPermissions, setEmpPermissions] = useState<string[]>(["dashboard", "clients", "loans", "reports", "ai"]);

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empUserId.trim() || !empPassword.trim() || !empName.trim() || !empMobile.trim()) {
      alert("Please fill all required employee registration fields!");
      return;
    }

    const uRes = validateUserId(empUserId.trim());
    if (!uRes.valid) {
      alert(uRes.message);
      return;
    }

    const pRes = validatePassword(empPassword.trim());
    if (!pRes.valid) {
      alert(pRes.message);
      return;
    }

    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(empMobile.trim())) {
      alert("Please enter a valid 10-digit mobile number (e.g. 9876543210)!");
      return;
    }

    const autoEmpId = generateEmployeeId(dbState.employees || []);
    const newId = customEmpId.trim() !== "" ? customEmpId.trim() : autoEmpId;
    if ((dbState.employees || []).some(emp => emp.id === newId)) {
      alert(`Employee ID ${newId} already exists! Please enter a unique ID.`);
      return;
    }

    setLoading(true);
    const newEmp = {
      id: newId,
      name: empName.trim(),
      mobile: empMobile.trim(),
      role: empRole,
      department: empDept,
      color: empColor,
      salary: empSalary,
      userId: empUserId.trim(),
      password: empPassword.trim(),
      target: "300000",
      salesAchieved: "0",
      blocked: false,
      kycStatus: "Pending" as const,
      documents: {},
      permissions: empPermissions
    };

    const updatedEmployees = [...(dbState.employees || []), newEmp];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Employee ID Provisioned",
        message: `Staff member ${newEmp.name} registered under ID ${newEmp.id} with theme ${newEmp.color}. Account is immediately loggable.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({ ...dbState, employees: updatedEmployees, notifications: updatedNotifications });
    setSuccessMsg(`Staff ID Created Successfully: ${newId}. Credentials are live!`);
    
    // Reset Form
    setEmpName("");
    setEmpMobile("");
    setEmpUserId("");
    setEmpPassword("");
    setEmpSalary("25000");
    setCustomEmpId("");
    setEmpPermissions(["dashboard", "clients", "loans", "reports", "ai"]);

    setLoading(false);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  const handleCreateDSA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsaUserId.trim() || !dsaPassword.trim() || !dsaName.trim() || !dsaMobile.trim()) {
      alert("Please fill all required DSA partner fields!");
      return;
    }

    const uRes = validateUserId(dsaUserId.trim());
    if (!uRes.valid) {
      alert(uRes.message);
      return;
    }

    const pRes = validatePassword(dsaPassword.trim());
    if (!pRes.valid) {
      alert(pRes.message);
      return;
    }

    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(dsaMobile.trim())) {
      alert("Please enter a valid 10-digit mobile number (e.g. 9876543210)!");
      return;
    }

    const newId = customDsaId.trim() !== "" ? customDsaId.trim() : ("DSA" + Math.floor(1000 + Math.random() * 9000));
    if ((dbState.dsas || []).some(dsa => dsa.dsaId === newId)) {
      alert(`DSA Partner ID ${newId} already exists! Please enter a unique ID.`);
      return;
    }

    setLoading(true);
    const newDsa = {
      dsaId: newId,
      name: dsaName.trim(),
      mobile: dsaMobile.trim(),
      email: dsaEmail.trim(),
      userId: dsaUserId.trim(),
      password: dsaPassword.trim(),
      kycStatus: "Pending" as const,
      commissionRate: dsaComm,
      documents: {},
      subDsas: []
    };

    const updatedDsas = [...(dbState.dsas || []), newDsa];
    const newDsaSrvReq = {
      id: `SRV_DSA_${Date.now()}`,
      type: "DSA Registration" as const,
      requesterType: "dsa" as const,
      requesterId: newDsa.dsaId,
      requesterName: newDsa.name,
      mobile: newDsa.mobile,
      email: newDsa.email || "",
      city: "",
      title: `New DSA Partner ID Registration: ${newDsa.name} [${newDsa.dsaId}]`,
      description: `New DSA Partner ID registered. Partner: ${newDsa.name}, Mobile: ${newDsa.mobile}, User ID: ${newDsa.userId}. Commission Rate: ${newDsa.commissionRate}%. Pending Admin Review & KYC Approval.`,
      status: "Pending" as const,
      createdAt: new Date().toLocaleString("en-IN")
    };
    const updatedServiceRequests = [newDsaSrvReq, ...(dbState.serviceRequests || [])];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "DSA ID Provisioned",
        message: `DSA Partner ${newDsa.name} initialized under ID ${newDsa.dsaId} with commission tier ${newDsa.commissionRate}%. Account is immediately loggable.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({ ...dbState, dsas: updatedDsas, serviceRequests: updatedServiceRequests, notifications: updatedNotifications });
    setSuccessMsg(`DSA Partner ID Created: ${newId}. Credentials are live!`);

    // Reset Form
    setDsaName("");
    setDsaMobile("");
    setDsaEmail("");
    setDsaUserId("");
    setDsaPassword("");
    setDsaComm("2.5");
    setCustomDsaId("");

    setLoading(false);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchUserId.trim() || !branchPassword.trim() || !branchName.trim() || !branchHead.trim() || !branchMobile.trim()) {
      alert("Please fill all required branch credentials (including Branch Mobile)!");
      return;
    }

    const uRes = validateUserId(branchUserId.trim());
    if (!uRes.valid) {
      alert(uRes.message);
      return;
    }

    const pRes = validatePassword(branchPassword.trim());
    if (!pRes.valid) {
      alert(pRes.message);
      return;
    }

    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(branchMobile.trim())) {
      alert("Please enter a valid 10-digit mobile number (e.g. 9876543210)!");
      return;
    }

    const newId = customBranchId.trim() !== "" ? customBranchId.trim() : ("BR" + Math.floor(10 + Math.random() * 90));
    if ((dbState.branches || []).some(b => b.id === newId)) {
      alert(`Branch Office ID ${newId} already exists! Please enter a unique ID.`);
      return;
    }

    setLoading(true);
    const newBranch = {
      id: newId,
      name: branchName.trim(),
      head: branchHead.trim(),
      userId: branchUserId.trim(),
      password: branchPassword.trim(),
      mobile: branchMobile.trim()
    };

    const updatedBranches = [...(dbState.branches || []), newBranch];
    const newBranchSrvReq = {
      id: `SRV_BRN_${Date.now()}`,
      type: "Branch Registration" as const,
      requesterType: "branch" as const,
      requesterId: newBranch.id,
      requesterName: `${newBranch.name} (${newBranch.head})`,
      mobile: newBranch.mobile,
      email: "",
      city: "",
      title: `New Branch ID Registration: ${newBranch.name} [${newBranch.id}]`,
      description: `New Branch Office registered. Manager/Head: ${newBranch.head}, Mobile: ${newBranch.mobile}, User ID: ${newBranch.userId}. Pending Admin Review & KYC Approval.`,
      status: "Pending" as const,
      createdAt: new Date().toLocaleString("en-IN")
    };
    const updatedServiceRequests = [newBranchSrvReq, ...(dbState.serviceRequests || [])];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Branch Account Provisioned",
        message: `Branch office ${newBranch.name} initialized under ID ${newBranch.id}. Account is immediately loggable.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({ ...dbState, branches: updatedBranches, serviceRequests: updatedServiceRequests, notifications: updatedNotifications });
    setSuccessMsg(`Branch ID Created: ${newId}. Branch account credentials are live!`);

    // Reset Form
    setBranchName("");
    setBranchHead("");
    setBranchUserId("");
    setBranchPassword("");
    setBranchMobile("");
    setCustomBranchId("");

    setLoading(false);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-8 h-8 text-blue-600" />
            Master Creation Settings
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Bulk-create logins and unique credentials for Staff Members, DSA Partners, and Branches.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        <button
          onClick={() => setTab("employee")}
          className={`py-2 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "employee" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800 dark:text-gray-400"
          }`}
        >
          Create Employee
        </button>
        <button
          onClick={() => setTab("dsa")}
          className={`py-2 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "dsa" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800 dark:text-gray-400"
          }`}
        >
          Create DSA Partner
        </button>
        <button
          onClick={() => setTab("branch")}
          className={`py-2 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "branch" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800 dark:text-gray-400"
          }`}
        >
          Create Branch Office
        </button>
        <button
          onClick={() => setTab("permissions_kyc")}
          className={`py-2 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "permissions_kyc" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800 dark:text-gray-400"
          }`}
        >
          KYC & Permissions Desk
        </button>
        <button
          onClick={() => setTab("id_lookup")}
          className={`py-2 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
            tab === "id_lookup" ? "bg-indigo-600 text-white shadow" : "text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          Direct ID Inspector
        </button>
      </div>

      {successMsg && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-400 rounded-xl p-3.5 flex items-start gap-2 text-sm font-semibold">
          <Award className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Employee ID Creation Form */}
      {tab === "employee" && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">Provision Employee ID</h3>
          <form onSubmit={handleCreateEmployee} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Employee Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Singh"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Mobile Contact</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  value={empMobile}
                  onChange={(e) => setEmpMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Designation Role</label>
                <select
                  value={empRole}
                  onChange={(e) => setEmpRole(e.target.value)}
                  className="w-full text-sm border border-gray-200 bg-white text-gray-900 rounded-xl p-2.5 outline-none font-semibold focus:ring-2 focus:ring-blue-500"
                >
                  {Object.keys(defaultPermissions).map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Department Scope</label>
                <select
                  value={empDept}
                  onChange={(e) => setEmpDept(e.target.value)}
                  className="w-full text-sm border border-gray-200 bg-white text-gray-900 rounded-xl p-2.5 outline-none font-semibold focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Sales">Sales</option>
                  <option value="Loan Processing">Loan Processing</option>
                  <option value="Verification">Verification</option>
                  <option value="HR Accounts">HR Accounts</option>
                  <option value="IT">IT</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Monthly Base Salary (₹ INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 25000"
                  value={empSalary}
                  onChange={(e) => setEmpSalary(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Login User ID (Min 8 chars: Uppercase, Lowercase & Number)</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh101"
                  value={empUserId}
                  onChange={(e) => setEmpUserId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Private Password (Min 8 chars: Upper, Lower, Num & Special @,#,$)</label>
                <input
                  type="password"
                  placeholder="e.g. Pass@1234"
                  value={empPassword}
                  onChange={(e) => setEmpPassword(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Employee ID (Auto-Generated: {generateEmployeeId(dbState.employees || [])})</label>
                <input
                  type="text"
                  placeholder={`Auto-assigned: ${generateEmployeeId(dbState.employees || [])}`}
                  value={customEmpId}
                  onChange={(e) => setCustomEmpId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                />
              </div>

              <div className="col-span-1 md:col-span-2 border-t border-gray-150 dark:border-gray-800 pt-4 mt-2">
                <span className="text-xs font-bold text-indigo-600 block mb-2">CUSTOM INDIVIDUAL PORTAL PERMISSIONS</span>
                <p className="text-[11px] text-gray-450 dark:text-gray-400 mb-3">Enable or disable specific features/screens for this employee individual ID.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-200 dark:border-gray-800">
                  {[
                    { key: "dashboard", label: "Dashboard Overview" },
                    { key: "clients", label: "Customer Directory" },
                    { key: "loans", label: "Loan Management" },
                    { key: "hrms", label: "HRMS Portal" },
                    { key: "dsa", label: "DSA Partner Tab" },
                    { key: "reports", label: "MIS Reports / Downloads" },
                    { key: "ai", label: "AI Risk Evaluator" },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 text-xs text-gray-750 dark:text-gray-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={empPermissions.includes(item.key)}
                        onChange={() => {
                          if (empPermissions.includes(item.key)) {
                            setEmpPermissions(empPermissions.filter(p => p !== item.key));
                          } else {
                            setEmpPermissions([...empPermissions, item.key]);
                          }
                        }}
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Publish Employee Profile & ID
            </button>
          </form>
        </div>
      )}

      {/* DSA Partner ID Creation Form */}
      {tab === "dsa" && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">Provision DSA Partner ID</h3>
          <form onSubmit={handleCreateDSA} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">DSA Partner Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Amit Verma"
                  value={dsaName}
                  onChange={(e) => setDsaName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Mobile Contact</label>
                <input
                  type="tel"
                  placeholder="e.g. 9811122233"
                  maxLength={10}
                  value={dsaMobile}
                  onChange={(e) => setDsaMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Email ID</label>
                <input
                  type="email"
                  placeholder="e.g. amit@dsa.com"
                  value={dsaEmail}
                  onChange={(e) => setDsaEmail(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Commission Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 5.0"
                  value={dsaComm}
                  onChange={(e) => setDsaComm(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Login User ID (Min 8 chars: Uppercase, Lowercase & Number)</label>
                <input
                  type="text"
                  placeholder="e.g. AmitDsa101"
                  value={dsaUserId}
                  onChange={(e) => setDsaUserId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Private Password (Min 8 chars: Upper, Lower, Num & Special @,#,$)</label>
                <input
                  type="password"
                  placeholder="e.g. Pass@1234"
                  value={dsaPassword}
                  onChange={(e) => setDsaPassword(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Custom DSA Partner ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. DSA8899 (leave blank to auto-generate)"
                  value={customDsaId}
                  onChange={(e) => setCustomDsaId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Publish DSA Partner Profile & ID
            </button>
          </form>
        </div>
      )}

      {/* Branch Creation Form */}
      {tab === "branch" && (
        <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">Provision Branch Account</h3>
          <form onSubmit={handleCreateBranch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Branch Name / Code</label>
                <input
                  type="text"
                  placeholder="e.g. Delhi Head Office - BR01"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Branch Manager Name</label>
                <input
                  type="text"
                  placeholder="e.g. Vikram Malhotra"
                  value={branchHead}
                  onChange={(e) => setBranchHead(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Login User ID (Min 8 chars: Uppercase, Lowercase & Number)</label>
                <input
                  type="text"
                  placeholder="e.g. BranchDelhi101"
                  value={branchUserId}
                  onChange={(e) => setBranchUserId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Private Password (Min 8 chars: Upper, Lower, Num & Special @,#,$)</label>
                <input
                  type="password"
                  placeholder="e.g. Pass@1234"
                  value={branchPassword}
                  onChange={(e) => setBranchPassword(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none font-mono"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Branch Mobile Contact</label>
                <input
                  type="tel"
                  placeholder="e.g. 7645862234"
                  maxLength={10}
                  value={branchMobile}
                  onChange={(e) => setBranchMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Custom Branch ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. BR99 (leave blank to auto-generate)"
                  value={customBranchId}
                  onChange={(e) => setCustomBranchId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Publish Branch Office Credentials
            </button>
          </form>
        </div>
      )}

      {/* KYC & Role Permission Configuration Panel */}
      {tab === "permissions_kyc" && (
        <div className="space-y-6">
          
          {/* Section 1: Dynamic Role Permission Management */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2 border-b pb-3">
              <ShieldAlert className="w-5 h-5 text-indigo-500" />
              Dynamic Access Permissions Control Desk
            </h3>
            <p className="text-xs text-gray-400">
              Admin-level override to toggle which menus, dashboards, and options are visible for each login category ID.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {/* Role Columns */}
              {["staff", "dsa", "branch"].map((roleKey) => {
                const currentPerms = dbState.permissions?.[roleKey] || (
                  roleKey === "staff" ? ["dashboard", "clients", "loans", "reports", "ai"] :
                  roleKey === "dsa" ? ["dashboard", "clients", "loans", "dsa", "ai", "reports"] :
                  ["dashboard", "clients", "loans", "reports", "dsa", "ai", "hrms"]
                );

                const kycReqList = dbState.permissions?.["kyc_required"] || ["staff", "dsa", "branch"];
                const isKycRequired = kycReqList.includes(roleKey);

                const handleTogglePerm = (panelKey: string) => {
                  let updatedList = [...currentPerms];
                  if (updatedList.includes(panelKey)) {
                    updatedList = updatedList.filter(p => p !== panelKey);
                  } else {
                    updatedList.push(panelKey);
                  }
                  
                  const updatedPerms = {
                    ...dbState.permissions,
                    [roleKey]: updatedList
                  };
                  onUpdateDb({ ...dbState, permissions: updatedPerms });
                };

                const handleToggleKycReq = () => {
                  let updatedKycList = [...kycReqList];
                  if (updatedKycList.includes(roleKey)) {
                    updatedKycList = updatedKycList.filter(r => r !== roleKey);
                  } else {
                    updatedKycList.push(roleKey);
                  }
                  
                  const updatedPerms = {
                    ...dbState.permissions,
                    ["kyc_required"]: updatedKycList
                  };
                  onUpdateDb({ ...dbState, permissions: updatedPerms });
                };

                return (
                  <div key={roleKey} className="bg-gray-50/50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block border-b pb-1">
                      {roleKey.toUpperCase()} PORTAL PERMISSIONS
                    </span>
                    
                    <div className="space-y-2 pt-1">
                      {[
                        { key: "dashboard", label: "Dashboard Overview" },
                        { key: "clients", label: "Customer Directory" },
                        { key: "loans", label: "Loan Management" },
                        { key: "hrms", label: "HRMS Portal" },
                        { key: "dsa", label: "DSA Partner Tab" },
                        { key: "reports", label: "MIS Reports / Downloads" },
                        { key: "ai", label: "AI Risk Evaluator" },
                      ].map((item) => (
                        <label key={item.key} className="flex items-center gap-2.5 text-xs text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600 select-none">
                          <input
                            type="checkbox"
                            checked={currentPerms.includes(item.key)}
                            onChange={() => handleTogglePerm(item.key)}
                            className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                          />
                          {item.label}
                        </label>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-gray-200/50 dark:border-gray-800/50">
                      <label className="flex items-center gap-2.5 text-xs font-bold text-rose-600 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isKycRequired}
                          onChange={handleToggleKycReq}
                          className="rounded text-rose-600 focus:ring-rose-500 w-3.5 h-3.5"
                        />
                        Require KYC on Login
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: KYC Verification Approval Desk */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2 border-b pb-3">
              <Award className="w-5 h-5 text-emerald-500" />
              KYC & Documents Verification approvals desk
            </h3>
            
            {/* Staff KYC & Salary */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">Staff Members KYC & Base Salary (Total: {dbState.employees.length})</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b text-gray-400">
                      <th className="py-2 font-bold uppercase">ID</th>
                      <th className="py-2 font-bold uppercase">Name</th>
                      <th className="py-2 font-bold uppercase">Designation</th>
                      <th className="py-2 font-bold uppercase">Base Salary</th>
                      <th className="py-2 font-bold uppercase">KYC Status</th>
                      <th className="py-2 font-bold uppercase">Attached Docs</th>
                      <th className="py-2 font-bold uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {dbState.employees.map((emp) => {
                      const empKyc = emp.kycStatus || "Pending";
                      const handleKycStatusUpdate = (status: "Approved" | "Rejected") => {
                        const updated = dbState.employees.map(e => e.id === emp.id ? { ...e, kycStatus: status } : e);
                        onUpdateDb({ ...dbState, employees: updated });
                        alert(`Employee ${emp.name} KYC status updated to ${status}!`);
                      };

                      const handleSalaryUpdate = (newSal: string) => {
                        const updated = dbState.employees.map(e => e.id === emp.id ? { ...e, salary: newSal } : e);
                        onUpdateDb({ ...dbState, employees: updated });
                      };

                      return (
                        <React.Fragment key={emp.id}>
                          <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30">
                            <td className="py-3 font-mono font-bold text-gray-800 dark:text-gray-300">{emp.id}</td>
                            <td className="py-3 font-semibold text-gray-800 dark:text-gray-200">{emp.name}</td>
                            <td className="py-3 text-gray-500">{emp.role}</td>
                            <td className="py-3">
                              <div className="flex items-center gap-1">
                                <span className="font-bold text-gray-400">₹</span>
                                <input
                                  type="number"
                                  defaultValue={emp.salary || "25000"}
                                  onBlur={(e) => handleSalaryUpdate(e.target.value)}
                                  className="w-24 px-2 py-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded font-mono font-extrabold text-xs text-emerald-600 outline-none focus:ring-1 focus:ring-emerald-500"
                                  title="Edit custom salary for staff"
                                />
                              </div>
                            </td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                                empKyc === "Approved" ? "bg-emerald-50 text-emerald-700" :
                                empKyc === "Submitted / Under Review" ? "bg-amber-50 text-amber-700 animate-pulse" :
                                empKyc === "Rejected" ? "bg-rose-50 text-rose-700" : "bg-gray-50 text-gray-500"
                              }`}>
                                {empKyc}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex gap-2 flex-wrap">
                                {emp.documents?.aadhaar && (
                                  <a href={emp.documents.aadhaar} download={`aadhar_${emp.id}.png`} className="text-blue-500 hover:underline font-semibold">Aadhaar Front & Back</a>
                                )}
                                {emp.documents?.pan && (
                                  <a href={emp.documents.pan} download={`pan_${emp.id}.png`} className="text-blue-500 hover:underline font-semibold">PAN Card</a>
                                )}
                                {emp.documents?.education && (
                                  <a href={emp.documents.education} download={`education_${emp.id}.png`} className="text-blue-500 hover:underline font-semibold">Education Proof</a>
                                )}
                                {emp.documents?.passbook && (
                                  <a href={emp.documents.passbook} download={`bank_${emp.id}.png`} className="text-blue-500 hover:underline font-semibold">Bank Passbook</a>
                                )}
                                {!emp.documents?.aadhaar && !emp.documents?.pan && !emp.documents?.education && !emp.documents?.passbook && <span className="text-gray-400 italic">No Uploads</span>}
                              </div>
                            </td>
                            <td className="py-3 text-right space-x-1.5">
                              <button
                                onClick={() => setEditingPermissionsEmpId(editingPermissionsEmpId === emp.id ? null : emp.id)}
                                className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-400 font-extrabold px-2 py-1 rounded text-[10px] transition cursor-pointer"
                              >
                                {editingPermissionsEmpId === emp.id ? "Close" : "Permissions"}
                              </button>
                              {empKyc !== "Approved" && (
                                <button
                                  onClick={() => handleKycStatusUpdate("Approved")}
                                  className="bg-emerald-600 text-white font-bold px-2 py-1 rounded text-[10px] hover:bg-emerald-700 cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {empKyc !== "Rejected" && (
                                <button
                                  onClick={() => handleKycStatusUpdate("Rejected")}
                                  className="bg-rose-600 text-white font-bold px-2 py-1 rounded text-[10px] hover:bg-rose-700 cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                            </td>
                          </tr>
                          {editingPermissionsEmpId === emp.id && (
                            <tr className="bg-indigo-50/20 dark:bg-indigo-950/10">
                              <td colSpan={6} className="p-4 border-b border-indigo-100 dark:border-indigo-900">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">Individual Portal Permissions for {emp.name} ({emp.id})</span>
                                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Updates take effect instantly in real-time</span>
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-gray-950 p-4 rounded-2xl border border-gray-250 dark:border-gray-800">
                                    {[
                                      { key: "dashboard", label: "Dashboard Overview" },
                                      { key: "clients", label: "Customer Directory" },
                                      { key: "loans", label: "Loan Management" },
                                      { key: "hrms", label: "HRMS Portal" },
                                      { key: "dsa", label: "DSA Partner Tab" },
                                      { key: "reports", label: "MIS Reports / Downloads" },
                                      { key: "ai", label: "AI Risk Evaluator" },
                                    ].map((item) => {
                                      const hasPerm = (emp.permissions || ["dashboard", "clients", "loans", "reports", "ai"]).includes(item.key);
                                      const togglePerm = () => {
                                        const currentPerms = emp.permissions || ["dashboard", "clients", "loans", "reports", "ai"];
                                        const updatedPerms = hasPerm 
                                          ? currentPerms.filter(p => p !== item.key)
                                          : [...currentPerms, item.key];
                                        
                                        const updatedEmployees = dbState.employees.map(e => e.id === emp.id ? { ...e, permissions: updatedPerms } : e);
                                        onUpdateDb({ ...dbState, employees: updatedEmployees });
                                      };

                                      return (
                                        <label key={item.key} className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                                          <input
                                            type="checkbox"
                                            checked={hasPerm}
                                            onChange={togglePerm}
                                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                                          />
                                          {item.label}
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* DSA KYC & Custom Commission */}
            <div className="space-y-2 pt-4 border-t">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">DSA Partners KYC & Custom Commission (Total: {dbState.dsas.length})</span>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b text-gray-400">
                      <th className="py-2 font-bold uppercase">ID</th>
                      <th className="py-2 font-bold uppercase">Name</th>
                      <th className="py-2 font-bold uppercase">Mobile</th>
                      <th className="py-2 font-bold uppercase">Commission %</th>
                      <th className="py-2 font-bold uppercase">KYC Status</th>
                      <th className="py-2 font-bold uppercase">Attached Docs</th>
                      <th className="py-2 font-bold uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {dbState.dsas.map((d) => {
                      const dsaKyc = d.kycStatus || "Pending";
                      const handleKycStatusUpdate = (status: "Approved" | "Rejected") => {
                        const updated = dbState.dsas.map(item => item.dsaId === d.dsaId ? { ...item, kycStatus: status } : item);
                        onUpdateDb({ ...dbState, dsas: updated });
                        alert(`DSA Partner ${d.name} KYC status updated to ${status}!`);
                      };

                      const handleCommUpdate = (newComm: string) => {
                        const updated = dbState.dsas.map(item => item.dsaId === d.dsaId ? { ...item, commissionRate: newComm } : item);
                        onUpdateDb({ ...dbState, dsas: updated });
                      };

                      return (
                        <tr key={d.dsaId} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30">
                          <td className="py-3 font-mono font-bold text-gray-800 dark:text-gray-300">{d.dsaId}</td>
                          <td className="py-3 font-semibold text-gray-800 dark:text-gray-200">{d.name}</td>
                          <td className="py-3 text-gray-500">{d.mobile}</td>
                          <td className="py-3">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="0.1"
                                defaultValue={d.commissionRate || "2.5"}
                                onBlur={(e) => handleCommUpdate(e.target.value)}
                                className="w-16 px-2 py-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded font-mono font-extrabold text-xs text-blue-600 outline-none focus:ring-1 focus:ring-blue-500"
                                title="Edit custom commission rate for DSA"
                              />
                              <span className="font-bold text-gray-400">%</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              dsaKyc === "Approved" ? "bg-emerald-50 text-emerald-700" :
                              dsaKyc === "Submitted / Under Review" ? "bg-amber-50 text-amber-700 animate-pulse" :
                              dsaKyc === "Rejected" ? "bg-rose-50 text-rose-700" : "bg-gray-50 text-gray-500"
                            }`}>
                              {dsaKyc}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex gap-2 flex-wrap">
                              {d.documents?.aadhar && (
                                <a href={d.documents.aadhar} download={`dsa_aadhar_${d.dsaId}.png`} className="text-blue-500 hover:underline">Aadhaar</a>
                              )}
                              {d.documents?.pan && (
                                <a href={d.documents.pan} download={`dsa_pan_${d.dsaId}.png`} className="text-blue-500 hover:underline">PAN</a>
                              )}
                              {d.documents?.education && (
                                <a href={d.documents.education} download={`dsa_education_${d.dsaId}.png`} className="text-blue-500 hover:underline">Education</a>
                              )}
                              {d.documents?.passbook && (
                                <a href={d.documents.passbook} download={`dsa_bank_${d.dsaId}.png`} className="text-blue-500 hover:underline">Bank</a>
                              )}
                              {!d.documents?.aadhar && !d.documents?.pan && !d.documents?.education && !d.documents?.passbook && <span className="text-gray-400 italic">No Uploads</span>}
                            </div>
                          </td>
                          <td className="py-3 text-right space-x-1.5">
                            <button
                              onClick={() => {
                                const nextBlocked = !d.blocked;
                                const updated = dbState.dsas.map(item => item.dsaId === d.dsaId ? { ...item, blocked: nextBlocked, status: nextBlocked ? ("Blocked" as const) : ("Active" as const) } : item);
                                onUpdateDb({ ...dbState, dsas: updated });
                                alert(`DSA Partner ${d.name} is now ${nextBlocked ? "Blocked" : "Active"}`);
                              }}
                              className={`font-bold px-2 py-1 rounded text-[10px] cursor-pointer text-white ${
                                d.blocked ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-600 hover:bg-amber-700"
                              }`}
                            >
                              {d.blocked ? "Unblock" : "Block"}
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete DSA Partner ${d.name} [${d.dsaId}]?`)) {
                                  const updated = dbState.dsas.filter(item => item.dsaId !== d.dsaId);
                                  onUpdateDb({ ...dbState, dsas: updated });
                                  alert(`DSA Partner ${d.name} deleted.`);
                                }
                              }}
                              className="bg-rose-600 text-white font-bold px-2 py-1 rounded text-[10px] hover:bg-rose-700 cursor-pointer"
                            >
                              Delete
                            </button>
                            {dsaKyc !== "Approved" && (
                              <button
                                onClick={() => handleKycStatusUpdate("Approved")}
                                className="bg-emerald-600 text-white font-bold px-2 py-1 rounded text-[10px] hover:bg-emerald-700 cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {dsaKyc !== "Rejected" && (
                              <button
                                onClick={() => handleKycStatusUpdate("Rejected")}
                                className="bg-rose-600 text-white font-bold px-2 py-1 rounded text-[10px] hover:bg-rose-700 cursor-pointer"
                              >
                                Reject
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Registered Branches Directory & KYC */}
            <div className="space-y-2 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block">
                    🏢 Registered Branch Offices Console (Total: {dbState.branches.length})
                  </span>
                  <p className="text-[11px] text-gray-500">
                    All Branch IDs registered online. Admin can inspect details, manage passwords, and approve KYC status.
                  </p>
                </div>
              </div>

              {dbState.branches.length === 0 ? (
                <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-2xl text-center text-xs text-gray-400">
                  No Branch IDs registered yet. New branch self-registrations from the Branch Login page will appear here instantly.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b text-gray-400">
                        <th className="py-2 font-bold uppercase">Branch ID</th>
                        <th className="py-2 font-bold uppercase">Branch Name</th>
                        <th className="py-2 font-bold uppercase">Manager / Head</th>
                        <th className="py-2 font-bold uppercase">Mobile & Email</th>
                        <th className="py-2 font-bold uppercase">User ID</th>
                        <th className="py-2 font-bold uppercase">KYC Status</th>
                        <th className="py-2 font-bold uppercase text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {dbState.branches.map((b) => {
                        const branchKyc = b.kycStatus || "Pending";
                        const handleKycStatusUpdate = (status: "Approved" | "Rejected") => {
                          const updated = dbState.branches.map(item => item.id === b.id ? { ...item, kycStatus: status } : item);
                          onUpdateDb({ ...dbState, branches: updated });
                          alert(`Branch Office ${b.name} KYC status updated to ${status}!`);
                        };

                        return (
                          <tr key={b.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30">
                            <td className="py-3 font-mono font-bold text-blue-600 dark:text-blue-400">{b.id}</td>
                            <td className="py-3 font-semibold text-gray-800 dark:text-gray-200">
                              <div>{b.name}</div>
                              {b.address && <div className="text-[10px] text-gray-400 font-normal">{b.address}</div>}
                            </td>
                            <td className="py-3 text-gray-700 dark:text-gray-300 font-medium">{b.head}</td>
                            <td className="py-3 text-gray-500">
                              <div>{b.mobile || "N/A"}</div>
                              {b.email && <div className="text-[10px] text-gray-400">{b.email}</div>}
                            </td>
                            <td className="py-3 font-mono text-gray-600 dark:text-gray-400 font-bold">
                              {b.userId}
                            </td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                                branchKyc === "Approved" ? "bg-emerald-50 text-emerald-700" :
                                branchKyc === "Submitted / Under Review" ? "bg-amber-50 text-amber-700 animate-pulse" :
                                branchKyc === "Rejected" ? "bg-rose-50 text-rose-700" : "bg-gray-50 text-gray-500"
                              }`}>
                                {branchKyc}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-1.5">
                              {branchKyc !== "Approved" && (
                                <button
                                  onClick={() => handleKycStatusUpdate("Approved")}
                                  className="bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] hover:bg-emerald-700 cursor-pointer shadow-sm"
                                >
                                  Approve KYC
                                </button>
                              )}
                              {branchKyc !== "Rejected" && (
                                <button
                                  onClick={() => handleKycStatusUpdate("Rejected")}
                                  className="bg-rose-600 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] hover:bg-rose-700 cursor-pointer shadow-sm"
                                >
                                  Reject
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Direct ID Inspector Console (Loan ID, Employee ID, DSA ID) */}
      {tab === "id_lookup" && (
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-br from-indigo-900/10 via-slate-900/5 to-purple-900/10 border-indigo-200 dark:border-indigo-900/50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
                  <Search className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  Admin Direct ID Inspector Console
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Quickly retrieve complete record details by entering a Loan ID, Employee ID, or DSA ID.
                </p>
              </div>

              {/* Category Selector */}
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700 self-start md:self-auto">
                <button
                  onClick={() => { setLookupType("loan"); setLookupQuery(""); }}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    lookupType === "loan" ? "bg-indigo-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  Loan ID
                </button>
                <button
                  onClick={() => { setLookupType("employee"); setLookupQuery(""); }}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    lookupType === "employee" ? "bg-indigo-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  Employee ID
                </button>
                <button
                  onClick={() => { setLookupType("dsa"); setLookupQuery(""); }}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    lookupType === "dsa" ? "bg-indigo-600 text-white shadow-sm" : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  DSA ID
                </button>
              </div>
            </div>

            {/* Search Input Bar */}
            <div className="relative mb-6">
              <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder={
                  lookupType === "loan"
                    ? "Enter Loan ID (e.g. LN101, LN102) or Client Name..."
                    : lookupType === "employee"
                    ? "Enter Employee ID (e.g. EMP101, EMP102) or Staff Name / User ID..."
                    : "Enter DSA ID (e.g. DSA101, DSA102) or Partner Name / User ID..."
                }
                className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-medium shadow-sm text-gray-900 dark:text-white"
              />
            </div>

            {/* Quick Quick-Select Pill Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Quick IDs:</span>
              {lookupType === "loan" && (dbState.loans || []).map(l => (
                <button
                  key={l.id}
                  onClick={() => setLookupQuery(l.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                    lookupQuery === l.id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 hover:border-indigo-400"
                  }`}
                >
                  {l.id}
                </button>
              ))}

              {lookupType === "employee" && (dbState.employees || []).map(e => (
                <button
                  key={e.id}
                  onClick={() => setLookupQuery(e.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                    lookupQuery === e.id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 hover:border-indigo-400"
                  }`}
                >
                  {e.id} ({e.name})
                </button>
              ))}

              {lookupType === "dsa" && (dbState.dsas || []).map(d => (
                <button
                  key={d.dsaId}
                  onClick={() => setLookupQuery(d.dsaId)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-bold transition cursor-pointer ${
                    lookupQuery === d.dsaId ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 hover:border-indigo-400"
                  }`}
                >
                  {d.dsaId} ({d.name})
                </button>
              ))}
            </div>
          </div>

          {/* Results Display Grid */}
          <div>
            {/* LOAN LOOKUP RESULTS */}
            {lookupType === "loan" && (() => {
              const matchedLoans = (dbState.loans || []).filter(l =>
                !lookupQuery.trim() ||
                l.id.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                l.client.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                l.bank.toLowerCase().includes(lookupQuery.toLowerCase().trim())
              );

              if (matchedLoans.length === 0) {
                return (
                  <div className="glass-card p-12 text-center text-gray-500 space-y-2">
                    <Search className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="font-semibold text-sm">No Loan matching Loan ID "{lookupQuery}" was found.</p>
                    <p className="text-xs text-gray-400">Try searching for IDs like LN101, LN102, or client names.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedLoans.map(l => (
                    <div key={l.id} className="glass-card p-5 space-y-4 border-l-4 border-l-indigo-600 hover:shadow-lg transition">
                      <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800">
                              {l.id}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              l.status === "Approved" || l.status === "Disbursed" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" :
                              l.status === "Rejected" ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" :
                              "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            }`}>
                              {l.status}
                            </span>
                          </div>
                          <h4 className="font-bold text-lg text-gray-900 dark:text-white mt-1">{l.client}</h4>
                          <p className="text-xs text-gray-500 font-medium">{l.type} • {l.bank}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block font-bold uppercase">Loan Amount</span>
                          <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">₹{Number(l.amount).toLocaleString("en-IN")}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-gray-50/70 dark:bg-gray-900/50 p-3.5 rounded-xl">
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Interest Rate</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{l.rate}% p.a.</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Tenure</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{l.tenure} Yrs</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Est. Monthly EMI</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">₹{Number(l.monthly).toLocaleString("en-IN")}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Assigned Officer</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{l.focusEmpId || "Unassigned"}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Applied Date</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{l.date}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Processing Fee</span>
                          <span className={`font-bold ${l.processingChargePaid ? "text-emerald-600" : "text-amber-600"}`}>
                            {l.processingChargePaid ? "Paid ✓" : "Pending"}
                          </span>
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-xs text-gray-500">
                        <span>Sanction Doc: {l.sanctionFile ? <strong className="text-emerald-600">Attached ({l.sanctionLetterApproval})</strong> : "Not Uploaded"}</span>
                        <span>Client Doc: {l.uploadedDocName ? <strong className="text-emerald-600">Uploaded ({l.docApproval})</strong> : "None"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* EMPLOYEE LOOKUP RESULTS */}
            {lookupType === "employee" && (() => {
              const matchedEmps = (dbState.employees || []).filter(e =>
                !lookupQuery.trim() ||
                e.id.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                e.name.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                e.userId.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                e.mobile.includes(lookupQuery.trim())
              );

              if (matchedEmps.length === 0) {
                return (
                  <div className="glass-card p-12 text-center text-gray-500 space-y-2">
                    <Search className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="font-semibold text-sm">No Employee matching Employee ID "{lookupQuery}" was found.</p>
                    <p className="text-xs text-gray-400">Try searching for Employee IDs like EMP101, EMP102, or staff names.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedEmps.map(e => (
                    <div key={e.id} className="glass-card p-5 space-y-4 border-l-4 border-l-blue-600 hover:shadow-lg transition">
                      <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 rounded-md border border-blue-200 dark:border-blue-800">
                              {e.id}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              e.blocked ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                            }`}>
                              {e.blocked ? "Blocked" : "Active Staff"}
                            </span>
                          </div>
                          <h4 className="font-bold text-lg text-gray-900 dark:text-white mt-1">{e.name}</h4>
                          <p className="text-xs text-gray-500 font-medium">{e.role} • {e.department} Dept</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block font-bold uppercase">Base Salary</span>
                          <span className="font-bold text-base text-gray-900 dark:text-white">₹{Number(e.salary || 0).toLocaleString("en-IN")} / mo</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-gray-50/70 dark:bg-gray-900/50 p-3.5 rounded-xl">
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Login User ID</span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{e.userId}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Mobile Number</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{e.mobile}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">KYC Verification</span>
                          <span className={`font-bold ${e.kycStatus === "Approved" ? "text-emerald-600" : "text-amber-600"}`}>
                            {e.kycStatus || "Pending"}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Sales Target</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">₹{Number(e.target || 0).toLocaleString("en-IN")}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Achieved Sales</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{Number(e.salesAchieved || 0).toLocaleString("en-IN")}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Password Set</span>
                          <span className="font-mono text-gray-600 dark:text-gray-400">{e.password ? "••••••••" : "Not set"}</span>
                        </div>
                      </div>

                      {e.permissions && e.permissions.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Permitted Portal Modules:</span>
                          <div className="flex flex-wrap gap-1">
                            {e.permissions.map(p => (
                              <span key={p} className="text-[10px] bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold px-2 py-0.5 rounded">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => setSelectedModalUser({ id: e.id, type: "staff" })}
                        className="w-full py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-blue-200 dark:border-blue-800"
                      >
                        <Eye className="w-4 h-4" /> View Full Profile, KYC & Loans (सभी विवरण)
                      </button>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* DSA LOOKUP RESULTS */}
            {lookupType === "dsa" && (() => {
              const matchedDsas = (dbState.dsas || []).filter(d =>
                !lookupQuery.trim() ||
                d.dsaId.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                d.name.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                d.userId.toLowerCase().includes(lookupQuery.toLowerCase().trim()) ||
                d.mobile.includes(lookupQuery.trim())
              );

              if (matchedDsas.length === 0) {
                return (
                  <div className="glass-card p-12 text-center text-gray-500 space-y-2">
                    <Search className="w-10 h-10 text-gray-300 mx-auto" />
                    <p className="font-semibold text-sm">No DSA Partner matching DSA ID "{lookupQuery}" was found.</p>
                    <p className="text-xs text-gray-400">Try searching for DSA IDs like DSA101, DSA102, or partner names.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedDsas.map(d => (
                    <div key={d.dsaId} className="glass-card p-5 space-y-4 border-l-4 border-l-purple-600 hover:shadow-lg transition">
                      <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-2.5 py-0.5 rounded-md border border-purple-200 dark:border-purple-800">
                              {d.dsaId}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              d.kycStatus === "Approved" ? "bg-emerald-100 text-emerald-700" :
                              d.kycStatus === "Rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                            }`}>
                              KYC: {d.kycStatus || "Pending"}
                            </span>
                          </div>
                          <h4 className="font-bold text-lg text-gray-900 dark:text-white mt-1">{d.name}</h4>
                          <p className="text-xs text-gray-500 font-medium">{d.email || "No Email recorded"}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block font-bold uppercase">Commission Rate</span>
                          <span className="font-bold text-base text-purple-600 dark:text-purple-400">{d.commissionRate}% Per Loan</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-gray-50/70 dark:bg-gray-900/50 p-3.5 rounded-xl">
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Login User ID</span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{d.userId}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Mobile Number</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{d.mobile}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-semibold text-[10px] uppercase">Sub-DSAs Count</span>
                          <span className="font-bold text-gray-800 dark:text-gray-200">{(d.subDsas || []).length} Agents</span>
                        </div>
                      </div>

                      {d.subDsas && d.subDsas.length > 0 && (
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Sub-DSA Agent Team:</span>
                          <div className="space-y-1">
                            {d.subDsas.map((sub, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs bg-purple-50/50 dark:bg-purple-950/20 px-2.5 py-1 rounded border border-purple-100 dark:border-purple-900 font-medium text-gray-800 dark:text-gray-200">
                                <span>{typeof sub === "string" ? sub : JSON.stringify(sub)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {selectedModalUser && (
        <UserDetailsModal
          userType={selectedModalUser.type}
          userId={selectedModalUser.id}
          dbState={dbState}
          onClose={() => setSelectedModalUser(null)}
          onUpdateDb={onUpdateDb}
          currentRole="admin"
        />
      )}
    </div>
  );
}
