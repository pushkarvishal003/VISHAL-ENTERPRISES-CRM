import React, { useState } from "react";
import { FileDown, Table, Calendar, Sparkles, AlertCircle, BarChart2, TrendingUp, Landmark, Trash2, Sliders } from "lucide-react";
import { DbState } from "../types";

interface ReportModuleProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser?: any;
  currentRole?: string;
}

export default function ReportModule({ dbState, onUpdateDb, currentUser, currentRole = "admin" }: ReportModuleProps) {
  const [tab, setTab] = useState<"customRange" | "loans" | "clients" | "attendance" | "employees" | "dsas" | "branches" | "charts">("customRange");
  const [viewMode, setViewMode] = useState<"Standard" | "Financial" | "Compliance">("Standard");
  const [exporting, setExporting] = useState(false);

  // Custom Multi-Year & Specific ID Report Generator State
  const [reportPeriodPreset, setReportPeriodPreset] = useState<"30days" | "6months" | "1year" | "2years" | "custom">("1year");
  const [customStartDate, setCustomStartDate] = useState<string>("2024-01-01");
  const [customEndDate, setCustomEndDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [reportTargetId, setReportTargetId] = useState<string>("ALL");

  const isAdmin = currentRole === "admin";
  const isStaff = currentRole === "staff";
  const isDsa = currentRole === "dsa";
  const isBranch = currentRole === "branch";

  // Compute effective date range based on preset selection
  const getEffectiveDateRange = () => {
    const end = new Date();
    let start = new Date();

    if (reportPeriodPreset === "30days") {
      start.setDate(end.getDate() - 30);
    } else if (reportPeriodPreset === "6months") {
      start.setMonth(end.getMonth() - 6);
    } else if (reportPeriodPreset === "1year") {
      start.setFullYear(end.getFullYear() - 1);
    } else if (reportPeriodPreset === "2years") {
      start.setFullYear(end.getFullYear() - 2);
    } else {
      return {
        startIso: customStartDate,
        endIso: customEndDate
      };
    }

    return {
      startIso: start.toISOString().split("T")[0],
      endIso: end.toISOString().split("T")[0]
    };
  };

  const { startIso, endIso } = getEffectiveDateRange();

  // Helper date in range checker
  const isDateInRange = (dateStr?: string) => {
    if (!dateStr) return true;
    try {
      let parsedDate: Date;
      if (dateStr.includes("/")) {
        const parts = dateStr.split("/");
        if (parts.length === 3) {
          parsedDate = new Date(`${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`);
        } else {
          parsedDate = new Date(dateStr);
        }
      } else {
        parsedDate = new Date(dateStr);
      }

      const s = new Date(startIso);
      const e = new Date(endIso);
      e.setHours(23, 59, 59, 999);

      if (isNaN(parsedDate.getTime())) return true;
      return parsedDate >= s && parsedDate <= e;
    } catch {
      return true;
    }
  };

  // Helper ID matcher
  const matchesTargetId = (itemEmpId?: string, itemBranchId?: string, itemReferredId?: string) => {
    if (reportTargetId === "ALL") return true;
    const target = reportTargetId.trim().toLowerCase();
    return (
      (itemEmpId && itemEmpId.toLowerCase() === target) ||
      (itemBranchId && itemBranchId.toLowerCase() === target) ||
      (itemReferredId && itemReferredId.toLowerCase() === target)
    );
  };

  // Filtered dataset for Custom Multi-Period Report
  const filteredReportLoans = (dbState.loans || []).filter(l => 
    isDateInRange(l.date) && matchesTargetId(l.focusEmpId, l.branchId, l.referredById)
  );

  const filteredReportClients = (dbState.clients || []).filter(c => 
    isDateInRange(c.referralDate) && matchesTargetId(c.referredById, c.branchId, c.registeredBy)
  );

  const filteredReportAttendance = (dbState.attendance || []).filter(a => 
    isDateInRange(a.date) && matchesTargetId(a.empId)
  );

  // Aggregated Report Metrics for the selected time range & ID
  const totalAppliedVol = filteredReportLoans.reduce((sum, l) => sum + parseFloat(l.amount || "0"), 0);
  const disbursedLoans = filteredReportLoans.filter(l => l.status === "Disbursed" || l.status === "Closed");
  const totalDisbursedVol = disbursedLoans.reduce((sum, l) => sum + parseFloat(l.amount || "0"), 0);
  const totalProcFees = filteredReportLoans.reduce((sum, l) => sum + (parseFloat(l.amount || "0") * (parseFloat(l.procFee || "1.0") / 100)), 0);
  const totalCommissions = disbursedLoans.reduce((sum, l) => sum + (parseFloat(l.amount || "0") * 0.02), 0);

  // Data scoping for standard tabs
  const scopedLoans = isAdmin || isBranch 
    ? dbState.loans 
    : isStaff && currentUser 
      ? dbState.loans.filter(l => l.focusEmpId === currentUser.id)
      : isDsa && currentUser
        ? dbState.loans.filter(l => l.focusEmpId === currentUser.dsaId)
        : dbState.loans;

  const scopedClients = isAdmin || isBranch
    ? dbState.clients
    : (isStaff || isDsa) && currentUser
      ? dbState.clients.filter(c => c.referredById === (currentUser.id || currentUser.dsaId) || c.referredByType === currentRole)
      : dbState.clients;

  const scopedAttendance = isAdmin
    ? dbState.attendance
    : isStaff && currentUser
      ? dbState.attendance.filter(a => a.empId === currentUser.id)
      : [];

  const handleExportCustomReportCSV = () => {
    setExporting(true);
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `VISHAL ENTERPRISES CRM - MULTI-PERIOD REPORT\n`;
    csvContent += `Report Date Range: ${startIso} to ${endIso}\n`;
    csvContent += `Target ID Scope: ${reportTargetId}\n`;
    csvContent += `Total Loans Applied: ${filteredReportLoans.length} (Vol: RS ${totalAppliedVol})\n`;
    csvContent += `Total Loans Disbursed: ${disbursedLoans.length} (Vol: RS ${totalDisbursedVol})\n`;
    csvContent += `Total Processing Fees: RS ${totalProcFees}\n\n`;

    csvContent += "LOAN APPLICATIONS IN RANGE:\n";
    csvContent += "Loan ID,Client Name,Category,Bank,Amount,Proc Fee %,Status,Date,Assigned ID\n";
    filteredReportLoans.forEach((l) => {
      csvContent += `"${l.id}","${l.client}","${l.type}","${l.bank}","${l.amount}","${l.procFee || "1.0"}%","${l.status}","${l.date}","${l.focusEmpId || l.branchId || 'N/A'}"\n`;
    });

    csvContent += "\nCUSTOMER ONBOARDING IN RANGE:\n";
    csvContent += "Customer ID,Name,Mobile,City,Date,Referred By ID\n";
    filteredReportClients.forEach((c) => {
      csvContent += `"${c.id}","${c.name}","${c.mobile}","${c.city}","${c.referralDate}","${c.referredById || 'N/A'}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vishal_crm_report_${reportTargetId}_${startIso}_to_${endIso}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExporting(false);
  };

  // Tabs based on role privileges
  const availableTabs = [
    { key: "customRange", label: "Multi-Year / Custom Period CRM Report 📊" },
    { key: "loans", label: "Loan Pipeline Registry" },
    { key: "clients", label: "Customer Onboarding List" },
    ...((isAdmin || isStaff) ? [{ key: "attendance", label: "Staff Daily Attendance Log" }] : []),
    ...(isAdmin ? [
      { key: "employees", label: "Employees Directory" },
      { key: "dsas", label: "DSA Partners Directory" },
      { key: "branches", label: "Branch Offices Directory" }
    ] : []),
    ...(isBranch ? [{ key: "dsas", label: "DSA Partners Directory" }] : []),
    { key: "charts", label: "Visual Analytics Charts" }
  ];

  // Convert array data to CSV format and trigger instant browser download
  const handleExportCSV = (type: "loans" | "clients" | "attendance" | "employees" | "dsas" | "branches") => {
    setExporting(true);
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (type === "loans") {
      csvContent += "Loan ID,Client,Type,Bank/NBFC,Amount,Tenure,Rate,Monthly EMI,Status,Date\n";
      dbState.loans.forEach((l) => {
        const row = `"${l.id}","${l.client}","${l.type}","${l.bank}","${l.amount}","${l.tenure}","${l.rate}","${l.monthly}","${l.status}","${l.date}"`;
        csvContent += row + "\n";
      });
    } else if (type === "clients") {
      csvContent += "Customer ID,Name,Mobile,Email,PAN Card,City,Loan Category\n";
      dbState.clients.forEach((c) => {
        const row = `"${c.id}","${c.name}","${c.mobile}","${c.email}","${c.pan}","${c.city}","${c.loanType}"`;
        csvContent += row + "\n";
      });
    } else if (type === "attendance") {
      csvContent += "Date,Staff ID,Staff Name,Check In,Check Out,Total Hours\n";
      dbState.attendance.forEach((a) => {
        const row = `"${a.date}","${a.empId}","${a.name}","${a.inTime}","${a.outTime}","${a.hours}"`;
        csvContent += row + "\n";
      });
    } else if (type === "employees") {
      csvContent += "Employee ID,Name,Mobile,Role,Department,Salary,Status\n";
      (dbState.employees || []).forEach((e) => {
        const row = `"${e.id}","${e.name}","${e.mobile}","${e.role}","${e.department}","${e.salary}","${e.blocked ? "Blocked" : "Active"}"`;
        csvContent += row + "\n";
      });
    } else if (type === "dsas") {
      csvContent += "DSA ID,Name,Mobile,Email,Commission Rate,KYC Status\n";
      (dbState.dsas || []).forEach((d) => {
        const row = `"${d.dsaId}","${d.name}","${d.mobile}","${d.email}","${d.commissionRate}%","${d.kycStatus}"`;
        csvContent += row + "\n";
      });
    } else if (type === "branches") {
      csvContent += "Branch ID,Name,Manager,Mobile,KYC Status\n";
      (dbState.branches || []).forEach((b) => {
        const row = `"${b.id}","${b.name}","${b.head}","${b.mobile || ""}","${b.kycStatus || "Pending"}"`;
        csvContent += row + "\n";
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vishal_enterprises_${type}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExporting(false);
  };

  // Convert array data to formatted JSON format for auditing and local backup
  const handleExportJSON = (type: "loans" | "clients" | "attendance" | "employees" | "dsas" | "branches") => {
    setExporting(true);
    let dataToExport: any = [];

    if (type === "loans") dataToExport = scopedLoans;
    else if (type === "clients") dataToExport = scopedClients;
    else if (type === "attendance") dataToExport = scopedAttendance;
    else if (type === "employees") dataToExport = dbState.employees || [];
    else if (type === "dsas") dataToExport = dbState.dsas || [];
    else if (type === "branches") dataToExport = dbState.branches || [];

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({
        company: "Vishal Enterprises CRM",
        exportType: type,
        exportDate: new Date().toISOString(),
        totalRecords: dataToExport.length,
        records: dataToExport
      }, null, 2)
    )}`;

    const link = document.createElement("a");
    link.setAttribute("href", jsonString);
    link.setAttribute("download", `vishal_enterprises_${type}_backup.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExporting(false);
  };

  const handleDeleteLoan = (loanId: string) => {
    if (confirm(`Are you sure you want to permanently delete Loan File ID ${loanId}? This action cannot be undone.`)) {
      const filteredLoans = dbState.loans.filter((l) => l.id !== loanId);
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "Loan Record Deleted",
          message: `Loan File ID ${loanId} was removed from the database registry via Reports Desk.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      onUpdateDb({ ...dbState, loans: filteredLoans, notifications: updatedNotifications });
    }
  };

  const handleDeleteClient = (clientId: string) => {
    if (confirm(`Are you sure you want to permanently delete Customer Profile ID ${clientId}? This action cannot be undone.`)) {
      const filteredClients = dbState.clients.filter((c) => c.id !== clientId);
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "Customer Profile Deleted",
          message: `Customer Profile ID ${clientId} was deleted from the directory via Reports Desk.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      onUpdateDb({ ...dbState, clients: filteredClients, notifications: updatedNotifications });
    }
  };

  const handleDeleteAttendance = (date: string, empId: string) => {
    if (confirm(`Are you sure you want to permanently delete attendance record for Employee ID ${empId} on ${date}?`)) {
      const filteredAttendance = dbState.attendance.filter(
        (a) => !(a.date === date && a.empId === empId)
      );
      onUpdateDb({ ...dbState, attendance: filteredAttendance });
    }
  };

  const handleDeleteEmployee = (empId: string) => {
    if (confirm(`Are you sure you want to permanently delete Employee ID ${empId}? This action cannot be undone.`)) {
      const filteredEmployees = (dbState.employees || []).filter((e) => e.id !== empId);
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "Employee Deleted",
          message: `Employee ID ${empId} was deleted from the database registry via Reports Desk.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      onUpdateDb({ ...dbState, employees: filteredEmployees, notifications: updatedNotifications });
    }
  };

  const handleDeleteDSA = (dsaId: string) => {
    if (confirm(`Are you sure you want to permanently delete DSA Partner ID ${dsaId}? This action cannot be undone.`)) {
      const filteredDsas = (dbState.dsas || []).filter((d) => d.dsaId !== dsaId);
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "DSA Partner Deleted",
          message: `DSA Partner ID ${dsaId} was deleted from the database registry via Reports Desk.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      onUpdateDb({ ...dbState, dsas: filteredDsas, notifications: updatedNotifications });
    }
  };

  const handleDeleteBranch = (branchId: string) => {
    if (confirm(`Are you sure you want to permanently delete Branch ID ${branchId}? This action cannot be undone.`)) {
      const filteredBranches = (dbState.branches || []).filter((b) => b.id !== branchId);
      const updatedNotifications = [
        {
          id: "NOTIF" + Date.now(),
          title: "Branch Deleted",
          message: `Branch Office ID ${branchId} was deleted from the database registry via Reports Desk.`,
          time: new Date().toLocaleString("en-IN")
        },
        ...dbState.notifications
      ];
      onUpdateDb({ ...dbState, branches: filteredBranches, notifications: updatedNotifications });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-100 dark:border-gray-800 pb-4 gap-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Table className="w-8 h-8 text-blue-600" />
            MIS Reports & Ledger Downloads
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Export secure CSV files for auditing, print loan pipelines, and review operational charts.
          </p>
        </div>

        {tab !== "charts" && (
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start md:self-auto">
            <Sliders className="w-4 h-4 text-gray-500 ml-2" />
            <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1">View Mode:</span>
            {(["Standard", "Financial", "Compliance"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === m
                    ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex gap-2 flex-wrap bg-gray-50 dark:bg-gray-950 p-2 rounded-2xl border border-gray-200/50 dark:border-gray-800/50">
        {availableTabs.map((t) => (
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

      {/* Custom Date Range & Multi-Year Report View */}
      {tab === "customRange" && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-3xl space-y-4 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
              <div>
                <span className="text-[10px] font-mono font-extrabold uppercase text-blue-600 dark:text-blue-400 block tracking-widest">
                  MULTI-YEAR & CUSTOM DURATION CRM REPORT GENERATOR
                </span>
                <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                  Generate Complete Performance & Ledger Report (Months / Years / 2 Years)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCustomReportCSV}
                  disabled={exporting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase rounded-xl flex items-center gap-2 cursor-pointer shadow transition"
                >
                  <FileDown className="w-4 h-4" />
                  Download CSV Report
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs uppercase rounded-xl flex items-center gap-2 cursor-pointer shadow transition"
                >
                  <Table className="w-4 h-4" />
                  Print / Save PDF
                </button>
              </div>
            </div>

            {/* Filter Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              
              {/* Target ID Filter */}
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Target Account / ID Filter:
                </label>
                <input
                  type="text"
                  placeholder="Enter ID (e.g. EMP101, DSA1001, BRN101, or ALL)"
                  value={reportTargetId}
                  onChange={(e) => setReportTargetId(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 font-mono font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              {/* Preset Period Selector */}
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Select Time Period Preset:
                </label>
                <select
                  value={reportPeriodPreset}
                  onChange={(e) => setReportPeriodPreset(e.target.value as any)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="30days">1 Month (Last 30 Days)</option>
                  <option value="6months">6 Months Report</option>
                  <option value="1year">1 Year (12 Months Report)</option>
                  <option value="2years">2 Years (24 Months Report)</option>
                  <option value="custom">Custom Date Range Pickers</option>
                </select>
              </div>

              {/* Custom Start Date */}
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Report Start Date:
                </label>
                <input
                  type="date"
                  value={startIso}
                  onChange={(e) => {
                    setCustomStartDate(e.target.value);
                    setReportPeriodPreset("custom");
                  }}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              {/* Custom End Date */}
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Report End Date:
                </label>
                <input
                  type="date"
                  value={endIso}
                  onChange={(e) => {
                    setCustomEndDate(e.target.value);
                    setReportPeriodPreset("custom");
                  }}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

            </div>

            <div className="bg-blue-50 dark:bg-blue-950/40 p-2.5 rounded-xl border border-blue-200 dark:border-blue-800 flex items-center justify-between text-xs text-blue-900 dark:text-blue-200 font-semibold">
              <span>📅 Report Timeframe Active: <strong>{startIso}</strong> to <strong>{endIso}</strong></span>
              <span>Filter Scope: <strong className="font-mono bg-blue-200 dark:bg-blue-900 px-2 py-0.5 rounded">{reportTargetId}</strong></span>
            </div>
          </div>

          {/* Aggregated KPI Summary Cards for Selected Period */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Loans Applied</span>
              <strong className="text-xl font-display font-bold text-blue-600 dark:text-blue-400 block">
                ₹{totalAppliedVol.toLocaleString("en-IN")}
              </strong>
              <span className="text-[10px] text-gray-500 font-mono block">{filteredReportLoans.length} File Applications</span>
            </div>

            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Disbursed Capital</span>
              <strong className="text-xl font-display font-bold text-emerald-600 dark:text-emerald-400 block">
                ₹{totalDisbursedVol.toLocaleString("en-IN")}
              </strong>
              <span className="text-[10px] text-emerald-600 font-mono font-bold block">{disbursedLoans.length} Loans Sanctioned</span>
            </div>

            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Processing Fee Yield</span>
              <strong className="text-xl font-display font-bold text-amber-600 dark:text-amber-400 block">
                ₹{Math.round(totalProcFees).toLocaleString("en-IN")}
              </strong>
              <span className="text-[10px] text-gray-500 font-mono block">Estimated Collections</span>
            </div>

            <div className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-1 shadow-sm">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Customer Onboardings</span>
              <strong className="text-xl font-display font-bold text-indigo-600 dark:text-indigo-400 block">
                {filteredReportClients.length}
              </strong>
              <span className="text-[10px] text-gray-500 font-mono block">{filteredReportAttendance.length} Staff Attendance Logs</span>
            </div>
          </div>

          {/* Table of Applications in Selected Range */}
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                Filtered Loan Applications Ledger ({startIso} to {endIso})
              </h4>
              <span className="text-xs text-gray-400 font-mono">{filteredReportLoans.length} Records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900 border-b">
                  <tr>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Loan ID</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Client Name</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Category</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Bank Channel</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Amount</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Status</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Date</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs">Assigned ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredReportLoans.map((l) => (
                    <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                      <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400 text-xs">{l.id}</td>
                      <td className="p-3 font-semibold text-gray-900 dark:text-white">{l.client}</td>
                      <td className="p-3 text-xs">{l.type}</td>
                      <td className="p-3 text-xs font-semibold">{l.bank}</td>
                      <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">₹{parseFloat(l.amount || "0").toLocaleString("en-IN")}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          l.status === "Disbursed" || l.status === "Closed" ? "bg-emerald-100 text-emerald-800" :
                          l.status === "Approved" ? "bg-blue-100 text-blue-800" :
                          l.status === "Rejected" ? "bg-rose-100 text-rose-800" :
                          "bg-amber-100 text-amber-800"
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="p-3 text-xs font-mono">{l.date}</td>
                      <td className="p-3 text-xs font-mono font-bold text-gray-500">{l.focusEmpId || l.branchId || "ADM001"}</td>
                    </tr>
                  ))}

                  {filteredReportLoans.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-gray-400 text-xs">
                        No loan records found for ID '{reportTargetId}' between {startIso} and {endIso}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Loan Reports list */}
      {tab === "loans" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-mono">Data Export & Backup Desk</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Export filtered loan application datasets into CSV or structured JSON for local backup and external auditing.</p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => handleExportCSV("loans")}
                disabled={exporting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow"
              >
                <FileDown className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={() => handleExportJSON("loans")}
                disabled={exporting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow"
              >
                <FileDown className="w-4 h-4" />
                Export JSON
              </button>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Loan ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Client Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Category</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Bank Channel</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Amount</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Status</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Loan ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Client Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Principal Amount</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Interest Rate</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Monthly EMI</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Charges Paid</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Loan ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Client Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">File Category</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Sanction Lettr.</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Doc. Approval</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Receipt Appr.</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {scopedLoans.map((l) => (
                    <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      {viewMode === "Standard" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{l.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                          <td className="p-3 text-xs font-semibold">{l.type}</td>
                          <td className="p-3 text-xs text-gray-500">{l.bank}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">₹{parseFloat(l.amount).toLocaleString("en-IN")}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              l.status === "Approved" ? "bg-emerald-50 text-emerald-700" :
                              l.status === "Disbursed" ? "bg-blue-50 text-blue-700" :
                              l.status === "Rejected" ? "bg-rose-50 text-rose-700" :
                              l.status === "Closed" ? "bg-slate-100 text-slate-700" :
                              "bg-amber-50 text-amber-700"
                            }`}>
                              {l.status}
                            </span>
                          </td>
                        </>
                      )}
                      {viewMode === "Financial" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{l.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">₹{parseFloat(l.amount).toLocaleString("en-IN")}</td>
                          <td className="p-3 text-xs font-mono">{l.rate}%</td>
                          <td className="p-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">{l.monthly}</td>
                          <td className="p-3 text-xs">
                            {l.processingChargePaid ? (
                              <span className="text-emerald-600 font-bold">✓ PAID</span>
                            ) : (
                              <span className="text-gray-400">UNPAID</span>
                            )}
                          </td>
                        </>
                      )}
                      {viewMode === "Compliance" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{l.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                          <td className="p-3 text-xs font-semibold">{l.type}</td>
                          <td className="p-3 text-xs">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              l.sanctionLetterApproval === "Approved" ? "bg-emerald-100 text-emerald-800" :
                              l.sanctionLetterApproval === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-800"
                            }`}>{l.sanctionLetterApproval}</span>
                          </td>
                          <td className="p-3 text-xs">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              l.docApproval === "Approved" ? "bg-emerald-100 text-emerald-800" :
                              l.docApproval === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-800"
                            }`}>{l.docApproval}</span>
                          </td>
                          <td className="p-3 text-xs">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              l.receiptApproved === "Approved" ? "bg-emerald-100 text-emerald-800" :
                              l.receiptApproved === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-800"
                            }`}>{l.receiptApproved || "N/A"}</span>
                          </td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteLoan(l.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                            title="Delete Loan File"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {scopedLoans.length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-xs text-gray-400 italic">No loan registry entries found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Customer Report List */}
      {tab === "clients" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-mono">Customer Database Export Desk</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Download the full database of onboarded customers, contact metrics, and locations in CSV or JSON.</p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => handleExportCSV("clients")}
                disabled={exporting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow"
              >
                <FileDown className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={() => handleExportJSON("clients")}
                disabled={exporting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow"
              >
                <FileDown className="w-4 h-4" />
                Export JSON
              </button>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Email</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">PAN Card</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Location</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Referred By (Staff / DSA)</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Customer Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Loan Category</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile Contact</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">City</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Customer Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">PAN Identification</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Biometrics Bio</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {scopedClients.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      {viewMode === "Standard" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{c.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{c.name}</td>
                          <td className="p-3 text-xs text-gray-500">{c.mobile}</td>
                          <td className="p-3 text-xs text-gray-400 truncate max-w-[120px]">{c.email || "N/A"}</td>
                          <td className="p-3 font-mono text-xs text-gray-600 uppercase">{c.pan || "N/A"}</td>
                          <td className="p-3 text-xs text-gray-500 font-semibold">{c.city}</td>
                          <td className="p-3 text-xs">
                            {c.referredByType ? (
                              <span className="font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-2 py-0.5 rounded">
                                {c.referredByType.toUpperCase()}: {c.referredByName || c.referredById} ({c.referredById})
                              </span>
                            ) : (
                              <span className="text-gray-400 font-mono text-[11px]">Direct / Walk-In</span>
                            )}
                          </td>
                        </>
                      )}
                      {viewMode === "Financial" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{c.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{c.name}</td>
                          <td className="p-3 text-xs font-semibold text-blue-600 dark:text-blue-400">{c.loanType}</td>
                          <td className="p-3 text-xs font-mono text-gray-500">{c.mobile}</td>
                          <td className="p-3 text-xs text-gray-500">{c.city}</td>
                        </>
                      )}
                      {viewMode === "Compliance" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{c.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{c.name}</td>
                          <td className="p-3 font-mono text-xs text-gray-600 uppercase">{c.pan || "N/A"}</td>
                          <td className="p-3 text-xs">
                            {c.photoData ? (
                              <span className="text-emerald-600 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded">PHOTO VERIFIED</span>
                            ) : (
                              <span className="text-gray-400 text-[10px]">MISSING</span>
                            )}
                          </td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteClient(c.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                            title="Delete Customer Profile"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {scopedClients.length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-xs text-gray-400 italic">No customer profiles registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Attendance report */}
      {tab === "attendance" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Attendance & Working Hours</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Export raw check-in / check-out timestamps for salary processing.</p>
            </div>
            <button
              onClick={() => handleExportCSV("attendance")}
              disabled={exporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow shrink-0"
            >
              <FileDown className="w-4 h-4" />
              Download Attendance CSV
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Date</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">In Time</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Out Time</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Working Hours</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Date</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Base Salary (₹)</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Daily Pay Eq.</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Working Hours</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Date</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Staff ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Status</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Biometric Match</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {scopedAttendance.map((a, idx) => {
                    const empRecord = dbState.employees.find((e) => e.id === a.empId);
                    const salary = parseFloat(empRecord?.salary || "25000");
                    const dailyPay = Math.round(salary / 30);

                    return (
                      <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                        {viewMode === "Standard" && (
                          <>
                            <td className="p-3 font-semibold text-gray-700 dark:text-gray-200">{a.date}</td>
                            <td className="p-3 font-mono text-xs text-gray-400">{a.empId}</td>
                            <td className="p-3 font-semibold text-gray-800 dark:text-white">{a.name}</td>
                            <td className="p-3 text-emerald-600 font-semibold">{a.inTime}</td>
                            <td className="p-3 text-gray-400 dark:text-gray-500">{a.outTime}</td>
                            <td className="p-3 font-mono font-bold text-gray-800 dark:text-gray-100">{a.hours}</td>
                          </>
                        )}
                        {viewMode === "Financial" && (
                          <>
                            <td className="p-3 font-semibold text-gray-700 dark:text-gray-200">{a.date}</td>
                            <td className="p-3 font-mono text-xs text-gray-400">{a.empId}</td>
                            <td className="p-3 font-semibold text-gray-800 dark:text-white">{a.name}</td>
                            <td className="p-3 text-xs font-mono">₹{salary.toLocaleString("en-IN")}</td>
                            <td className="p-3 text-xs font-mono font-semibold text-emerald-600">₹{dailyPay.toLocaleString("en-IN")}</td>
                            <td className="p-3 font-mono font-bold text-gray-800 dark:text-gray-100">{a.hours}</td>
                          </>
                        )}
                        {viewMode === "Compliance" && (
                          <>
                            <td className="p-3 font-semibold text-gray-700 dark:text-gray-200">{a.date}</td>
                            <td className="p-3 font-mono text-xs text-gray-400">{a.empId}</td>
                            <td className="p-3 font-semibold text-gray-800 dark:text-white">{a.name}</td>
                            <td className="p-3 text-xs">
                              <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded">PRESENT ON DUTY</span>
                            </td>
                            <td className="p-3 text-xs">
                              <span className="text-blue-700 font-bold text-[10px] bg-blue-50 px-2 py-0.5 rounded">PASSED MATCH</span>
                            </td>
                          </>
                        )}
                        <td className="p-3 text-right flex items-center justify-end gap-2">
                          <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-bold uppercase dark:bg-gray-800">SYSTEM LOGGED</span>
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteAttendance(a.date, a.empId)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                              title="Delete Attendance Record"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {scopedAttendance.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-xs text-gray-400 italic">No attendance records logged today.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Employees Directory List */}
      {tab === "employees" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Employees / Staff Directory</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Export raw employee registry with dynamic role hierarchies and active salaries.</p>
            </div>
            <button
              onClick={() => handleExportCSV("employees")}
              disabled={exporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow shrink-0"
            >
              <FileDown className="w-4 h-4" />
              Download Employees CSV
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Employee ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Designation / Role</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Department</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Employee ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Department</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Base Salary</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Target</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Employee ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">KYC Status</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Status</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {(dbState.employees || []).map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      {viewMode === "Standard" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{e.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{e.name}</td>
                          <td className="p-3 text-xs text-gray-500">{e.mobile}</td>
                          <td className="p-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">{e.role}</td>
                          <td className="p-3 text-xs text-gray-500">{e.department}</td>
                        </>
                      )}
                      {viewMode === "Financial" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{e.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{e.name}</td>
                          <td className="p-3 text-xs text-gray-500">{e.department}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">₹{parseFloat(e.salary || "0").toLocaleString("en-IN")}</td>
                          <td className="p-3 text-xs font-semibold text-emerald-600">₹{parseFloat(e.target || "0").toLocaleString("en-IN")}</td>
                        </>
                      )}
                      {viewMode === "Compliance" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{e.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{e.name}</td>
                          <td className="p-3 text-xs">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              (e.kycStatus || "Pending") === "Approved" ? "bg-emerald-50 text-emerald-700" :
                              "bg-amber-50 text-amber-700"
                            }`}>
                              {e.kycStatus || "Pending"}
                            </span>
                          </td>
                          <td className="p-3 text-xs">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              e.blocked ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                            }`}>
                              {e.blocked ? "Blocked" : "Active"}
                            </span>
                          </td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteEmployee(e.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                          title="Delete Employee Record"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(dbState.employees || []).length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-xs text-gray-400 italic">No employee profiles registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DSA Partners Directory List */}
      {tab === "dsas" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">DSA Partners Directory</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Export raw DSA partner directory with contact emails and custom commission rates.</p>
            </div>
            <button
              onClick={() => handleExportCSV("dsas")}
              disabled={exporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow shrink-0"
            >
              <FileDown className="w-4 h-4" />
              Download DSA Partners CSV
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">DSA Partner ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile Contact</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Email Address</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">DSA Partner ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Commission Rate</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">DSA Partner ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">KYC Status</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Verification Docs</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {(dbState.dsas || []).map((d) => (
                    <tr key={d.dsaId} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      {viewMode === "Standard" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{d.dsaId}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{d.name}</td>
                          <td className="p-3 text-xs text-gray-500">{d.mobile}</td>
                          <td className="p-3 text-xs text-gray-400">{d.email || "N/A"}</td>
                        </>
                      )}
                      {viewMode === "Financial" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{d.dsaId}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{d.name}</td>
                          <td className="p-3 text-xs text-gray-500">{d.mobile}</td>
                          <td className="p-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">{d.commissionRate}%</td>
                        </>
                      )}
                      {viewMode === "Compliance" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{d.dsaId}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{d.name}</td>
                          <td className="p-3 text-xs">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              (d.kycStatus || "Pending") === "Approved" ? "bg-emerald-50 text-emerald-700" :
                              "bg-amber-50 text-amber-700"
                            }`}>
                              {d.kycStatus || "Pending"}
                            </span>
                          </td>
                          <td className="p-3 text-xs">
                            <div className="flex gap-2">
                              {d.documents?.aadhar && <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">Aadhaar</span>}
                              {d.documents?.pan && <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">PAN</span>}
                              {!d.documents?.aadhar && !d.documents?.pan && <span className="text-gray-400 italic">No Uploads</span>}
                            </div>
                          </td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteDSA(d.dsaId)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                          title="Delete DSA Partner Record"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(dbState.dsas || []).length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-xs text-gray-400 italic">No DSA partners registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Branch Offices Directory List */}
      {tab === "branches" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border gap-4">
            <div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Branch Offices Directory</span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Export raw branch directory with branch head details and verified contact info.</p>
            </div>
            <button
              onClick={() => handleExportCSV("branches")}
              disabled={exporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition shadow shrink-0"
            >
              <FileDown className="w-4 h-4" />
              Download Branches CSV
            </button>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    {viewMode === "Standard" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch Head / Manager</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile Contact</th>
                      </>
                    )}
                    {viewMode === "Financial" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch Head / Manager</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Active Employees</th>
                      </>
                    )}
                    {viewMode === "Compliance" && (
                      <>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch ID</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Branch Name</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">KYC Status</th>
                        <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Compliance Documents</th>
                      </>
                    )}
                    <th className="p-3 text-right font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {(dbState.branches || []).map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      {viewMode === "Standard" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{b.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{b.name}</td>
                          <td className="p-3 text-xs text-gray-500">{b.head}</td>
                          <td className="p-3 text-xs font-semibold text-gray-500">{b.mobile || "N/A"}</td>
                        </>
                      )}
                      {viewMode === "Financial" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{b.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{b.name}</td>
                          <td className="p-3 text-xs text-gray-500">{b.head}</td>
                          <td className="p-3 text-xs font-semibold text-blue-600">Active Location</td>
                        </>
                      )}
                      {viewMode === "Compliance" && (
                        <>
                          <td className="p-3 font-mono font-bold text-gray-500">{b.id}</td>
                          <td className="p-3 font-semibold text-gray-800 dark:text-white">{b.name}</td>
                          <td className="p-3 text-xs">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              (b.kycStatus || "Pending") === "Approved" ? "bg-emerald-50 text-emerald-700" :
                              "bg-amber-50 text-amber-700"
                            }`}>
                              {b.kycStatus || "Pending"}
                            </span>
                          </td>
                          <td className="p-3 text-xs">
                            <div className="flex gap-2">
                              {b.documents?.aadhaar && <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">Aadhaar</span>}
                              {b.documents?.pan && <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">PAN</span>}
                              {!b.documents?.aadhaar && !b.documents?.pan && <span className="text-gray-400 italic">No Uploads</span>}
                            </div>
                          </td>
                        </>
                      )}
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteBranch(b.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition inline-flex items-center justify-center cursor-pointer"
                          title="Delete Branch Office Record"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(dbState.branches || []).length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-xs text-gray-400 italic">No branch offices registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Visual Charts and Analytics */}
      {tab === "charts" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-1.5">
              <BarChart2 className="w-5 h-5 text-blue-600" />
              Approval Performance by Category
            </h3>
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Home Loans Approvals</span>
                  <strong>85% Approved</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[85%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Business Loan Approvals</span>
                  <strong>62% Approved</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[62%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Personal Loan Approvals</span>
                  <strong>91% Approved</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[91%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Mudra / MSME Approvals</span>
                  <strong>74% Approved</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[74%]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Dynamic Partner Conversions
            </h3>
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>HDFC Bank Conversion Ratio</span>
                  <strong>92% Conversion</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[92%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>ICICI Bank Conversion Ratio</span>
                  <strong>88% Conversion</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[88%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Bajaj Finance Conversion Ratio</span>
                  <strong>95% Conversion</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[95%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Piramal Finance Ratio</span>
                  <strong>79% Conversion</strong>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-[79%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
