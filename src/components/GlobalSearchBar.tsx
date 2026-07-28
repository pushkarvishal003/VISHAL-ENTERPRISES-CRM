import React, { useState } from "react";
import { Search, FileText, Users, UserCheck, ShieldCheck, Building2, Eye, X, ArrowRight } from "lucide-react";
import { DbState } from "../types";

interface GlobalSearchBarProps {
  dbState: DbState;
  onSelectUser: (user: { id: string; type: "staff" | "dsa" | "branch" }) => void;
  onSelectClient?: (client: any) => void;
  onSelectLoan?: (loan: any) => void;
}

export default function GlobalSearchBar({
  dbState,
  onSelectUser,
  onSelectClient,
  onSelectLoan,
}: GlobalSearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const matchingLoans = q
    ? dbState.loans.filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.client.toLowerCase().includes(q) ||
          l.bank.toLowerCase().includes(q) ||
          l.type.toLowerCase().includes(q) ||
          l.amount.includes(q) ||
          (l.focusEmpId && l.focusEmpId.toLowerCase().includes(q))
      ).slice(0, 5)
    : [];

  const matchingEmployees = q
    ? dbState.employees.filter(
        (e) =>
          e.id.toLowerCase().includes(q) ||
          e.name.toLowerCase().includes(q) ||
          e.mobile.includes(q) ||
          e.role.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          (e.userId && e.userId.toLowerCase().includes(q))
      ).slice(0, 5)
    : [];

  const matchingClients = q
    ? dbState.clients.filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.mobile.includes(q) ||
          c.pan.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
      ).slice(0, 5)
    : [];

  const matchingDsas = q
    ? dbState.dsas.filter(
        (d) =>
          d.dsaId.toLowerCase().includes(q) ||
          d.name.toLowerCase().includes(q) ||
          d.mobile.includes(q) ||
          (d.city && d.city.toLowerCase().includes(q)) ||
          (d.userId && d.userId.toLowerCase().includes(q))
      ).slice(0, 5)
    : [];

  const matchingBranches = q
    ? (dbState.branches || []).filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.name.toLowerCase().includes(q) ||
          b.head.toLowerCase().includes(q) ||
          (b.mobile && b.mobile.includes(q))
      ).slice(0, 5)
    : [];

  const totalResults =
    matchingLoans.length +
    matchingEmployees.length +
    matchingClients.length +
    matchingDsas.length +
    matchingBranches.length;

  return (
    <div className="relative">
      {/* Search Input trigger button in Header */}
      <div
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 px-3.5 py-2 rounded-2xl cursor-pointer text-xs transition border border-gray-200 dark:border-gray-700 w-full sm:w-64 lg:w-80 shadow-inner"
      >
        <Search className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        <span className="text-gray-500 dark:text-gray-400 font-medium truncate">
          {query ? query : "Search Loan ID, Staff, Client, DSA ID..."}
        </span>
        <span className="ml-auto text-[10px] bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-mono px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 hidden md:inline">
          ⌘K
        </span>
      </div>

      {/* Search Popup Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            
            {/* Input Header */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 bg-gray-50/50 dark:bg-gray-950/50">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type Loan ID (LN1001), Staff ID (EMP101), Client Name, DSA ID (DSA101), PAN..."
                className="w-full bg-transparent outline-none text-sm font-semibold text-gray-900 dark:text-white placeholder-gray-400"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-xs text-gray-400 hover:text-gray-600 font-bold">
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results Container */}
            <div className="overflow-y-auto p-4 space-y-4 flex-1">
              {!query ? (
                <div className="text-center py-10 space-y-2 text-gray-400">
                  <Search className="w-10 h-10 mx-auto text-gray-300" />
                  <p className="text-xs font-semibold">Start typing to search globally across all database records...</p>
                  <div className="flex justify-center gap-2 flex-wrap pt-2 text-[11px]">
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg text-gray-500">Loans (LN...)</span>
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg text-gray-500">Staff (EMP...)</span>
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg text-gray-500">Clients (CL...)</span>
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg text-gray-500">DSA Partners (DSA...)</span>
                  </div>
                </div>
              ) : totalResults === 0 ? (
                <div className="text-center py-10 text-gray-500 space-y-1">
                  <p className="font-semibold text-sm">No records match "{query}"</p>
                  <p className="text-xs text-gray-400">Try searching by mobile number, PAN, loan amount, or user ID.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 1. LOANS */}
                  {matchingLoans.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        Loans ({matchingLoans.length})
                      </span>
                      <div className="space-y-1">
                        {matchingLoans.map((l) => (
                          <div
                            key={l.id}
                            onClick={() => {
                              setIsOpen(false);
                              if (onSelectLoan) onSelectLoan(l);
                            }}
                            className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-2xl flex items-center justify-between cursor-pointer transition border border-gray-100 dark:border-gray-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-blue-600">{l.id}</span>
                                <span className="font-bold text-xs text-gray-900 dark:text-white">{l.client}</span>
                                <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-extrabold px-1.5 py-0.5 rounded">
                                  {l.type}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Bank: {l.bank} | Amount: ₹{parseFloat(l.amount || "0").toLocaleString("en-IN")} | Status: <strong className="text-emerald-600">{l.status}</strong>
                              </p>
                            </div>
                            <Eye className="w-4 h-4 text-blue-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. STAFF / EMPLOYEES */}
                  {matchingEmployees.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        Staff Officers ({matchingEmployees.length})
                      </span>
                      <div className="space-y-1">
                        {matchingEmployees.map((e) => (
                          <div
                            key={e.id}
                            onClick={() => {
                              setIsOpen(false);
                              onSelectUser({ id: e.id, type: "staff" });
                            }}
                            className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-2xl flex items-center justify-between cursor-pointer transition border border-gray-100 dark:border-gray-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-purple-600">{e.id}</span>
                                <span className="font-bold text-xs text-gray-900 dark:text-white">{e.name}</span>
                                <span className="text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-extrabold px-1.5 py-0.5 rounded">
                                  {e.role} ({e.department})
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Mobile: {e.mobile} | KYC: <strong className="text-emerald-600">{e.kycStatus || "Approved"}</strong>
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-purple-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. CLIENTS */}
                  {matchingClients.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        Clients ({matchingClients.length})
                      </span>
                      <div className="space-y-1">
                        {matchingClients.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => {
                              setIsOpen(false);
                              if (onSelectClient) onSelectClient(c);
                            }}
                            className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-2xl flex items-center justify-between cursor-pointer transition border border-gray-100 dark:border-gray-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-emerald-600">{c.id}</span>
                                <span className="font-bold text-xs text-gray-900 dark:text-white">{c.name}</span>
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-extrabold px-1.5 py-0.5 rounded">
                                  {c.loanType}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Mobile: {c.mobile} | PAN: {c.pan} | City: {c.city}
                              </p>
                            </div>
                            <Eye className="w-4 h-4 text-emerald-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. DSAs */}
                  {matchingDsas.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        DSA Partners ({matchingDsas.length})
                      </span>
                      <div className="space-y-1">
                        {matchingDsas.map((d) => (
                          <div
                            key={d.dsaId}
                            onClick={() => {
                              setIsOpen(false);
                              onSelectUser({ id: d.dsaId, type: "dsa" });
                            }}
                            className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-2xl flex items-center justify-between cursor-pointer transition border border-gray-100 dark:border-gray-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-amber-600">{d.dsaId}</span>
                                <span className="font-bold text-xs text-gray-900 dark:text-white">{d.name}</span>
                                <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-extrabold px-1.5 py-0.5 rounded">
                                  Comm: {d.commissionRate}%
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Mobile: {d.mobile} | City: {d.city || "N/A"} | KYC: <strong className="text-emerald-600">{d.kycStatus}</strong>
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-amber-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 5. BRANCHES */}
                  {matchingBranches.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        Branches ({matchingBranches.length})
                      </span>
                      <div className="space-y-1">
                        {matchingBranches.map((b) => (
                          <div
                            key={b.id}
                            onClick={() => {
                              setIsOpen(false);
                              onSelectUser({ id: b.id, type: "branch" });
                            }}
                            className="p-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-2xl flex items-center justify-between cursor-pointer transition border border-gray-100 dark:border-gray-800"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-indigo-600">{b.id}</span>
                                <span className="font-bold text-xs text-gray-900 dark:text-white">{b.name}</span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Manager: {b.head} | Mobile: {b.mobile}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-indigo-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
