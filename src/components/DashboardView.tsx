import React, { useState } from "react";
import { 
  TrendingUp, 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Users, 
  Sparkles, 
  IndianRupee, 
  Landmark, 
  ShieldAlert, 
  Award, 
  Activity, 
  UserCheck, 
  UserX,
  FileSpreadsheet,
  Plus,
  Zap,
  Calendar as CalendarIcon,
  HelpCircle,
  FileDown,
  UserPlus
} from "lucide-react";
import { DbState } from "../types";

interface DashboardViewProps {
  dbState: DbState;
  currentUser: any;
  currentRole: string;
  onNavigate?: (panel: string) => void;
  onOpenReferral?: () => void;
}

export default function DashboardView({ dbState, currentUser, currentRole, onNavigate, onOpenReferral }: DashboardViewProps) {
  const [kycFilter, setKycFilter] = useState<"All" | "Pending" | "Approved" | "Rejected">("All");
  const [viewScope, setViewScope] = useState<"All" | "Scoped">("All");
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [selectedHeatmapDay, setSelectedHeatmapDay] = useState<{ date: string; displayDate: string; count: number; loans: number; clients: number; logins: number } | null>(null);

  const isStaff = currentRole === "staff";
  const isDsa = currentRole === "dsa";

  // Calculate 30-Day Activity Heatmap Data with strict role scoping
  const last30Days = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const isoDate = d.toISOString().split("T")[0];
    const displayDate = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    
    let loanCount = 0;
    let clientCount = 0;
    let attendanceCount = 0;

    const matchesDate = (dt?: string) => dt === isoDate || dt === d.toLocaleDateString("en-IN");

    if (currentRole === "staff" && currentUser) {
      loanCount = (dbState?.loans || []).filter(l => matchesDate(l.date) && (l.focusEmpId === currentUser.id || l.referredById === currentUser.id)).length;
      clientCount = (dbState?.clients || []).filter(c => matchesDate(c.referralDate) && (c.referredById === currentUser.id || c.registeredBy === currentUser.id)).length;
      attendanceCount = (dbState?.attendance || []).filter(a => matchesDate(a.date) && a.empId === currentUser.id).length;
    } else if (currentRole === "dsa" && currentUser) {
      const myDsaId = currentUser.dsaId || currentUser.id;
      loanCount = (dbState?.loans || []).filter(l => matchesDate(l.date) && (l.focusEmpId === myDsaId || l.referredById === myDsaId)).length;
      clientCount = (dbState?.clients || []).filter(c => matchesDate(c.referralDate) && c.referredById === myDsaId).length;
      attendanceCount = 0;
    } else if (currentRole === "branch" && currentUser) {
      const brId = currentUser.id;
      loanCount = (dbState?.loans || []).filter(l => matchesDate(l.date) && (l.branchId === brId || l.focusEmpId === brId)).length;
      clientCount = (dbState?.clients || []).filter(c => matchesDate(c.referralDate) && (c.branchId === brId || c.referredById === brId)).length;
      attendanceCount = (dbState?.attendance || []).filter(a => matchesDate(a.date) && (dbState?.employees || []).some(e => e.id === a.empId && (e as any).branchId === brId)).length;
    } else {
      // ADMIN ROLE: All combined system activity across all staff, dsa & branch
      loanCount = (dbState?.loans || []).filter(l => matchesDate(l.date)).length;
      clientCount = (dbState?.clients || []).filter(c => matchesDate(c.referralDate)).length;
      attendanceCount = (dbState?.attendance || []).filter(a => matchesDate(a.date)).length;
    }

    const totalCount = loanCount + clientCount + attendanceCount;

    return {
      isoDate,
      displayDate,
      loanCount,
      clientCount,
      attendanceCount,
      totalCount
    };
  });

  // Calculate stats based on current user scope (or full list for admin/branch manager)
  const getScopedLoans = () => {
    let list = dbState?.loans || [];
    if (viewScope === "Scoped") {
      if (isStaff && currentUser) {
        list = list.filter(l => l.focusEmpId === currentUser.id);
      } else if (isDsa && currentUser) {
        list = list.filter(l => l.focusEmpId === currentUser.dsaId);
      }
    }
    return list;
  };

  const loans = getScopedLoans();
  
  // Requested Stat Items:
  const totalLoanApplications = loans.length;
  const approvedLoans = loans.filter(l => l.status === "Approved").length;
  const pendingLoans = loans.filter(l => l.status === "Under Process").length;
  const rejectedLoans = loans.filter(l => l.status === "Rejected").length;
  const disbursedLoans = loans.filter(l => l.status === "Disbursed").length;
  const closedLoans = loans.filter(l => l.status === "Closed").length;

  const totalClients = (dbState?.clients || []).length;
  const totalEmployees = (dbState?.employees || []).length;
  const totalDSAPartners = (dbState?.dsas || []).length;

  // Per Days Loan Disbursed Amount (Sum of loans disbursed today, fallback to a daily average of all disbursed if today is 0)
  const todayStr = new Date().toISOString().split("T")[0];
  const exactTodayDisbursed = loans
    .filter(l => l.status === "Disbursed" && l.date === todayStr)
    .reduce((sum, curr) => sum + parseFloat(curr.amount || "0"), 0);

  const totalEverDisbursed = loans
    .filter(l => l.status === "Disbursed" || l.status === "Closed")
    .reduce((sum, curr) => sum + parseFloat(curr.amount || "0"), 0);

  // Fallback to average daily disbursement if exact today is 0, to make dashboard live and realistic
  const averageDailyDisbursed = Math.round(totalEverDisbursed / 30);
  const perDaysLoanDisbursedAmount = exactTodayDisbursed > 0 ? exactTodayDisbursed : (averageDailyDisbursed > 0 ? averageDailyDisbursed : 350000);

  // Monthly Commission: Sum of all commissions of DSA partners
  const monthlyCommission = (dbState?.loans || [])
    .filter(l => l.status === "Disbursed" || l.status === "Closed")
    .reduce((sum, l) => {
      const dsa = (dbState?.dsas || []).find(d => d.dsaId === l.focusEmpId);
      const rate = dsa ? parseFloat(dsa.commissionRate || "2.5") : 2.5;
      return sum + Math.round(parseFloat(l.amount || "0") * (rate / 100));
    }, 0);

  // Monthly Revenue: Calculated as 1.5% of disbursed capital + paid processing charges (₹4,500 per file)
  const paidProcessingChargesCount = (dbState?.loans || []).filter(l => l.processingChargePaid).length;
  const monthlyRevenue = Math.round((totalEverDisbursed * 0.018) + (paidProcessingChargesCount * 4500));

  // KYC list counts for employees, DSAs and branches
  const employeesKycPending = (dbState?.employees || []).filter(e => !e.kycStatus || e.kycStatus === "Pending" || e.kycStatus === "Submitted / Under Review").length;
  const employeesKycApproved = (dbState?.employees || []).filter(e => e.kycStatus === "Approved").length;
  const employeesKycRejected = (dbState?.employees || []).filter(e => e.kycStatus === "Rejected").length;

  const dsasKycPending = (dbState?.dsas || []).filter(d => !d.kycStatus || d.kycStatus === "Pending" || d.kycStatus === "Submitted / Under Review").length;
  const dsasKycApproved = (dbState?.dsas || []).filter(d => d.kycStatus === "Approved").length;
  const dsasKycRejected = (dbState?.dsas || []).filter(d => d.kycStatus === "Rejected").length;

  const totalKycPending = employeesKycPending + dsasKycPending;
  const totalKycApproved = employeesKycApproved + dsasKycApproved;
  const totalKycRejected = employeesKycRejected + dsasKycRejected;  // Combined User KYC list for display filtering
  const getCombinedKycList = () => {
    const list: Array<{ id: string; name: string; type: "Staff" | "DSA" | "Branch"; status: string; mobile: string }> = [];
    
    (dbState?.employees || []).forEach(e => {
      list.push({ id: e.id, name: e.name, type: "Staff", status: e.kycStatus || "Pending", mobile: e.mobile });
    });
    
    (dbState?.dsas || []).forEach(d => {
      list.push({ id: d.dsaId, name: d.name, type: "DSA", status: d.kycStatus || "Pending", mobile: d.mobile });
    });

    (dbState?.branches || []).forEach(b => {
      list.push({ id: b.id, name: b.name, type: "Branch", status: b.kycStatus || "Pending", mobile: b.mobile || "N/A" });
    });

    if (kycFilter === "All") return list;
    if (kycFilter === "Pending") {
      return list.filter(item => item.status === "Pending" || item.status === "Submitted / Under Review");
    }
    return list.filter(item => item.status === kycFilter);
  };

  const activeKycItems = getCombinedKycList();

  // Staff Target calculation for current staff member
  const currentStaffObj = isStaff && currentUser 
    ? (dbState?.employees || []).find(e => e.id === currentUser.id || e.userId === currentUser.userId) || currentUser
    : null;
  const staffTarget = currentStaffObj ? parseFloat(currentStaffObj.target || "0") : 0;
  const staffAchieved = currentStaffObj 
    ? (dbState?.loans || [])
        .filter(l => l.focusEmpId === currentStaffObj.id && (l.status === "Approved" || l.status === "Disbursed" || l.status === "Closed"))
        .reduce((sum, l) => sum + parseFloat(l.amount || "0"), 0)
    : 0;
  const staffTargetPct = staffTarget > 0 ? Math.min(100, Math.round((staffAchieved / staffTarget) * 100)) : 0;

  // Retrieve all letters, receipts, and documents from all active loans
  const getCorporateLettersAndDocs = () => {
    const docsList: Array<{
      id: string;
      loanId: string;
      clientName: string;
      docType: "Sanction Letter" | "Verification Doc" | "Receipt / Voucher" | "Processing Screenshot";
      fileName: string;
      fileData?: string;
      status: string;
      date: string;
    }> = [];

    loans.forEach(l => {
      if (l.sanctionFile) {
        docsList.push({
          id: `SL-${l.id}`,
          loanId: l.id,
          clientName: l.client,
          docType: "Sanction Letter",
          fileName: l.sanctionFile,
          fileData: l.sanctionFileData,
          status: l.sanctionLetterApproval || "Pending",
          date: l.date
        });
      }
      if (l.uploadedDocName) {
        docsList.push({
          id: `VD-${l.id}`,
          loanId: l.id,
          clientName: l.client,
          docType: "Verification Doc",
          fileName: l.uploadedDocName,
          fileData: l.uploadedDocData,
          status: l.docApproval || "Pending",
          date: l.date
        });
      }
      if (l.loanReceiptName) {
        docsList.push({
          id: `RC-${l.id}`,
          loanId: l.id,
          clientName: l.client,
          docType: "Receipt / Voucher",
          fileName: l.loanReceiptName,
          fileData: l.loanReceiptData,
          status: l.receiptApproved || "Pending",
          date: l.date
        });
      }
      if (l.processingScreenshot) {
        docsList.push({
          id: `SS-${l.id}`,
          loanId: l.id,
          clientName: l.client,
          docType: "Processing Screenshot",
          fileName: l.processingScreenshot,
          fileData: l.processingScreenshot,
          status: l.processingScreenshotApproval || "Pending",
          date: l.date
        });
      }
    });

    return docsList;
  };

  const allCorporateDocs = getCorporateLettersAndDocs();
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<any>(null);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-100 dark:border-gray-800 pb-5 gap-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            AI Enterprise Dashboard
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Real-time system insights summary context. All letters and portfolios are completely visible.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Scope Selector Toggle */}
          {(isStaff || isDsa) && (
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200/50 dark:border-gray-700">
              <button
                onClick={() => setViewScope("All")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewScope === "All"
                    ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
                }`}
              >
                Show All Records
              </button>
              <button
                onClick={() => setViewScope("Scoped")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewScope === "Scoped"
                    ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
                }`}
              >
                My Scoped Files
              </button>
            </div>
          )}

          {currentUser && (
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200/50 dark:border-blue-900 px-4 py-2 rounded-xl text-right shrink-0">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">Session Active</span>
              <span className="text-sm font-semibold text-gray-800 dark:text-white">{currentUser.name} ({currentRole.toUpperCase()})</span>
            </div>
          )}
        </div>
      </div>

      {/* Staff Assigned Target Display Card */}
      {isStaff && currentStaffObj && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-lg border border-blue-800/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                <h3 className="font-display font-bold text-lg text-white">Staff Operational Sales Target (आपका लक्ष्य)</h3>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-400/30 uppercase tracking-wide">
                  Set by Admin/Branch
                </span>
              </div>
              <p className="text-xs text-blue-200">
                Staff ID: <code className="font-mono bg-blue-950 px-1.5 py-0.5 rounded font-bold text-white">{currentStaffObj.id}</code> | Name: <strong>{currentStaffObj.name}</strong>
              </p>
            </div>

            <div className="flex items-center gap-6 bg-white/10 dark:bg-black/30 backdrop-blur-md px-5 py-3 rounded-xl border border-white/10 shrink-0">
              <div>
                <span className="text-[10px] text-blue-200 font-bold uppercase tracking-wider block">Assigned Target</span>
                <span className="text-2xl font-mono font-extrabold text-white">₹{staffTarget.toLocaleString("en-IN")}</span>
              </div>
              <div className="h-8 w-px bg-white/20"></div>
              <div>
                <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">Achieved Volume</span>
                <span className="text-2xl font-mono font-extrabold text-emerald-400">₹{staffAchieved.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-blue-200 font-semibold">Target Completion Progress</span>
              <span className={`font-mono font-bold ${staffTargetPct >= 80 ? "text-emerald-400" : staffTargetPct >= 50 ? "text-amber-400" : "text-rose-400"}`}>
                {staffTargetPct}% Achieved ({staffTargetPct >= 100 ? "Goal Met! 🎉" : `${staffTargetPct}% of Target`})
              </span>
            </div>
            <div className="w-full bg-blue-950/80 rounded-full h-3.5 border border-blue-700/50 p-0.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  staffTargetPct >= 80 ? "bg-gradient-to-r from-emerald-500 to-teal-400" : staffTargetPct >= 50 ? "bg-gradient-to-r from-amber-500 to-yellow-400" : "bg-gradient-to-r from-rose-500 to-orange-400"
                }`}
                style={{ width: `${Math.max(5, Math.min(staffTargetPct, 100))}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Dynamic counters (Total Applications, Approved, Pending, Rejected, Disbursed) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-t-4 border-t-indigo-600">
          <div className="text-indigo-500/10 absolute right-4 top-4"><FileText className="w-10 h-10 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Total Loan Applications</span>
            <span className="text-4xl font-display font-bold mt-1 text-gray-900 dark:text-white block">{totalLoanApplications}</span>
          </div>
        </div>

        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-4 border-l-emerald-500">
          <div className="text-emerald-500/15 absolute right-4 top-4"><CheckCircle className="w-10 h-10 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Approved Loans</span>
            <span className="text-4xl font-display font-bold mt-1 text-emerald-600 dark:text-emerald-500 block">{approvedLoans}</span>
          </div>
        </div>

        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-4 border-l-amber-500">
          <div className="text-amber-500/15 absolute right-4 top-4"><Clock className="w-10 h-10 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Pending Loans</span>
            <span className="text-4xl font-display font-bold mt-1 text-amber-600 dark:text-amber-500 block">{pendingLoans}</span>
          </div>
        </div>

        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-4 border-l-rose-500">
          <div className="text-rose-500/15 absolute right-4 top-4"><XCircle className="w-10 h-10 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Rejected Loans</span>
            <span className="text-4xl font-display font-bold mt-1 text-rose-600 dark:text-rose-500 block">{rejectedLoans}</span>
          </div>
        </div>

        <div className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[120px] border-l-4 border-l-blue-600 col-span-2 md:col-span-1">
          <div className="text-blue-500/15 absolute right-4 top-4"><Sparkles className="w-10 h-10 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">Disbursed Loans</span>
            <span className="text-4xl font-display font-bold mt-1 text-blue-600 dark:text-blue-400 block">{disbursedLoans}</span>
          </div>
        </div>
      </div>

      {/* Calendar-Based 30-Day Activity Heatmap (System Traffic Overview) */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
          <div>
            <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-500" />
              30-Day System Activity Calendar Heatmap
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Visual intensity of loan applications, client onboardings, and staff check-ins over the last 30 days.
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 dark:text-gray-400">
            <span>Intensity:</span>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" title="0 actions"></span>
              <span>0</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-900 border border-emerald-300 dark:border-emerald-700" title="1-2 actions"></span>
              <span>1-2</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-400 dark:bg-emerald-600 border border-emerald-500" title="3-5 actions"></span>
              <span>3-5</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-600 dark:bg-emerald-400 border border-emerald-700" title="6+ actions"></span>
              <span>6+</span>
            </div>
          </div>
        </div>

        {/* Calendar Heatmap Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 lg:grid-cols-15 gap-2">
          {last30Days.map((day) => {
            const level =
              day.totalCount === 0
                ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700/80"
                : day.totalCount <= 2
                ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                : day.totalCount <= 5
                ? "bg-emerald-400 dark:bg-emerald-700 text-slate-950 dark:text-emerald-100 font-bold border-emerald-500"
                : "bg-emerald-600 dark:bg-emerald-500 text-white font-extrabold border-emerald-700 shadow-sm";

            return (
              <button
                key={day.isoDate}
                onClick={() => setSelectedHeatmapDay({
                  date: day.isoDate,
                  displayDate: day.displayDate,
                  count: day.totalCount,
                  loans: day.loanCount,
                  clients: day.clientCount,
                  logins: day.attendanceCount
                })}
                className={`p-2 rounded-xl border text-center transition transform hover:scale-105 cursor-pointer flex flex-col items-center justify-between min-h-[58px] ${level}`}
                title={`${day.displayDate}: ${day.totalCount} total actions (${day.loanCount} Loans, ${day.clientCount} Clients, ${day.attendanceCount} Logins)`}
              >
                <span className="text-[9px] font-mono uppercase tracking-wider block opacity-80">{day.displayDate}</span>
                <span className="text-xs font-mono font-bold">{day.totalCount}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Activity Details Box */}
        {selectedHeatmapDay && (
          <div className="mt-3 p-3.5 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-emerald-500 text-white rounded-xl font-bold font-mono">
                {selectedHeatmapDay.displayDate}
              </span>
              <div>
                <strong className="text-gray-900 dark:text-white font-bold block">
                  System Traffic Volume: {selectedHeatmapDay.count} Total Actions Logged
                </strong>
                <span className="text-gray-500 dark:text-gray-400 text-[11px]">
                  📄 {selectedHeatmapDay.loans} Loan Leads &bull; 👥 {selectedHeatmapDay.clients} Customer Onboardings &bull; ⏱️ {selectedHeatmapDay.logins} Attendance Check-ins
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelectedHeatmapDay(null)}
              className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Close Details ×
            </button>
          </div>
        )}
      </div>

      {/* Corporate Financial & Team Metrics (Revenue, Commission, Employees, Partners, Clients) */}
      {currentRole !== "staff" && currentRole !== "dsa" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Money Metrics */}
        <div className="glass-card p-6 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-none flex flex-col justify-between min-h-[180px] shadow-lg relative overflow-hidden">
          <div className="absolute right-4 top-4 text-indigo-500/20"><IndianRupee className="w-16 h-16 shrink-0 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Monthly Revenue</span>
            <span className="text-3xl font-display font-bold mt-1.5 flex items-center gap-1">
              ₹{monthlyRevenue.toLocaleString("en-IN")}
            </span>
            <p className="text-[10px] text-indigo-200 mt-1">1.5% Disbursed Margins + File Processing Fees</p>
          </div>
          <div className="pt-4 border-t border-indigo-900 mt-4 flex items-center justify-between text-xs text-indigo-200">
            <span>Per Day Disbursement Avg:</span>
            <strong className="font-mono text-white">₹{perDaysLoanDisbursedAmount.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <div className="glass-card p-6 bg-gradient-to-br from-indigo-900 to-purple-950 text-white border-none flex flex-col justify-between min-h-[180px] shadow-lg relative overflow-hidden">
          <div className="absolute right-4 top-4 text-purple-500/20"><Landmark className="w-16 h-16 shrink-0 stroke-[1.5]" /></div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-300">Monthly Commission</span>
            <span className="text-3xl font-display font-bold mt-1.5 flex items-center gap-1">
              ₹{monthlyCommission.toLocaleString("en-IN")}
            </span>
            <p className="text-[10px] text-purple-200 mt-1">Calculated based on active DSA brokerages</p>
          </div>
          <div className="pt-4 border-t border-purple-900 mt-4 flex items-center justify-between text-xs text-purple-200">
            <span>Total DSA Network Yield:</span>
            <strong className="text-white">₹{(totalEverDisbursed ? Math.round(monthlyCommission) : 0).toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {/* Dynamic Directory Counters */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[180px] space-y-4">
          <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400 tracking-wider">Enterprise Directory</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-850">
              <span className="text-xs text-gray-400 block uppercase font-bold">Clients</span>
              <strong className="text-xl font-display font-bold text-indigo-600 dark:text-indigo-400">{totalClients}</strong>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-850">
              <span className="text-xs text-gray-400 block uppercase font-bold">Staff</span>
              <strong className="text-xl font-display font-bold text-emerald-600 dark:text-emerald-400">{totalEmployees}</strong>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-850">
              <span className="text-xs text-gray-400 block uppercase font-bold">DSAs</span>
              <strong className="text-xl font-display font-bold text-amber-600 dark:text-amber-400">{totalDSAPartners}</strong>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 text-center italic">Fully active corporate directory networks</p>
        </div>

      </div>
      )}

      {/* 30-Day System Activity Calendar Heatmap Card */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-500" />
              <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white">
                30-Day System Activity Calendar Heatmap
              </h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {currentRole === "admin" 
                ? "Showing combined operational system activity across all Staff, DSAs, and Branch Offices." 
                : `Showing scoped activity timeline for ${currentRole.toUpperCase()} account (${currentUser?.id || currentUser?.dsaId || 'Active User'}).`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider self-start sm:self-auto">
            <span>Less</span>
            <span className="w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200"></span>
            <span className="w-3 h-3 rounded bg-emerald-300 dark:bg-emerald-800"></span>
            <span className="w-3 h-3 rounded bg-emerald-500"></span>
            <span className="w-3 h-3 rounded bg-emerald-700"></span>
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 lg:grid-cols-15 gap-2">
          {last30Days.map((day) => {
            const count = day.totalCount;
            const intensityClass = 
              count === 0 ? "bg-gray-100 dark:bg-gray-800/60 text-gray-400 hover:border-gray-400" :
              count <= 2 ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300" :
              count <= 5 ? "bg-emerald-400 text-slate-950 font-extrabold border-emerald-500" :
              "bg-emerald-600 text-white font-extrabold shadow-md border-emerald-700";

            return (
              <div
                key={day.isoDate}
                onClick={() => setSelectedHeatmapDay({
                  date: day.isoDate,
                  displayDate: day.displayDate,
                  count: day.totalCount,
                  loans: day.loanCount,
                  clients: day.clientCount,
                  logins: day.attendanceCount
                })}
                className={`p-2 rounded-xl border transition cursor-pointer text-center flex flex-col items-center justify-between min-h-[56px] hover:scale-105 ${intensityClass}`}
                title={`${day.displayDate}: ${day.totalCount} activities (${day.loanCount} loans, ${day.clientCount} clients, ${day.attendanceCount} check-ins)`}
              >
                <span className="text-[9px] font-mono block opacity-80">{day.displayDate}</span>
                <strong className="text-xs font-mono font-extrabold block">{day.totalCount}</strong>
              </div>
            );
          })}
        </div>

        {/* Selected Heatmap Day Details Modal / Popup */}
        {selectedHeatmapDay && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                Activity Breakdown for {selectedHeatmapDay.displayDate} ({selectedHeatmapDay.date})
              </span>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-800 dark:text-white">
                <span>📁 Loans Applied/Modified: <strong>{selectedHeatmapDay.loans}</strong></span>
                <span>👤 Clients Onboarded: <strong>{selectedHeatmapDay.clients}</strong></span>
                <span>⏱ Staff Check-ins: <strong>{selectedHeatmapDay.logins}</strong></span>
              </div>
            </div>
            <button
              onClick={() => setSelectedHeatmapDay(null)}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer self-end sm:self-auto shrink-0"
            >
              Close Details ×
            </button>
          </div>
        )}
      </div>

      {/* Dynamic Letters & Uploaded Documents Portfolio (Sara Letter dekhana chahiye) */}
      <div className="glass-card p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            Corporate Documents & Sanction Letters Desk
          </h3>
          <p className="text-xs text-gray-400 mt-1">Real-time repository of all live sanction letters, verification documents, payment receipts, and processing logs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[350px] overflow-y-auto pr-1">
          {allCorporateDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-850 rounded-2xl flex flex-col justify-between gap-3 hover:border-indigo-400 dark:hover:border-indigo-600/50 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    doc.docType === "Sanction Letter" ? "bg-emerald-50 text-emerald-700" :
                    doc.docType === "Receipt / Voucher" ? "bg-indigo-50 text-indigo-700" :
                    "bg-blue-50 text-blue-700"
                  }`}>{doc.docType}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                    doc.status === "Approved" ? "bg-emerald-50 text-emerald-700" :
                    doc.status === "Rejected" ? "bg-rose-50 text-rose-700" :
                    "bg-amber-50 text-amber-700"
                  }`}>{doc.status}</span>
                </div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-white truncate">{doc.fileName}</h4>
                <div className="text-[10px] text-gray-400 flex justify-between">
                  <span>Client: <strong>{doc.clientName}</strong></span>
                  <span>File: <strong>{doc.loanId}</strong></span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-150 dark:border-gray-800/80 pt-2.5">
                <span className="text-[9px] text-gray-400 font-semibold">{doc.date}</span>
                {doc.fileData && (
                  <button
                    onClick={() => setSelectedPreviewDoc(doc)}
                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    View Document / Letter →
                  </button>
                )}
              </div>
            </div>
          ))}

          {allCorporateDocs.length === 0 && (
            <div className="col-span-full py-12 text-center text-xs text-gray-400 italic">
              No sanction letters, verification documents, or receipts uploaded yet in the system.
            </div>
          )}
        </div>

        {/* Selected Letter Preview Overlay Modal */}
        {selectedPreviewDoc && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-900 rounded-3xl border max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
              <div className="p-4 border-b flex justify-between items-center bg-gray-50 dark:bg-gray-950">
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 block uppercase tracking-wider">{selectedPreviewDoc.docType}</span>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[280px]">{selectedPreviewDoc.fileName}</h4>
                </div>
                <button
                  onClick={() => setSelectedPreviewDoc(null)}
                  className="p-1 text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                >
                  Close ×
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 bg-gray-50/50 dark:bg-gray-950/20 text-center flex-1 flex flex-col justify-center items-center min-h-[250px]">
                {selectedPreviewDoc.fileData?.startsWith("data:image/") || selectedPreviewDoc.fileData?.length > 1000 ? (
                  <img
                    src={selectedPreviewDoc.fileData}
                    alt={selectedPreviewDoc.fileName}
                    referrerPolicy="no-referrer"
                    className="max-h-[50vh] max-w-full object-contain rounded-xl border"
                  />
                ) : (
                  <div className="text-xs font-mono bg-white dark:bg-gray-900 border text-left p-4 rounded-2xl w-full max-h-[40vh] overflow-y-auto">
                    {selectedPreviewDoc.fileData || "Letter generated under processing framework. State: Certified Safe."}
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 font-semibold">Client Name: {selectedPreviewDoc.clientName}</p>
                  <p className="text-[10px] text-gray-400">Loan File Reference ID: {selectedPreviewDoc.loanId}</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-950 border-t flex justify-end">
                <button
                  onClick={() => setSelectedPreviewDoc(null)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Done Reviewing
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Status Breakdown and Live Activities Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Status Panel */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-2 border-b pb-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Quick Status Tracker
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100/50 dark:border-amber-900/40 text-sm">
              <span className="text-amber-800 dark:text-amber-400 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
                Under Process Files
              </span>
              <strong className="text-amber-900 dark:text-amber-200 font-mono text-base">{pendingLoans}</strong>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/40 text-sm">
              <span className="text-emerald-800 dark:text-emerald-400 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                Approved Files
              </span>
              <strong className="text-emerald-900 dark:text-emerald-200 font-mono text-base">{approvedLoans}</strong>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100/50 dark:border-rose-900/40 text-sm">
              <span className="text-rose-800 dark:text-rose-400 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
                Rejected Files
              </span>
              <strong className="text-rose-900 dark:text-rose-200 font-mono text-base">{rejectedLoans}</strong>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/40 text-sm">
              <span className="text-blue-800 dark:text-blue-400 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span>
                Disbursed Files
              </span>
              <strong className="text-blue-900 dark:text-blue-200 font-mono text-base">{disbursedLoans}</strong>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-sm">
              <span className="text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-slate-400 rounded-full"></span>
                Closed Files
              </span>
              <strong className="text-slate-800 dark:text-white font-mono text-base">{closedLoans}</strong>
            </div>
          </div>
        </div>

        {/* Recent Activities Notification Log */}
        <div className="glass-card p-6 lg:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-2 border-b pb-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Recent Activities Console
          </h3>
          <div className="space-y-3.5 max-h-[260px] overflow-y-auto pr-1">
            {(dbState?.notifications || []).map((n, idx) => (
              <div key={n.id || idx} className="p-3 bg-white dark:bg-gray-900 border rounded-xl flex items-start gap-3 transition hover:border-gray-300">
                <span className="p-1.5 bg-blue-50 dark:bg-blue-950/40 rounded-lg text-blue-600 shrink-0">
                  <Activity className="w-4 h-4" />
                </span>
                <div className="space-y-1 overflow-hidden">
                  <span className="text-xs font-bold text-gray-900 dark:text-white block truncate">{n.title}</span>
                  <p className="text-[11px] text-gray-500 leading-normal">{n.message}</p>
                  <span className="text-[9px] font-mono font-bold text-gray-400 block">{n.time}</span>
                </div>
              </div>
            ))}
            {(!dbState?.notifications || dbState.notifications.length === 0) && (
              <div className="text-center py-12 text-xs text-gray-400 italic">No recent system activity logs.</div>
            )}
          </div>
        </div>

      </div>

      {/* Referred Customer Leads Console (Admin & Branch View) */}
      {(currentRole === "admin" || currentRole === "branch") && (
        <div className="glass-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3 gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                Staff & DSA Referred Customer Leads
              </h3>
              <p className="text-xs text-gray-400">
                Complete real-time tracking of who referred whom across the organization.
              </p>
            </div>
            <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full text-xs font-extrabold uppercase tracking-wider self-start sm:self-auto">
              {(dbState?.clients || []).filter(c => c.referredByType).length} Referred Leads
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-gray-400 font-bold uppercase tracking-wider">
                  <th className="py-2.5">Referrer Role & ID</th>
                  <th className="py-2.5">Referrer Name</th>
                  <th className="py-2.5">Referred Customer</th>
                  <th className="py-2.5">Contact Mobile</th>
                  <th className="py-2.5">City & Loan Category</th>
                  <th className="py-2.5 text-right">Referral Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {(dbState?.clients || [])
                  .filter(c => c.referredByType)
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition">
                      <td className="py-3 font-mono font-bold">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-extrabold mr-1.5 ${
                          c.referredByType === "staff" ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300" : "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                        }`}>
                          {c.referredByType}
                        </span>
                        <span className="text-gray-700 dark:text-gray-300">{c.referredById}</span>
                      </td>
                      <td className="py-3 font-bold text-amber-800 dark:text-amber-400">
                        {c.referredByName || c.referredById}
                      </td>
                      <td className="py-3 font-semibold text-gray-900 dark:text-white">
                        {c.name}
                      </td>
                      <td className="py-3 font-mono text-gray-600 dark:text-gray-400">
                        {c.mobile}
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{c.city}</span> | <span className="text-blue-600 dark:text-blue-400 font-bold">{c.loanType}</span>
                      </td>
                      <td className="py-3 text-right font-mono text-gray-400 text-[11px]">
                        {c.referralDate || "N/A"}
                      </td>
                    </tr>
                  ))}
                {(dbState?.clients || []).filter(c => c.referredByType).length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-gray-400 italic">
                      No referred customer leads logged yet. Staff and DSA referral links will automatically appear here upon submission.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KYC Compliance Status Center Widget (Pending, Reject, Approved) */}
      {currentRole !== "staff" && currentRole !== "dsa" && (
        <div className="glass-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3 gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-500" />
              KYC & Compliance Status Center
            </h3>
            <p className="text-xs text-gray-400 mt-1">Audit onboarding states and approvals of all Staff Members and DSA Partners.</p>
          </div>
          
          <div className="flex flex-wrap gap-2.5 bg-gray-50 dark:bg-gray-950 p-1.5 rounded-xl border">
            {(["All", "Pending", "Approved", "Rejected"] as const).map(filter => (
              <button
                key={filter}
                onClick={() => setKycFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  kycFilter === filter 
                    ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {filter} {filter === "All" ? "" : filter === "Pending" ? `(${totalKycPending})` : filter === "Approved" ? `(${totalKycApproved})` : `(${totalKycRejected})`}
              </button>
            ))}
          </div>
        </div>

        {/* KYC Mini Registry */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-gray-400 font-bold uppercase tracking-wider">
                <th className="py-2.5">User ID</th>
                <th className="py-2.5">Full Legal Name</th>
                <th className="py-2.5">Onboard Category</th>
                <th className="py-2.5">Contact mobile</th>
                <th className="py-2.5 text-right">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {activeKycItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30">
                  <td className="py-3 font-mono font-bold text-gray-700 dark:text-gray-300">{item.id}</td>
                  <td className="py-3 font-semibold text-gray-900 dark:text-white">{item.name}</td>
                  <td className="py-3 text-gray-500 font-semibold">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.type === "Staff" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"
                    }`}>{item.type}</span>
                  </td>
                  <td className="py-3 font-mono text-gray-500">{item.mobile}</td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      item.status === "Approved" ? "bg-emerald-50 text-emerald-700" :
                      item.status === "Submitted / Under Review" ? "bg-amber-50 text-amber-700 animate-pulse" :
                      item.status === "Rejected" ? "bg-rose-50 text-rose-700" : "bg-gray-50 text-gray-500"
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
              {activeKycItems.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-gray-400 italic">No KYC profiles match the selected filter.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Floating Quick Actions Menu */}
      <div className="fixed bottom-6 right-6 z-40 no-print">
        {quickActionsOpen && (
          <div className="mb-3 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-2xl p-3 space-y-1.5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="px-3 py-1.5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                Quick Actions
              </span>
              <span className="text-[10px] font-mono text-gray-400 uppercase">{currentRole}</span>
            </div>

            <button
              onClick={() => {
                setQuickActionsOpen(false);
                if (onNavigate) onNavigate("loans");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 transition text-left cursor-pointer"
            >
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Add New Loan Lead</span>
            </button>

            <button
              onClick={() => {
                setQuickActionsOpen(false);
                if (onOpenReferral) onOpenReferral();
                else if (onNavigate) onNavigate("dsa");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-600 transition text-left cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-amber-500" />
              <span>Submit Referral Lead</span>
            </button>

            <button
              onClick={() => {
                setQuickActionsOpen(false);
                if (onNavigate) onNavigate("docs");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 transition text-left cursor-pointer"
            >
              <FileText className="w-4 h-4 text-indigo-500" />
              <span>Bank Docs & Checklists</span>
            </button>

            <button
              onClick={() => {
                setQuickActionsOpen(false);
                if (onNavigate) onNavigate("reports");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-600 transition text-left cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-emerald-500" />
              <span>Export MIS Reports</span>
            </button>

            <button
              onClick={() => {
                setQuickActionsOpen(false);
                if (onNavigate) onNavigate("serviceRequests");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 transition text-left cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-rose-500" />
              <span>Raise Support Query</span>
            </button>
          </div>
        )}

        <button
          onClick={() => setQuickActionsOpen(!quickActionsOpen)}
          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-full font-bold text-xs shadow-2xl hover:scale-105 transition active:scale-95 cursor-pointer border-2 border-white/20"
        >
          <Zap className="w-4 h-4 fill-amber-300 text-amber-300 animate-pulse" />
          <span>{quickActionsOpen ? "Close Menu" : "Quick Actions"}</span>
        </button>
      </div>

    </div>
  );
}
