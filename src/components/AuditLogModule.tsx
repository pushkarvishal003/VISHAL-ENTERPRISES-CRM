import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  Clock,
  User,
  Database,
  Activity,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Lock,
  Layers,
  RefreshCw,
  Info
} from "lucide-react";
import { DbState, AuditLogItem } from "../types";

interface AuditLogModuleProps {
  dbState: DbState;
  currentUser: any;
}

export default function AuditLogModule({ dbState, currentUser }: AuditLogModuleProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [selectedCollection, setSelectedCollection] = useState("ALL");
  const [timeframe, setTimeframe] = useState("ALL");
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const logs: AuditLogItem[] = useMemo(() => {
    return dbState.auditLogs || [];
  }, [dbState.auditLogs]);

  // Unique collections touched across all logs
  const allCollections = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((log) => {
      log.collectionsModified?.forEach((c) => set.add(c));
    });
    return Array.from(set);
  }, [logs]);

  // Filtered logs calculation
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Role Filter
      if (selectedRole !== "ALL" && log.userRole.toLowerCase() !== selectedRole.toLowerCase()) {
        return false;
      }

      // Collection Filter
      if (selectedCollection !== "ALL") {
        if (!log.collectionsModified || !log.collectionsModified.includes(selectedCollection)) {
          return false;
        }
      }

      // Timeframe Filter
      if (timeframe !== "ALL") {
        const logDate = new Date(log.timestamp);
        const now = new Date();
        if (timeframe === "TODAY") {
          if (logDate.toDateString() !== now.toDateString()) return false;
        } else if (timeframe === "WEEK") {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(now.getDate() - 7);
          if (logDate < sevenDaysAgo) return false;
        }
      }

      // Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesName = log.userName?.toLowerCase().includes(q);
        const matchesId = log.userId?.toLowerCase().includes(q);
        const matchesAction = log.action?.toLowerCase().includes(q);
        const matchesDetails = log.details?.toLowerCase().includes(q);
        const matchesLogId = log.id?.toLowerCase().includes(q);
        const matchesCollections = log.collectionsModified?.some((c) => c.toLowerCase().includes(q));

        return matchesName || matchesId || matchesAction || matchesDetails || matchesLogId || matchesCollections;
      }

      return true;
    });
  }, [logs, selectedRole, selectedCollection, timeframe, searchTerm]);

  // Statistics
  const stats = useMemo(() => {
    const totalLogs = logs.length;
    const uniqueUsers = new Set(logs.map((l) => l.userId)).size;
    const todayCount = logs.filter((l) => new Date(l.timestamp).toDateString() === new Date().toDateString()).length;
    const collectionsCount = allCollections.length;

    return { totalLogs, uniqueUsers, todayCount, collectionsCount };
  }, [logs, allCollections]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      alert("No audit logs available to export.");
      return;
    }

    const headers = ["Log ID", "Timestamp", "User ID", "User Name", "User Role", "Action", "Collections Modified", "Details"];
    const rows = filteredLogs.map((l) => [
      `"${l.id}"`,
      `"${l.timestamp}"`,
      `"${l.userId}"`,
      `"${l.userName}"`,
      `"${l.userRole}"`,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${(l.collectionsModified || []).join(", ")}"`,
      `"${(l.details || "").replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CRM_Audit_Logs_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800";
      case "staff":
        return "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800";
      case "dsa":
        return "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800";
      case "branch":
        return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-2xl tracking-tight">System Audit & Activity Logs</h2>
              <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                Read-only immutable historical ledger of all database updates
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Audit Report (CSV)
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Updates</span>
            <Activity className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">{stats.totalLogs}</p>
          <span className="text-[10px] text-slate-400">Recorded handleUpdateDb calls</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Active Contributors</span>
            <User className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">{stats.uniqueUsers}</p>
          <span className="text-[10px] text-slate-400">Distinct user IDs making changes</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Today's Activity</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">{stats.todayCount}</p>
          <span className="text-[10px] text-slate-400">Database commits today</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Collections Tracked</span>
            <Database className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">{stats.collectionsCount}</p>
          <span className="text-[10px] text-slate-400">Distinct collections modified</span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search user, action, details..."
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <div className="flex items-center gap-1 text-xs text-slate-500 font-bold">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </div>

            {/* Role Filter */}
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold bg-white dark:bg-slate-950 outline-none"
            >
              <option value="ALL">All Roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="dsa">DSA Partner</option>
              <option value="branch">Branch</option>
            </select>

            {/* Collection Filter */}
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold bg-white dark:bg-slate-950 outline-none"
            >
              <option value="ALL">All Collections</option>
              {allCollections.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Timeframe Filter */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold bg-white dark:bg-slate-950 outline-none"
            >
              <option value="ALL">All Time</option>
              <option value="TODAY">Today</option>
              <option value="WEEK">Last 7 Days</option>
            </select>

            {(selectedRole !== "ALL" || selectedCollection !== "ALL" || timeframe !== "ALL" || searchTerm) && (
              <button
                onClick={() => {
                  setSelectedRole("ALL");
                  setSelectedCollection("ALL");
                  setTimeframe("ALL");
                  setSearchTerm("");
                }}
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="text-[11px] font-bold text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
          <span>Showing {filteredLogs.length} of {logs.length} audit records</span>
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <Lock className="w-3 h-3" /> Historical audit records cannot be altered or removed
          </span>
        </div>
      </div>

      {/* Main Historical Audit Feed Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Info className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-700 dark:text-slate-300">No Audit Logs Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {logs.length === 0
                ? "No handleUpdateDb updates have been performed yet. Audit logs will automatically appear here as database changes occur."
                : "No audit records matched your current filters or search criteria. Try resetting search filters."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="p-4">Timestamp & ID</th>
                  <th className="p-4">User Details</th>
                  <th className="p-4">Action Summary</th>
                  <th className="p-4">Modified Collections</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredLogs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  return (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td className="p-4 font-medium whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="font-semibold text-slate-900 dark:text-white">{log.timestamp}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{log.id}</span>
                        </td>

                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">{log.userName || "Unknown User"}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getRoleBadgeColor(
                                  log.userRole
                                )}`}
                              >
                                {log.userRole}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono block">ID: {log.userId}</span>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-800 dark:text-slate-200">
                            {log.action}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {log.collectionsModified && log.collectionsModified.length > 0 ? (
                              log.collectionsModified.map((col) => (
                                <span
                                  key={col}
                                  className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[10px] font-mono font-bold"
                                >
                                  {col}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-[11px] italic">General Update</span>
                            )}
                          </div>
                        </td>

                        <td className="p-4 text-right">
                          <button
                            onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Hide <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                View <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Details Row */}
                      {isExpanded && (
                        <tr className="bg-slate-50 dark:bg-slate-950/80">
                          <td colSpan={5} className="p-4 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                  <Layers className="w-3.5 h-3.5 text-indigo-500" /> Commit Details & Context
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">Log ID: {log.id}</span>
                              </div>
                              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                                {log.details || "No additional detail string captured."}
                              </p>
                              {log.collectionsModified && log.collectionsModified.length > 0 && (
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px]">
                                  <span className="font-bold text-slate-500">Affected Collections:</span>
                                  <span className="font-mono text-indigo-600 dark:text-indigo-400">
                                    {log.collectionsModified.join(", ")}
                                  </span>
                                </div>
                              )}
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
        )}
      </div>
    </div>
  );
}
