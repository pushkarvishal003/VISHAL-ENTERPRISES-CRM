import React, { useState } from "react";
import { Users, Calendar, Award, DollarSign, UserCheck, ShieldAlert, AlertCircle, Trash2, Eye, Link2, Share2, Copy, Check, PlusCircle, Search } from "lucide-react";
import { DbState, Employee, LeaveRequest, AttendanceRecord } from "../types";
import UserDetailsModal from "./UserDetailsModal";
import ReferralLeadModal from "./ReferralLeadModal";
import { validateUserId, validatePassword, generateEmployeeId } from "../utils/validation";

interface EmployeeManagementProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser?: any;
  currentRole?: string;
}

export default function EmployeeManagement({ dbState, onUpdateDb, currentUser, currentRole = "admin" }: EmployeeManagementProps) {
  const [tab, setTab] = useState<"list" | "attendance" | "salary" | "target" | "performance" | "leave" | "referral">("list");
  const [selectedEmpModalId, setSelectedEmpModalId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Staff Referral State
  const [selectedStaffForRefLink, setSelectedStaffForRefLink] = useState<string>(
    currentUser && currentUser.id ? currentUser.id : dbState.employees[0]?.id || "EMP101"
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);

  const isAdmin = currentRole === "admin";
  const isStaff = currentRole === "staff";

  // Data isolation: staff sees only their own employee record, non-admin cannot see other staff records or salaries
  const scopedEmployees = isAdmin 
    ? dbState.employees 
    : isStaff && currentUser 
      ? dbState.employees.filter(e => e.id === currentUser.id || e.userId === currentUser.userId)
      : [];

  const filteredEmployees = scopedEmployees.filter(e => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      e.id.toLowerCase().includes(q) ||
      e.name.toLowerCase().includes(q) ||
      e.mobile.includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q) ||
      (e.userId && e.userId.toLowerCase().includes(q))
    );
  });
  
  // Salary paid state (tracks paid IDs local to session or persisted in db State)
  const [paidLedger, setPaidLedger] = useState<string[]>([]);
  const [targetAmount, setTargetAmount] = useState("");
  const [targetEmpId, setTargetEmpId] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleBlockToggle = (empId: string) => {
    const updatedEmps = dbState.employees.map(e => {
      if (e.id === empId) {
        return { ...e, blocked: !e.blocked };
      }
      return e;
    });
    onUpdateDb({ ...dbState, employees: updatedEmps });
  };

  const handleDeleteEmployee = (empId: string) => {
    if (confirm(`Are you sure you want to terminate and delete Employee ID ${empId}? This will remove all trace records.`)) {
      const filtered = dbState.employees.filter(e => e.id !== empId);
      onUpdateDb({ ...dbState, employees: filtered });
    }
  };

  const handleUpdatePassword = (empId: string, np: string) => {
    const pRes = validatePassword(np.trim());
    if (!pRes.valid) {
      alert(pRes.message);
      return;
    }
    const updatedEmps = dbState.employees.map(e => {
      if (e.id === empId) {
        return { ...e, password: np.trim() };
      }
      return e;
    });
    onUpdateDb({ ...dbState, employees: updatedEmps });
    alert("Password changed successfully!");
  };

  const handleSetTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmpId || !targetAmount) {
      alert("Please select employee and provide target amount.");
      return;
    }

    const updatedEmps = dbState.employees.map(emp => {
      if (emp.id === targetEmpId) {
        return { ...emp, target: targetAmount };
      }
      return emp;
    });

    onUpdateDb({ ...dbState, employees: updatedEmps });
    setSuccessMsg("Target metrics updated successfully!");
    setTargetAmount("");

    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  };

  const handleLeaveAction = (leaveId: string, action: "Approved" | "Rejected") => {
    const updatedLeaves = dbState.leaves.map(l => {
      if (l.id === leaveId) {
        return { ...l, status: action };
      }
      return l;
    });
    onUpdateDb({ ...dbState, leaves: updatedLeaves });
  };

  const handlePaySalary = (empId: string) => {
    if (!paidLedger.includes(empId)) {
      setPaidLedger(prev => [...prev, empId]);
      alert("Salary disbursed successfully to bank ledger!");
    }
  };

  // Helper calculation for payroll
  const calculateProratedSalary = (baseSalary: string, empId: string) => {
    const base = parseFloat(baseSalary || "0");
    const atts = dbState.attendance.filter(a => a.empId === empId);
    let totalHours = atts.reduce((acc, curr) => {
      // parse hour e.g. "9 Hours" -> 9
      const h = parseFloat(curr.hours || "8");
      return acc + (isNaN(h) ? 8 : h);
    }, 0);
    
    // Assume standard monthly load is 240 hours
    const prorated = Math.round((base / 240) * Math.min(totalHours, 240));
    return { prorated, totalHours };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-600" />
            Enterprise HRMS Portal
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Control employee records, payroll payout calculations, real-time targets, and leave requests.
          </p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-2 flex-wrap bg-gray-50 dark:bg-gray-950 p-2 rounded-2xl border border-gray-200/50 dark:border-gray-800/50">
        {[
          { key: "list", label: "Registered Staff" },
          ...(isStaff ? [{ key: "referral", label: "🔗 Referral Link & Leads" }] : []),
          { key: "attendance", label: "Live Hours Log" },
          { key: "salary", label: "Payroll Calculator" },
          { key: "target", label: "Targets Console" },
          { key: "performance", label: "Performance Tracker" },
          { key: "leave", label: "Leave Requests" }
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`py-1.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
              tab === t.key
                ? "bg-blue-600 text-white shadow"
                : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {successMsg && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-400 rounded-xl p-3 flex items-start gap-2 text-sm font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Staff List View */}
      {tab === "list" && (
        <div className="space-y-4">
          {/* Employee ID Search & Filter Controls */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-blue-600 dark:text-blue-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Employee ID (EMP101), Name, Mobile, User ID..."
                  className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 pl-9 pr-8 py-2 rounded-xl text-xs font-semibold outline-none focus:border-blue-500 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-xs text-gray-400 hover:text-gray-700 font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto text-xs text-gray-500 font-semibold">
                <span>Total Staff: <strong>{scopedEmployees.length}</strong></span>
                {searchQuery && (
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold text-[11px]">
                    Found: {filteredEmployees.length}
                  </span>
                )}
              </div>
            </div>

            {/* Quick Employee ID Select Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-gray-100 dark:border-gray-800">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mr-1">Quick Staff IDs:</span>
              {scopedEmployees.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setSearchQuery(e.id)}
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-lg border font-bold transition cursor-pointer ${
                    searchQuery.toLowerCase() === e.id.toLowerCase()
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-gray-50 dark:bg-gray-800/80 text-blue-600 dark:text-blue-400 border-gray-200 dark:border-gray-700 hover:border-blue-400"
                  }`}
                >
                  {e.id} ({e.name.split(" ")[0]})
                </button>
              ))}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-[10px] font-bold text-rose-500 hover:underline ml-2"
                >
                  Clear Filter
                </button>
              )}
            </div>
          </div>

          {/* Employees List Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEmployees.map((e) => (
              <div key={e.id} className="glass-card p-5 space-y-4 hover:border-blue-300 transition relative">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedEmpModalId(e.id)}
                        className="font-display font-bold text-lg text-blue-600 dark:text-blue-400 hover:underline text-left cursor-pointer"
                      >
                        {e.name}
                      </button>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/50 uppercase tracking-wider">
                        {e.role}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-semibold">
                      Dept: {e.department} | Employee ID:{" "}
                      <button
                        onClick={() => setSelectedEmpModalId(e.id)}
                        className="font-mono text-blue-600 dark:text-blue-400 underline font-extrabold cursor-pointer bg-blue-50 dark:bg-blue-950/50 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800"
                      >
                        {e.id}
                      </button>
                    </p>
                    <p className="text-xs text-gray-500">Contact: {e.mobile} | Base Payout: ₹{parseFloat(e.salary).toLocaleString("en-IN")}/Mo</p>
                    <p className="text-xs text-gray-400">Created User ID: <code className="bg-gray-100 dark:bg-gray-800 font-mono px-1 py-0.5 rounded font-bold text-gray-700 dark:text-gray-300">{e.userId}</code></p>
                  </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedEmpModalId(e.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition cursor-pointer"
                    title="View Staff Profile Details & Loans"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEmployee(e.id)}
                    className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                    title="Terminate Staff Member"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* View Full Profile Bar */}
              <button
                onClick={() => setSelectedEmpModalId(e.id)}
                className="w-full py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/30 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-blue-200/50 dark:border-blue-900/50"
              >
                <Eye className="w-4 h-4" /> View Full Staff Profile, KYC & Loans (सभी विवरण)
              </button>

              {/* Password update & Block/Unblock actions */}
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Reset Password"
                    id={`pass-${e.id}`}
                    onKeyDown={(evt) => {
                      if (evt.key === "Enter") {
                        handleUpdatePassword(e.id, (evt.target as HTMLInputElement).value);
                        (evt.target as HTMLInputElement).value = "";
                      }
                    }}
                    className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 w-32 bg-transparent"
                  />
                  <button
                    onClick={() => {
                      const inp = document.getElementById(`pass-${e.id}`) as HTMLInputElement;
                      if (inp) {
                        handleUpdatePassword(e.id, inp.value);
                        inp.value = "";
                      }
                    }}
                    className="px-2.5 py-1.5 bg-gray-100 dark:bg-gray-800 text-[10px] font-bold text-gray-700 dark:text-gray-300 rounded-lg cursor-pointer"
                  >
                    Set
                  </button>
                </div>

                <button
                  onClick={() => handleBlockToggle(e.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase cursor-pointer ${
                    e.blocked
                      ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                      : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  }`}
                >
                  {e.blocked ? "Blocked / Unblock" : "Active / Block"}
                </button>
              </div>
            </div>
          ))}

          {filteredEmployees.length === 0 && (
            <div className="col-span-full glass-card p-10 text-center space-y-3 text-gray-500">
              <Search className="w-10 h-10 mx-auto text-gray-300" />
              <p className="font-bold text-sm text-gray-800 dark:text-white">
                No Employee found matching "{searchQuery}"
              </p>
              <p className="text-xs text-gray-400">
                Please check the Employee ID (e.g., EMP101, EMP102) or Name and try again.
              </p>
              <button
                onClick={() => setSearchQuery("")}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
              >
                Show All Staff Members
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* User Details Inspection Modal */}
      {selectedEmpModalId && (
        <UserDetailsModal
          userType="staff"
          userId={selectedEmpModalId}
          dbState={dbState}
          onClose={() => setSelectedEmpModalId(null)}
          onUpdateDb={onUpdateDb}
          currentRole="admin"
        />
      )}

      {/* Live Hours Log View */}
      {tab === "attendance" && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-850">
                <tr>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Date</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff Name</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Check-In</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Check-Out</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Total Working Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {dbState.attendance.map((a, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                    <td className="p-3 font-semibold text-gray-700 dark:text-gray-300">{a.date}</td>
                    <td className="p-3 font-mono text-xs text-gray-500">{a.empId}</td>
                    <td className="p-3 font-semibold text-gray-800 dark:text-white">{a.name}</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-400 font-semibold">{a.inTime}</td>
                    <td className="p-3 text-gray-500">{a.outTime}</td>
                    <td className="p-3 font-mono font-bold text-gray-800 dark:text-gray-100">{a.hours}</td>
                  </tr>
                ))}
                {dbState.attendance.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-gray-400">No attendance logins verified today.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Salary Payroll View */}
      {tab === "salary" && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-850">
                <tr>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Base Salary</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Hours Worked / Payout</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Ledger Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {dbState.employees.map((e) => {
                  const { prorated, totalHours } = calculateProratedSalary(e.salary, e.id);
                  const isPaid = paidLedger.includes(e.id);

                  return (
                    <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      <td className="p-3 font-mono font-bold text-gray-500">{e.id}</td>
                      <td className="p-3 font-semibold text-gray-800 dark:text-white">{e.name}</td>
                      <td className="p-3 font-semibold text-gray-500">₹{parseFloat(e.salary).toLocaleString("en-IN")}</td>
                      <td className="p-3 font-semibold">
                        <span className="font-mono text-gray-800 dark:text-white block">₹{prorated.toLocaleString("en-IN")}</span>
                        <span className="text-[10px] text-gray-400 block font-normal">Calculated on {totalHours} Hours</span>
                      </td>
                      <td className="p-3">
                        {isPaid ? (
                           <span className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase">
                            Disbursed
                          </span>
                        ) : (
                          <button
                            onClick={() => handlePaySalary(e.id)}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            Disburse Funds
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
      )}

      {/* Target Settings view */}
      {tab === "target" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card p-6">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">Set Custom Operational Target</h3>
            <form onSubmit={handleSetTarget} className="space-y-4">
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Select Employee</label>
                <select
                  value={targetEmpId}
                  onChange={(e) => setTargetEmpId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none"
                  required
                >
                  <option value="">-- Choose Staff --</option>
                  {dbState.employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Target Volume (₹ INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 1000000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 bg-transparent rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition text-sm cursor-pointer"
              >
                Apply Target Threshold
              </button>
            </form>
          </div>

          <div className="glass-card p-6 lg:col-span-2">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white mb-4">Threshold Portfolio</h3>
            <div className="space-y-3">
              {dbState.employees.map(e => (
                <div key={e.id} className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                  <div>
                    <span className="font-semibold text-gray-800 dark:text-white block">{e.name}</span>
                    <span className="text-[11px] text-gray-400 block uppercase font-bold">{e.role}</span>
                  </div>
                  <strong className="text-sm text-gray-800 dark:text-white">₹{parseFloat(e.target || "0").toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Performance view */}
      {tab === "performance" && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-850">
                <tr>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Target</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Sales Achieved</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Percentage Met</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {dbState.employees.map((e) => {
                  const target = parseFloat(e.target || "0");
                  const achieved = parseFloat(e.salesAchieved || "0");
                  const met = target > 0 ? Math.round((achieved / target) * 100) : 0;

                  return (
                    <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      <td className="p-3 font-mono font-bold text-gray-500">{e.id}</td>
                      <td className="p-3 font-semibold text-gray-800 dark:text-white">{e.name}</td>
                      <td className="p-3 font-mono font-semibold">₹{target.toLocaleString("en-IN")}</td>
                      <td className="p-3 font-mono text-emerald-600 font-semibold">₹{achieved.toLocaleString("en-IN")}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2 min-w-[80px]">
                            <div
                              className={`h-full rounded-full ${met >= 80 ? "bg-emerald-500" : met >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                              style={{ width: `${Math.min(met, 100)}%` }}
                            ></div>
                          </div>
                          <span className={`text-xs font-bold ${met >= 80 ? "text-emerald-600" : met >= 50 ? "text-amber-600" : "text-rose-600"}`}>
                            {met}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Leave Approval view */}
      {tab === "leave" && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-850">
                <tr>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Request ID</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff Details</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Duration</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Reason for absence</th>
                  <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Authorization Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {dbState.leaves.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                    <td className="p-3 font-mono font-bold text-gray-500">{l.id}</td>
                    <td className="p-3">
                      <span className="font-semibold text-gray-800 dark:text-white block">{l.name}</span>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase">{l.role}</span>
                    </td>
                    <td className="p-3 text-gray-600 font-semibold">{l.days}</td>
                    <td className="p-3 text-gray-500 max-w-xs truncate" title={l.reason}>"{l.reason}"</td>
                    <td className="p-3">
                      {l.status === "Pending" ? (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleLeaveAction(l.id, "Approved")}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold uppercase transition cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleLeaveAction(l.id, "Rejected")}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold uppercase transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                          l.status === "Approved" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                        }`}>
                          {l.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {dbState.leaves.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-gray-400">No leave requests logged.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff Referral Link & Leads Console */}
      {tab === "referral" && (() => {
        const activeStaffId = isStaff && currentUser?.id ? currentUser.id : selectedStaffForRefLink;
        const activeStaffObj = dbState.employees.find(e => e.id === activeStaffId) || currentUser || dbState.employees[0];
        const generatedRefUrl = `${window.location.origin}/?ref_type=staff&ref_id=${activeStaffId}`;

        // Referred leads for this staff
        const staffReferredClients = dbState.clients?.filter(
          c => c.referredByType === "staff" && (c.referredById === activeStaffId || !isStaff)
        ) || [];

        return (
          <div className="space-y-6">
            {/* Referral Generator Card */}
            <div className="glass-card p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl shadow-2xl border border-indigo-900/50 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
                      <Link2 className="w-5 h-5" />
                    </span>
                    <h3 className="font-display font-extrabold text-xl text-white">
                      Staff ID Referral Link Console
                    </h3>
                  </div>
                  <p className="text-xs text-indigo-200">
                    Share your unique Employee Referral Link with customers or leads. Anyone opening this link can fill out a loan application form that directly maps to your Employee ID!
                  </p>
                </div>

                {/* Admin Select Staff dropdown */}
                {isAdmin && (
                  <div className="bg-slate-800/80 p-2 rounded-2xl border border-slate-700 flex items-center gap-2">
                    <span className="text-xs text-gray-300 font-bold whitespace-nowrap pl-2">Select Staff:</span>
                    <select
                      value={selectedStaffForRefLink}
                      onChange={(e) => setSelectedStaffForRefLink(e.target.value)}
                      className="bg-slate-900 text-white text-xs font-bold p-2 rounded-xl border border-slate-700 outline-none"
                    >
                      {dbState.employees.map(e => (
                        <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Referral Link Copy Bar */}
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                    Official Referral URL for {activeStaffObj?.name || "Staff"} (ID: {activeStaffId})
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Live Active
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedRefUrl}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-mono outline-none"
                  />
                  
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generatedRefUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 3000);
                    }}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-lg shadow-blue-600/20"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    {copiedLink ? "Link Copied!" : "Copy Referral Link"}
                  </button>

                  <button
                    onClick={() => setShowReferralModal(true)}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-lg shadow-emerald-600/20"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Submit Lead Directly
                  </button>
                </div>
              </div>
            </div>

            {/* Referred Leads Table */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-blue-600" />
                    Referred Customer Leads ({staffReferredClients.length})
                  </h3>
                  <p className="text-xs text-gray-500">
                    Customers who applied via {isStaff ? "your" : `${activeStaffObj?.name}'s`} referral link. Automatically tracked in Admin & Branch panels.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">Customer Name</th>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">Mobile</th>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">City / Location</th>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">Loan Category</th>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">Referred By</th>
                      <th className="p-3 text-left font-bold text-gray-500 uppercase">Referral Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {staffReferredClients.map((c) => (
                      <tr key={c.id} className="hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition">
                        <td className="p-3 font-bold text-gray-900 dark:text-white">{c.name}</td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 font-semibold">{c.mobile}</td>
                        <td className="p-3 text-gray-500">{c.city || "N/A"}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border border-blue-200/50">
                            {c.loanType}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border border-indigo-200">
                            {c.referredByName || c.referredById} ({c.referredById})
                          </span>
                        </td>
                        <td className="p-3 text-gray-400">{c.referralDate || "Recently"}</td>
                      </tr>
                    ))}

                    {staffReferredClients.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-400 font-medium">
                          No referred customer leads logged yet for Staff ID {activeStaffId}. Share your Referral Link to generate leads!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Referral Lead Modal Overlay */}
            {showReferralModal && (
              <ReferralLeadModal
                refType="staff"
                refId={activeStaffId}
                refName={activeStaffObj?.name}
                dbState={dbState}
                onUpdateDb={onUpdateDb}
                onClose={() => setShowReferralModal(false)}
              />
            )}
          </div>
        );
      })()}
    </div>
  );
}
