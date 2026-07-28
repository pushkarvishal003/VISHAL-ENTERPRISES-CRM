import React, { useState } from "react";
import { Users, FileText, CheckCircle, Clock, ShieldAlert, UserPlus, Wallet, Sparkles, Eye, Link2, Share2, Copy, Check, PlusCircle } from "lucide-react";
import { DbState, DSA } from "../types";
import UserDetailsModal from "./UserDetailsModal";
import ReferralLeadModal from "./ReferralLeadModal";

interface DSAPartnerPanelProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser: any;
  currentRole: string;
}

export default function DSAPartnerPanel({ dbState, onUpdateDb, currentUser, currentRole }: DSAPartnerPanelProps) {
  const isDsa = currentRole === "dsa";
  const [selectedDsaModalId, setSelectedDsaModalId] = useState<string | null>(null);

  // Referral State
  const [copiedLink, setCopiedLink] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);

  // Sub-DSA form state
  const [subDsaName, setSubDsaName] = useState("");
  const [subDsaMobile, setSubDsaMobile] = useState("");
  const [subDsaEmail, setSubDsaEmail] = useState("");
  const [showSubDsaForm, setShowSubDsaForm] = useState(false);

  // Admin Create DSA Partner Form State
  const [adminDsaName, setAdminDsaName] = useState("");
  const [adminDsaMobile, setAdminDsaMobile] = useState("");
  const [adminDsaEmail, setAdminDsaEmail] = useState("");
  const [adminDsaUserId, setAdminDsaUserId] = useState("");
  const [adminDsaPassword, setAdminDsaPassword] = useState("");
  const [adminDsaComm, setAdminDsaComm] = useState("2.5");
  const [adminCustomDsaId, setAdminCustomDsaId] = useState("");
  const [showAdminDsaForm, setShowAdminDsaForm] = useState(false);

  // Edit DSA Modal state
  const [editingDsa, setEditingDsa] = useState<DSA | null>(null);
  const [editDsaName, setEditDsaName] = useState("");
  const [editDsaMobile, setEditDsaMobile] = useState("");
  const [editDsaEmail, setEditDsaEmail] = useState("");
  const [editDsaUserId, setEditDsaUserId] = useState("");
  const [editDsaPassword, setEditDsaPassword] = useState("");
  const [editDsaComm, setEditDsaComm] = useState("2.5");
  const [editDsaCity, setEditDsaCity] = useState("");
  const [editDsaStatus, setEditDsaStatus] = useState<"Active" | "Blocked" | "Pending" | "Approved" | "Rejected">("Active");

  const handleOpenEditDsa = (dsa: DSA) => {
    setEditingDsa(dsa);
    setEditDsaName(dsa.name);
    setEditDsaMobile(dsa.mobile);
    setEditDsaEmail(dsa.email || "");
    setEditDsaUserId(dsa.userId);
    setEditDsaPassword(dsa.password || "");
    setEditDsaComm(dsa.commissionRate || "2.5");
    setEditDsaCity(dsa.city || "");
    setEditDsaStatus(dsa.blocked ? "Blocked" : (dsa.kycStatus === "Approved" ? "Active" : (dsa.status || "Pending")));
  };

  const handleSaveEditDsa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDsa) return;

    const isBlocked = editDsaStatus === "Blocked";
    const updatedDsas = dbState.dsas.map((d) => {
      if (d.dsaId === editingDsa.dsaId) {
        return {
          ...d,
          name: editDsaName.trim(),
          mobile: editDsaMobile.trim(),
          email: editDsaEmail.trim(),
          userId: editDsaUserId.trim(),
          password: editDsaPassword.trim(),
          commissionRate: editDsaComm,
          city: editDsaCity.trim(),
          blocked: isBlocked,
          status: editDsaStatus,
          kycStatus: editDsaStatus === "Approved" ? ("Approved" as const) : (editDsaStatus === "Rejected" ? ("Rejected" as const) : d.kycStatus)
        };
      }
      return d;
    });

    onUpdateDb({ ...dbState, dsas: updatedDsas });
    alert(`DSA Partner ${editDsaName} profile & status updated successfully!`);
    setEditingDsa(null);
  };

  const handleToggleBlockDsa = (dsaId: string) => {
    const dsa = dbState.dsas.find(d => d.dsaId === dsaId);
    if (!dsa) return;

    const nextBlocked = !dsa.blocked;
    const updatedDsas = dbState.dsas.map((d) => {
      if (d.dsaId === dsaId) {
        return {
          ...d,
          blocked: nextBlocked,
          status: nextBlocked ? ("Blocked" as const) : ("Active" as const)
        };
      }
      return d;
    });

    onUpdateDb({ ...dbState, dsas: updatedDsas });
    alert(`DSA Partner ${dsa.name} is now ${nextBlocked ? "Blocked" : "Unblocked / Active"}`);
  };

  const handleDeleteDsa = (dsaId: string) => {
    const dsa = dbState.dsas.find(d => d.dsaId === dsaId);
    if (!dsa) return;

    if (confirm(`Are you sure you want to permanently delete DSA Partner ${dsa.name} [${dsaId}]?`)) {
      const filtered = dbState.dsas.filter(d => d.dsaId !== dsaId);
      onUpdateDb({ ...dbState, dsas: filtered });
      alert(`DSA Partner ${dsa.name} deleted successfully.`);
    }
  };

  const handleAdminCreateDsa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminDsaName.trim() || !adminDsaMobile.trim() || !adminDsaUserId.trim() || !adminDsaPassword.trim()) {
      alert("Name, Mobile, User ID, and Password are required!");
      return;
    }

    const cleanMobile = adminDsaMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      alert("Please enter a valid 10-digit mobile number!");
      return;
    }

    const genId = adminCustomDsaId.trim() !== "" ? adminCustomDsaId.trim() : ("DSA" + Math.floor(1000 + Math.random() * 9000));
    if (dbState.dsas.some(d => d.dsaId === genId)) {
      alert(`DSA Partner ID ${genId} already exists! Please enter a unique ID.`);
      return;
    }

    const newDsa: DSA = {
      dsaId: genId,
      name: adminDsaName.trim(),
      mobile: cleanMobile,
      email: adminDsaEmail.trim(),
      userId: adminDsaUserId.trim(),
      password: adminDsaPassword.trim(),
      kycStatus: "Pending",
      commissionRate: adminDsaComm || "2.5",
      documents: {},
      subDsas: []
    };

    const updatedDsas = [...dbState.dsas, newDsa];
    const newDsaSrvReq = {
      id: `SRV_DSA_${Date.now()}`,
      type: "DSA Registration" as const,
      requesterType: "dsa" as const,
      requesterId: newDsa.dsaId,
      requesterName: `${newDsa.name} (${newDsa.contactPerson || newDsa.name})`,
      mobile: newDsa.mobile,
      email: newDsa.email || "",
      city: newDsa.city || "",
      title: `New DSA Partner ID Registration: ${newDsa.name} [${newDsa.dsaId}]`,
      description: `New DSA Partner ID registered. Contact: ${newDsa.contactPerson || newDsa.name}, Mobile: ${newDsa.mobile}, User ID: ${newDsa.userId}. Commission Rate: ${newDsa.commissionRate}%. Pending Admin Review & KYC Approval.`,
      status: "Pending" as const,
      createdAt: new Date().toLocaleString("en-IN")
    };
    const updatedServiceRequests = [newDsaSrvReq, ...(dbState.serviceRequests || [])];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "DSA Partner ID Created",
        message: `New DSA Partner ${newDsa.name} provisioned under ID ${newDsa.dsaId}.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];

    onUpdateDb({ ...dbState, dsas: updatedDsas, serviceRequests: updatedServiceRequests, notifications: updatedNotifications });
    alert(`DSA Partner ID Created Successfully: ${genId}. Credentials are live!`);

    setAdminDsaName("");
    setAdminDsaMobile("");
    setAdminDsaEmail("");
    setAdminDsaUserId("");
    setAdminDsaPassword("");
    setAdminCustomDsaId("");
    setShowAdminDsaForm(false);
  };

  // KYC form states for DSA
  const [dsaAadhaar, setDsaAadhaar] = useState("");
  const [dsaPan, setDsaPan] = useState("");
  const [dsaPassbook, setDsaPassbook] = useState("");
  const [dsaEdu, setDsaEdu] = useState("");

  const handleKycDocUpload = (type: "aadhar" | "pan" | "passbook" | "education", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const updatedDsas = dbState.dsas.map(d => {
        if (d.dsaId === currentUser.dsaId) {
          const docs = d.documents || {};
          return {
            ...d,
            kycStatus: "Submitted / Under Review" as const,
            documents: {
              ...docs,
              [type]: event.target?.result as string
            }
          };
        }
        return d;
      });
      onUpdateDb({ ...dbState, dsas: updatedDsas });
      alert(`${type.toUpperCase()} uploaded successfully! KYC set to Under Review.`);
    };
    reader.readAsDataURL(file);
  };

  const handleRegisterSubDsa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subDsaName || !subDsaMobile) {
      alert("Name and Mobile are required!");
      return;
    }

    const subDsaText = `${subDsaName.trim()} (${subDsaMobile.trim()}) - ${subDsaEmail.trim() || "No Email"}`;
    
    const updatedDsas = dbState.dsas.map(d => {
      if (d.dsaId === currentUser.dsaId) {
        const subs = d.subDsas || [];
        return {
          ...d,
          subDsas: [...subs, subDsaText]
        };
      }
      return d;
    });

    onUpdateDb({ ...dbState, dsas: updatedDsas });
    alert("Sub-DSA partner successfully added to your referral tree!");
    setSubDsaName("");
    setSubDsaMobile("");
    setSubDsaEmail("");
    setShowSubDsaForm(false);
  };

  const handleApproveDsaKyc = (dsaId: string) => {
    const updatedDsas = dbState.dsas.map(d => {
      if (d.dsaId === dsaId) {
        return { ...d, kycStatus: "Approved" as const };
      }
      return d;
    });
    onUpdateDb({ ...dbState, dsas: updatedDsas });
    alert(`DSA Partner KYC approved successfully! ID: ${dsaId}`);
  };

  // Calculate dynamic wallet commission (e.g. 2% or DSA rate of all disbursed and closed files)
  const calculateDetailedBrokerage = () => {
    if (!isDsa || !currentUser) return { closed: 0, disbursed: 0, total: 0 };
    const dsaRecord = dbState.dsas.find(d => d.dsaId === currentUser.dsaId);
    if (!dsaRecord) return { closed: 0, disbursed: 0, total: 0 };

    const rate = parseFloat(dsaRecord.commissionRate || "2");
    
    // Closed loans commission
    const closedLoans = dbState.loans.filter(
      l => l.focusEmpId === currentUser.dsaId && l.status === "Closed"
    );
    const closedTotal = closedLoans.reduce((sum, curr) => sum + parseFloat(curr.amount || "0"), 0);
    const closedCommission = Math.round(closedTotal * (rate / 100));

    // Disbursed loans commission
    const disbursedLoans = dbState.loans.filter(
      l => l.focusEmpId === currentUser.dsaId && l.status === "Disbursed"
    );
    const disbursedTotal = disbursedLoans.reduce((sum, curr) => sum + parseFloat(curr.amount || "0"), 0);
    const disbursedCommission = Math.round(disbursedTotal * (rate / 100));

    return {
      closed: closedCommission,
      disbursed: disbursedCommission,
      total: closedCommission + disbursedCommission
    };
  };

  const brokerageStats = calculateDetailedBrokerage();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-600" />
            DSA Partner Channel
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage brokerage structures, complete KYC validations, and track referral sub-agents.
          </p>
        </div>
      </div>

      {/* DSA Partner View */}
      {isDsa && currentUser && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* KYC Card */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white flex items-center gap-1.5">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              DSA KYC Verification
            </h3>
            
            <div className={`p-4 rounded-xl border text-xs font-semibold ${
              currentUser.kycStatus === "Approved" ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900" :
              currentUser.kycStatus === "Submitted / Under Review" ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900" :
              "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900"
            }`}>
              Verification Status: <strong className="uppercase">{currentUser.kycStatus}</strong>
              <p className="font-normal text-[11px] text-gray-500 mt-1">
                {currentUser.kycStatus === "Approved" ? "Your DSA partner portal is fully active and certified!" : "Please upload required documents to trigger administrative approval."}
              </p>
            </div>

            <div className="space-y-3">
              <div className="field">
                <label className="text-[11px] font-bold text-gray-500 block mb-1">Aadhaar Card Document</label>
                <input
                  type="file"
                  onChange={(e) => handleKycDocUpload("aadhar", e)}
                  className="text-xs text-gray-500 cursor-pointer"
                />
              </div>

              <div className="field">
                <label className="text-[11px] font-bold text-gray-500 block mb-1">PAN Card Document</label>
                <input
                  type="file"
                  onChange={(e) => handleKycDocUpload("pan", e)}
                  className="text-xs text-gray-500 cursor-pointer"
                />
              </div>

              <div className="field">
                <label className="text-[11px] font-bold text-gray-500 block mb-1">Cancelled Passbook / Cheque</label>
                <input
                  type="file"
                  onChange={(e) => handleKycDocUpload("passbook", e)}
                  className="text-xs text-gray-500 cursor-pointer"
                />
              </div>

              <div className="field">
                <label className="text-[11px] font-bold text-gray-500 block mb-1">Educational Certificate</label>
                <input
                  type="file"
                  onChange={(e) => handleKycDocUpload("education", e)}
                  className="text-xs text-gray-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Brokerage & Sub DSA Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider block">Total Pipeline Brokerage</span>
                  <span className="text-4xl font-display font-extrabold mt-1.5 block text-white">₹{brokerageStats.total.toLocaleString("en-IN")}</span>
                  <span className="text-[11px] text-gray-400 mt-1 block font-semibold">Configured Commission Rate: {currentUser.commissionRate || "2.0"}%</span>
                </div>
                <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                  <Wallet className="w-8 h-8 text-indigo-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Closed Loan Brokerage</span>
                  <p className="text-lg font-bold text-white">₹{brokerageStats.closed.toLocaleString("en-IN")}</p>
                  <span className="text-[9px] text-gray-400 font-medium">Instantly claimable / fully processed</span>
                </div>
                <div className="space-y-1 border-l border-slate-800 pl-4">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">Disbursed Brokerage</span>
                  <p className="text-lg font-bold text-white">₹{brokerageStats.disbursed.toLocaleString("en-IN")}</p>
                  <span className="text-[9px] text-gray-400 font-medium">Pending file closure approvals</span>
                </div>
              </div>
            </div>

            {/* DSA Referral Link Card */}
            <div className="glass-card p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
                    <Link2 className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">
                      Your Official DSA Referral Link
                    </h3>
                    <p className="text-xs text-indigo-200">
                      Share this link with customers or sub-agents. Leads submitted will map directly to your DSA ID ({currentUser.dsaId})!
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/?ref_type=dsa&ref_id=${currentUser.dsaId}`}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono outline-none"
                />
                
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/?ref_type=dsa&ref_id=${currentUser.dsaId}`);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 3000);
                  }}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  {copiedLink ? "Copied!" : "Copy Link"}
                </button>

                <button
                  onClick={() => setShowReferralModal(true)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  Refer Lead
                </button>
              </div>

              {/* Referred Customer Leads List */}
              <div className="pt-2">
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">Referred Customer Leads</h4>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {dbState.clients?.filter(c => c.referredByType === "dsa" && (c.referredById === currentUser.dsaId || c.referredById === currentUser.userId)).map(c => (
                    <div key={c.id} className="p-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">{c.name}</span>
                        <span className="text-[11px] text-gray-400">Mob: {c.mobile} | {c.loanType}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {c.referralDate || "Referred"}
                      </span>
                    </div>
                  ))}

                  {(!dbState.clients?.some(c => c.referredByType === "dsa" && (c.referredById === currentUser.dsaId || c.referredById === currentUser.userId))) && (
                    <p className="text-[11px] text-gray-400 italic p-2">No referred customer leads logged yet. Use your link or button above to submit leads!</p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal */}
            {showReferralModal && (
              <ReferralLeadModal
                refType="dsa"
                refId={currentUser.dsaId}
                refName={currentUser.name}
                dbState={dbState}
                onUpdateDb={onUpdateDb}
                onClose={() => setShowReferralModal(false)}
              />
            )}

            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white">Referral Sub-DSA Tree</h3>
                <button
                  onClick={() => setShowSubDsaForm(!showSubDsaForm)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Sub DSA
                </button>
              </div>

              {showSubDsaForm && (
                <form onSubmit={handleRegisterSubDsa} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
                  <h4 className="text-xs font-bold text-blue-600 uppercase">Sub-DSA Registration Form</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Agent Name"
                      value={subDsaName}
                      onChange={(e) => setSubDsaName(e.target.value)}
                      className="text-xs border p-2 bg-transparent rounded-lg"
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Mobile"
                      value={subDsaMobile}
                      onChange={(e) => setSubDsaMobile(e.target.value.replace(/\D/g, ""))}
                      className="text-xs border p-2 bg-transparent rounded-lg"
                      required
                    />
                    <input
                      type="email"
                      placeholder="Email (Optional)"
                      value={subDsaEmail}
                      onChange={(e) => setSubDsaEmail(e.target.value)}
                      className="text-xs border p-2 bg-transparent rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs transition cursor-pointer"
                  >
                    Add to Referral Tree
                  </button>
                </form>
              )}

              {/* Sub-DSA list */}
              <div className="space-y-2">
                {currentUser.subDsas?.map((s: string, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-950 border rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300">
                    <span>{s}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">Active</span>
                  </div>
                ))}
                {(!currentUser.subDsas || currentUser.subDsas.length === 0) && (
                  <div className="text-xs text-gray-400 italic">No sub-DSA agents registered under your tree yet.</div>
                )}
              </div>
            </div>

            {/* DSA Commission Ledger for Disbursed & Closed Files */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-base text-gray-800 dark:text-white flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-600" />
                    DSA Earned Commission & Disbursed Loan Ledger
                  </h3>
                  <p className="text-xs text-gray-500">Track files, uploaded bank receipts, and calculated commission payouts for your DSA ID.</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Loan ID</th>
                      <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Customer</th>
                      <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Bank & Amount</th>
                      <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Status</th>
                      <th className="p-2.5 text-left font-bold text-gray-500 uppercase">Upload Proofs</th>
                      <th className="p-2.5 text-right font-bold text-gray-500 uppercase">DSA Commission</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {dbState.loans
                      .filter(l => l.focusEmpId === currentUser.dsaId || dbState.dsas.some(d => d.dsaId === currentUser.dsaId))
                      .map((l) => {
                        const rate = parseFloat(currentUser.commissionRate || "2.5");
                        const numAmount = parseFloat(l.amount || "0");
                        const commAmt = l.dsaCommissionAmount
                          ? parseFloat(l.dsaCommissionAmount)
                          : Math.round((numAmount * rate) / 100);

                        return (
                          <tr key={l.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/40">
                            <td className="p-2.5 font-mono font-bold text-blue-600">{l.id}</td>
                            <td className="p-2.5 font-semibold text-gray-800 dark:text-white">{l.client}</td>
                            <td className="p-2.5">
                              <span className="font-bold text-gray-700 dark:text-gray-300 block">{l.bank}</span>
                              <span className="font-mono text-gray-500">₹{numAmount.toLocaleString("en-IN")}</span>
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
                            <td className="p-2.5 space-y-1 text-[10px]">
                              {l.disbursedLoanReceiptName || l.loanReceiptName ? (
                                <span className="text-emerald-600 font-bold block">✓ Loan Receipt Uploaded</span>
                              ) : (
                                <span className="text-gray-400 block">Pending Loan Receipt</span>
                              )}
                              {l.processingPaymentReceiptName ? (
                                <span className="text-emerald-600 font-bold block">✓ Payment Screenshot Uploaded</span>
                              ) : (
                                <span className="text-gray-400 block">Pending Payment Screenshot</span>
                              )}
                            </td>
                            <td className="p-2.5 text-right font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                              ₹{commAmt.toLocaleString("en-IN")}
                              <span className="block text-[9px] font-sans font-bold text-gray-400 uppercase">
                                ({rate}%)
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    {dbState.loans.filter(l => l.focusEmpId === currentUser.dsaId).length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-gray-400 italic">No loan applications filed under your DSA ID yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin DSA Partner Management View */}
      {(currentRole === "admin" || currentRole === "branch") && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white">Registered DSA Partners</h3>
            <button
              onClick={() => setShowAdminDsaForm(!showAdminDsaForm)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow"
            >
              <UserPlus className="w-4 h-4" />
              {showAdminDsaForm ? "Close Form" : "+ Create DSA Partner ID"}
            </button>
          </div>

          {showAdminDsaForm && (
            <div className="glass-card p-6 space-y-4 border border-blue-200 dark:border-blue-900">
              <h4 className="font-display font-bold text-sm text-blue-600 dark:text-blue-400 uppercase">Provision New DSA Partner ID</h4>
              <form onSubmit={handleAdminCreateDsa} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">DSA Partner Legal Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Amit Verma"
                      value={adminDsaName}
                      onChange={(e) => setAdminDsaName(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                      required
                    />
                  </div>

                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Mobile Contact</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9811122233"
                      maxLength={10}
                      value={adminDsaMobile}
                      onChange={(e) => setAdminDsaMobile(e.target.value.replace(/\D/g, ""))}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                      required
                    />
                  </div>

                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. amit@dsa.com"
                      value={adminDsaEmail}
                      onChange={(e) => setAdminDsaEmail(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                    />
                  </div>

                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Commission Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 2.5"
                      value={adminDsaComm}
                      onChange={(e) => setAdminDsaComm(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                      required
                    />
                  </div>

                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Login User ID</label>
                    <input
                      type="text"
                      placeholder="e.g. amitdsa"
                      value={adminDsaUserId}
                      onChange={(e) => setAdminDsaUserId(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                      required
                    />
                  </div>

                  <div className="field">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Login Password</label>
                    <input
                      type="password"
                      placeholder="Password"
                      value={adminDsaPassword}
                      onChange={(e) => setAdminDsaPassword(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                      required
                    />
                  </div>

                  <div className="field lg:col-span-3">
                    <label className="text-xs font-bold text-gray-500 block mb-1">Custom DSA ID (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. DSA202 (Leave blank to auto-generate)"
                      value={adminCustomDsaId}
                      onChange={(e) => setAdminCustomDsaId(e.target.value)}
                      className="w-full text-xs border p-2.5 rounded-xl bg-transparent outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer"
                >
                  Publish & Create DSA Partner ID
                </button>
              </form>
            </div>
          )}

          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-850">
                  <tr>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">DSA ID</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Name Details</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Mobile / Email</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Payout commission</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">KYC Status</th>
                    <th className="p-3 text-left font-display font-semibold text-gray-500 uppercase text-xs tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {dbState.dsas.map((d, i) => (
                    <tr key={d.dsaId} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition">
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedDsaModalId(d.dsaId)}
                          className="font-mono font-extrabold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          {d.dsaId}
                        </button>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedDsaModalId(d.dsaId)}
                          className="font-semibold text-gray-800 dark:text-white hover:text-blue-600 text-left cursor-pointer"
                        >
                          {d.name}
                        </button>
                        <span className="block text-[10px] text-gray-400 font-mono">User: {d.userId}</span>
                      </td>
                      <td className="p-3 text-xs text-gray-500">{d.mobile} | {d.email || "No Email"}</td>
                      <td className="p-3 font-semibold font-mono text-blue-600">{d.commissionRate}%</td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase w-fit ${
                            d.blocked ? "bg-rose-100 text-rose-800 border border-rose-300" :
                            d.kycStatus === "Approved" ? "bg-emerald-100 text-emerald-800 border border-emerald-300" :
                            "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}>
                            {d.blocked ? "BLOCKED" : (d.status || d.kycStatus)}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => setSelectedDsaModalId(d.dsaId)}
                            className="px-2 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title="View Full Profile, KYC & Loans"
                          >
                            <Eye className="w-3 h-3" /> Details
                          </button>
                          <button
                            onClick={() => handleOpenEditDsa(d)}
                            className="px-2 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 hover:bg-amber-100 rounded-lg text-[10px] font-bold transition cursor-pointer"
                            title="Edit DSA Details & Status"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleBlockDsa(d.dsaId)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              d.blocked ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-amber-600 hover:bg-amber-700 text-white"
                            }`}
                            title={d.blocked ? "Unblock DSA Partner" : "Block DSA Partner"}
                          >
                            {d.blocked ? "Unblock" : "Block"}
                          </button>
                          <button
                            onClick={() => handleDeleteDsa(d.dsaId)}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold transition cursor-pointer"
                            title="Delete DSA Partner"
                          >
                            Delete
                          </button>
                          {d.kycStatus !== "Approved" && (
                            <button
                              onClick={() => handleApproveDsaKyc(d.dsaId)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold uppercase transition cursor-pointer"
                            >
                              Approve KYC
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {dbState.dsas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-400">No DSA partners registered yet. Click "+ Create DSA Partner ID" above to add one.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit DSA Modal */}
      {editingDsa && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-display font-extrabold text-base text-gray-900 dark:text-white">
                Edit DSA Partner Profile & Status
              </h3>
              <button
                onClick={() => setEditingDsa(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditDsa} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">DSA Partner Name</label>
                  <input
                    type="text"
                    required
                    value={editDsaName}
                    onChange={(e) => setEditDsaName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={editDsaMobile}
                    onChange={(e) => setEditDsaMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">Email ID</label>
                  <input
                    type="email"
                    value={editDsaEmail}
                    onChange={(e) => setEditDsaEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">Commission Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={editDsaComm}
                    onChange={(e) => setEditDsaComm(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">Login User ID</label>
                  <input
                    type="text"
                    required
                    value={editDsaUserId}
                    onChange={(e) => setEditDsaUserId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-1">Password</label>
                  <input
                    type="text"
                    required
                    value={editDsaPassword}
                    onChange={(e) => setEditDsaPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-semibold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 block mb-1">Account & KYC Status</label>
                <select
                  value={editDsaStatus}
                  onChange={(e) => setEditDsaStatus(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950 font-bold outline-none"
                >
                  <option value="Active">Active (Normal)</option>
                  <option value="Approved">Approved (KYC Verified)</option>
                  <option value="Pending">Pending KYC</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Blocked">Blocked (Login Denied)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setEditingDsa(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DSA User Details Inspection Modal */}
      {selectedDsaModalId && (
        <UserDetailsModal
          userType="dsa"
          userId={selectedDsaModalId}
          dbState={dbState}
          onClose={() => setSelectedDsaModalId(null)}
          onUpdateDb={onUpdateDb}
          currentRole={currentRole}
        />
      )}
    </div>
  );
}
