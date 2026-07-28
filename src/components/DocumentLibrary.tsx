import React, { useState } from "react";
import {
  FileText,
  Download,
  Search,
  UploadCloud,
  Trash2,
  CheckCircle2,
  Building2,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  FileCheck,
  Sparkles
} from "lucide-react";
import { DbState, BankDocumentItem } from "../types";
import { bankNbfcList, loanTypes, BankNbfc } from "../data/banks";
import { generateBankDocumentPdf } from "../utils/pdfGenerator";

interface DocumentLibraryProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser: any;
  currentRole: string;
}

export default function DocumentLibrary({
  dbState,
  onUpdateDb,
  currentUser,
  currentRole
}: DocumentLibraryProps) {
  const [activeTab, setActiveTab] = useState<"checklists" | "uploads">("checklists");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "Bank" | "NBFC">("ALL");
  const [selectedLoanType, setSelectedLoanType] = useState<string>("Personal Loan");
  const [searchQuery, setSearchQuery] = useState("");

  // Admin Custom Document Upload State
  const [uploadBankName, setUploadBankName] = useState("All Banks & NBFCs");
  const [uploadCategory, setUploadCategory] = useState("General Policy / Agreement");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadNotes, setUploadNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<{ name: string; data: string } | null>(null);

  const isAdmin = currentRole === "admin";

  // Inline Bank Upload Modal State
  const [inlineUploadBank, setInlineUploadBank] = useState<BankNbfc | null>(null);
  const [inlineTitle, setInlineTitle] = useState("");
  const [inlineCategory, setInlineCategory] = useState("Bank Document Checklist");
  const [inlineNotes, setInlineNotes] = useState("");
  const [inlineFile, setInlineFile] = useState<{ name: string; data: string } | null>(null);

  const handleInlineFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("File size exceeds 15MB limit. Please attach a smaller PDF or image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setInlineFile({
        name: file.name,
        data: event.target?.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveInlineDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert("Only Admin has permission to upload official bank documents!");
      return;
    }

    if (!inlineUploadBank || !inlineTitle.trim() || !inlineFile) {
      alert("Please provide a Document Title and attach a PDF document file.");
      return;
    }

    const newDoc: BankDocumentItem = {
      id: "DOC_" + Date.now(),
      bankName: inlineUploadBank.name,
      category: inlineCategory,
      title: inlineTitle.trim(),
      fileName: inlineFile.name,
      fileData: inlineFile.data,
      uploadedBy: currentUser?.name || "Admin",
      date: new Date().toLocaleDateString("en-IN"),
      notes: inlineNotes.trim()
    };

    const updatedBankDocs = [...(dbState.bankDocuments || []), newDoc];
    const updatedNotifications = [
      {
        id: "NOTIF_DOC_" + Date.now(),
        title: `New Official ${inlineUploadBank.code} Document Uploaded`,
        message: `Admin uploaded official document '${newDoc.title}' for ${inlineUploadBank.name}. Available for all Staff, DSA & Branch IDs.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({
      ...dbState,
      bankDocuments: updatedBankDocs,
      notifications: updatedNotifications
    });

    alert(`Document successfully uploaded for ${inlineUploadBank.name}! Available for all Staff, DSA & Branch IDs.`);

    // Reset Form & Close Modal
    setInlineUploadBank(null);
    setInlineTitle("");
    setInlineNotes("");
    setInlineFile(null);
  };

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("File size exceeds 15MB limit. Please attach a smaller PDF or image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedFile({
        name: file.name,
        data: event.target?.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveUploadedDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert("Only Admin has permission to upload official bank documents!");
      return;
    }

    if (!uploadTitle.trim() || !selectedFile) {
      alert("Please provide a Title and attach a PDF document file.");
      return;
    }

    const newDoc: BankDocumentItem = {
      id: "DOC" + Date.now(),
      bankName: uploadBankName,
      category: uploadCategory,
      title: uploadTitle.trim(),
      fileName: selectedFile.name,
      fileData: selectedFile.data,
      uploadedBy: currentUser?.name || currentRole.toUpperCase(),
      date: new Date().toLocaleDateString("en-IN"),
      notes: uploadNotes.trim()
    };

    const updatedBankDocs = [...(dbState.bankDocuments || []), newDoc];
    const updatedNotifications = [
      {
        id: "NOTIF_DOC_" + Date.now(),
        title: "New Official Bank Document Uploaded",
        message: `Admin uploaded official document '${newDoc.title}' for ${newDoc.bankName}. Available for all Staff, DSA & Branch IDs.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];

    onUpdateDb({
      ...dbState,
      bankDocuments: updatedBankDocs,
      notifications: updatedNotifications
    });

    alert("Document uploaded successfully! Saved permanently for all Staff, DSA, and Branch IDs.");

    // Reset Form
    setUploadTitle("");
    setUploadNotes("");
    setSelectedFile(null);
  };

  const handleDeleteUploadedDocument = (docId: string) => {
    if (!isAdmin) {
      alert("Only Admin has permission to delete official bank documents!");
      return;
    }

    if (confirm("Are you sure you want to delete this official document permanently?")) {
      const updatedDocs = (dbState.bankDocuments || []).filter(d => d.id !== docId);
      onUpdateDb({ ...dbState, bankDocuments: updatedDocs });
    }
  };

  // Filter Banks List
  const filteredBanks = bankNbfcList.filter((b) => {
    const matchesType = typeFilter === "ALL" || b.type === typeFilter;
    const matchesQuery =
      !searchQuery.trim() ||
      b.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      b.type.toLowerCase().includes(searchQuery.toLowerCase().trim());
    return matchesType && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-8 h-8 text-blue-600" />
            Bank & NBFC Document Desk & PDF Downloads
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Access official document checklists, bank rules, and downloadable PDF lists for all Banks & NBFCs.
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl self-start md:self-auto border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab("checklists")}
            className={`px-5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
              activeTab === "checklists"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
            }`}
          >
            Bank Checklist PDFs ({bankNbfcList.length})
          </button>
          <button
            onClick={() => setActiveTab("uploads")}
            className={`px-5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "uploads"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            {isAdmin ? "Admin Uploaded Docs" : "Official Published Docs"} ({(dbState.bankDocuments || []).length})
          </button>
        </div>
      </div>

      {/* Checklists & Bank Cards Tab */}
      {activeTab === "checklists" && (
        <div className="space-y-6">
          {/* Controls Bar: Search, Category Filter, Type Filter */}
          <div className="glass-card p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              {/* Type Toggle Pills */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden sm:inline">Channel Type:</span>
                {["ALL", "Bank", "NBFC"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t as any)}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wide transition cursor-pointer ${
                      typeFilter === t
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    {t === "ALL" ? "All Channels" : t === "Bank" ? "Banks (बैंक)" : "NBFCs (एनबीएफसी)"}
                  </button>
                ))}
              </div>

              {/* Loan Category Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loan Product:</span>
                <select
                  value={selectedLoanType}
                  onChange={(e) => setSelectedLoanType(e.target.value)}
                  className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 outline-none"
                >
                  {Object.keys(loanTypes).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Box */}
              <div className="relative w-full lg:w-64">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Bank or NBFC..."
                  className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

            </div>
          </div>

          {/* Cards Grid for Banks & NBFCs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBanks.map((b) => {
              const currentDocs = loanTypes[selectedLoanType] || loanTypes["Personal Loan"];
              const bankUploadedDocs = (dbState.bankDocuments || []).filter(
                (d) => d.bankName === b.name || d.bankName === b.code || d.bankName.includes(b.code)
              );

              return (
                <div
                  key={b.name}
                  className="glass-card p-5 space-y-4 hover:shadow-xl transition-all duration-200 flex flex-col justify-between border-t-4 border-t-blue-600"
                >
                  <div>
                    {/* Header Badge */}
                    <div className="flex items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase text-white bg-gradient-to-r ${b.logoColor || "from-blue-700 to-indigo-800"}`}>
                            {b.code}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                            b.type === "Bank" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300" : "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300"
                          }`}>
                            {b.type}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-gray-900 dark:text-white mt-1.5">{b.name}</h3>
                      </div>

                      <a
                        href={b.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-1 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-900"
                        title="Open official bank application portal"
                      >
                        Portal <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {/* Rates & Terms */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50/80 dark:bg-gray-900/50 p-2.5 rounded-xl mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Interest Rate</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{b.interestRate}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Proc. Charge</span>
                        <span className="font-bold text-gray-800 dark:text-gray-200">{b.processingFee}</span>
                      </div>
                    </div>

                    {/* Custom Admin Uploaded Circulars for this Bank */}
                    {bankUploadedDocs.length > 0 && (
                      <div className="mb-3 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-2.5 rounded-xl space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                          <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
                          Official Bank Circulars ({bankUploadedDocs.length})
                        </span>
                        <div className="space-y-1.5">
                          {bankUploadedDocs.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between text-xs bg-white dark:bg-gray-900 p-2 rounded-lg border border-indigo-100 dark:border-indigo-900">
                              <div className="truncate pr-2">
                                <p className="font-bold text-[11px] text-gray-900 dark:text-gray-100 truncate">{doc.title}</p>
                                <span className="text-[9px] text-gray-400 font-mono block">{doc.category} &bull; {doc.date}</span>
                              </div>
                              <a
                                href={doc.fileData}
                                download={doc.fileName}
                                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold shrink-0 flex items-center gap-1 cursor-pointer transition shadow-sm"
                                title="Download uploaded official document"
                              >
                                <Download className="w-3 h-3" />
                                Download
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Required Documents List Preview */}
                    <div>
                      <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-2">
                        📄 Required Documents ({selectedLoanType}):
                      </span>
                      <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                        {currentDocs.map((doc, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="text-[11px] font-medium leading-tight">{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                    <button
                      onClick={() => generateBankDocumentPdf(b, selectedLoanType, currentDocs, "Vishal Enterprises CRM")}
                      className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-xs tracking-wide transition shadow cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download {b.code} {selectedLoanType} PDF List
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setInlineUploadBank(b);
                          setInlineTitle(`${b.code} Official Policy & Circular`);
                        }}
                        className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-extrabold text-[11px] uppercase tracking-wider transition shadow cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        Upload {b.code} Doc (Admin)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ADMIN UPLOADED DOCUMENTS TAB */}
      {activeTab === "uploads" && (
        <div className="space-y-6">
          {!isAdmin && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 rounded-2xl p-4 flex items-center justify-between text-xs font-semibold gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  <strong>Permissions Notice:</strong> Document Upload, Edit, and Delete actions are strictly reserved for <strong>Admin</strong>. Staff, DSA, and Branch IDs have full view and instant PDF download access for all published official documents.
                </span>
              </div>
            </div>
          )}

          {/* Admin Upload Form */}
          {isAdmin && (
            <div className="glass-card p-6 bg-gradient-to-br from-indigo-900/10 via-slate-900/5 to-purple-900/10 border-indigo-200 dark:border-indigo-900/50">
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Upload Official Bank / NBFC Policy Document PDF (For Staff, DSA & Branch IDs)
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Upload official bank circulars, sanction checklists, or agreements here. All logged-in IDs can view and download these files.
              </p>

              <form onSubmit={handleSaveUploadedDocument} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Target Bank / Channel</label>
                    <select
                      value={uploadBankName}
                      onChange={(e) => setUploadBankName(e.target.value)}
                      className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    >
                      <option value="All Banks & NBFCs">All Banks & NBFCs</option>
                      {bankNbfcList.map(b => (
                        <option key={b.name} value={b.name}>{b.name} ({b.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Document Category</label>
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    >
                      <option value="General Policy / Agreement">General Policy / Agreement</option>
                      <option value="Bank Document Checklist">Bank Document Checklist</option>
                      <option value="Interest Rate & Processing Fee Circular">Interest Rate & Processing Fee Circular</option>
                      <option value="Sanction & Payout Guidelines">Sanction & Payout Guidelines</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Document Title</label>
                    <input
                      type="text"
                      placeholder="e.g. SBI Personal Loan Official Sanction List 2026"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Instructions / Notes for Staff/DSA</label>
                    <input
                      type="text"
                      placeholder="e.g. Ensure 6-month bank statement is attached along with salary slips."
                      value={uploadNotes}
                      onChange={(e) => setUploadNotes(e.target.value)}
                      className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Attach PDF Document / Image File</label>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleCustomFileUpload}
                      className="w-full text-xs text-gray-500 cursor-pointer"
                      required
                    />
                    {selectedFile && (
                      <span className="text-[11px] font-bold text-emerald-600 block mt-1">
                        ✓ Selected File: {selectedFile.name}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs tracking-wide transition shadow cursor-pointer"
                >
                  Publish & Save Document Permanently
                </button>
              </form>
            </div>
          )}

          {/* Uploaded Documents List */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-500" />
              Available Official Bank Documents & Circulars ({(dbState.bankDocuments || []).length})
            </h3>

            {(!dbState.bankDocuments || dbState.bankDocuments.length === 0) ? (
              <div className="glass-card p-12 text-center text-gray-500 space-y-2">
                <FileText className="w-12 h-12 text-gray-300 mx-auto" />
                <p className="font-semibold text-sm">No custom uploaded documents currently available.</p>
                <p className="text-xs text-gray-400">
                  {isAdmin
                    ? "Use the form above to upload official bank PDFs for all Staff, DSA, and Branch IDs."
                    : "Admin will upload custom bank policy circulars here for easy download."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dbState.bankDocuments.map((doc) => (
                  <div key={doc.id} className="glass-card p-5 space-y-3 flex flex-col justify-between border-l-4 border-l-indigo-600">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800 uppercase">
                          {doc.bankName}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">{doc.date}</span>
                      </div>

                      <h4 className="font-bold text-base text-gray-900 dark:text-white mt-2">{doc.title}</h4>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{doc.category}</p>

                      {doc.notes && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 bg-gray-50 dark:bg-gray-900 p-2 rounded-lg italic">
                          "{doc.notes}"
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                      <a
                        href={doc.fileData}
                        download={doc.fileName}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs transition shadow cursor-pointer flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </a>

                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteUploadedDocument(doc.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inline Bank Document Upload Modal for Admin */}
      {inlineUploadBank && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 dark:bg-amber-950 px-2.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                  Admin Bank Document Desk
                </span>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mt-1">
                  Upload Official File: {inlineUploadBank.name}
                </h3>
              </div>
              <button
                onClick={() => setInlineUploadBank(null)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveInlineDocument} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Document Title *
                </label>
                <input
                  type="text"
                  placeholder={`e.g. ${inlineUploadBank.code} Personal Loan Sanction & Policy 2026`}
                  value={inlineTitle}
                  onChange={(e) => setInlineTitle(e.target.value)}
                  className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Document Category
                </label>
                <select
                  value={inlineCategory}
                  onChange={(e) => setInlineCategory(e.target.value)}
                  className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                >
                  <option value="Bank Document Checklist">Bank Document Checklist</option>
                  <option value="Sanction & Payout Guidelines">Sanction & Payout Guidelines</option>
                  <option value="Interest Rate & Fee Circular">Interest Rate & Fee Circular</option>
                  <option value="General Policy / Agreement">General Policy / Agreement</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Notes / Instructions for Staff & DSA
                </label>
                <input
                  type="text"
                  placeholder="e.g. Minimum CIBIL score 720 required. 3 months salary slip required."
                  value={inlineNotes}
                  onChange={(e) => setInlineNotes(e.target.value)}
                  className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Attach Official Document PDF / Image *
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleInlineFileChange}
                  className="w-full text-xs text-gray-500 cursor-pointer"
                  required
                />
                {inlineFile && (
                  <span className="text-[11px] font-bold text-emerald-600 block mt-1">
                    ✓ File Selected: {inlineFile.name}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setInlineUploadBank(null)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-extrabold text-xs uppercase tracking-wider cursor-pointer shadow"
                >
                  Upload & Publish File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
