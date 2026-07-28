import React, { useState } from "react";
import { UserCheck, UploadCloud, ShieldCheck, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";
import { DbState } from "../types";

interface KycVerificationPanelProps {
  currentUser: any;
  currentRole: string;
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  onUpdateCurrentUser: (updatedUser: any) => void;
}

export default function KycVerificationPanel({
  currentUser,
  currentRole,
  dbState,
  onUpdateDb,
  onUpdateCurrentUser,
}: KycVerificationPanelProps) {
  const [loading, setLoading] = useState(false);
  const [aadharData, setAadharData] = useState(currentUser.documents?.aadhaar || currentUser.documents?.aadhar || "");
  const [panData, setPanData] = useState(currentUser.documents?.pan || "");
  const [passbookData, setPassbookData] = useState(currentUser.documents?.passbook || "");
  const [educationData, setEducationData] = useState(currentUser.documents?.education || "");
  const [successMsg, setSuccessMsg] = useState("");

  const kycStatus = currentUser.kycStatus || "Pending";

  const handleFileUpload = (type: "aadhar" | "pan" | "passbook" | "education", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (type === "aadhar") setAadharData(dataUrl);
      if (type === "pan") setPanData(dataUrl);
      if (type === "passbook") setPassbookData(dataUrl);
      if (type === "education") setEducationData(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitKyc = (e: React.FormEvent) => {
    e.preventDefault();
    
    // For Staff and DSA, all four documents are strictly mandatory
    if (currentRole === "staff" || currentRole === "dsa") {
      if (!aadharData || !panData || !educationData || !passbookData) {
        alert("Please upload all four documents (Aadhaar, PAN, Education Proof, and Bank Passbook) for KYC verification!");
        return;
      }
    } else {
      // For branch / others
      if (!aadharData || !panData) {
        alert("Please upload both Aadhaar and PAN Card copy for KYC verification!");
        return;
      }
    }

    setLoading(true);

    // Prepare updated documents
    const updatedDocs = {
      aadhaar: aadharData,
      pan: panData,
      passbook: passbookData,
      education: educationData,
    };

    const newKycStatus = "Submitted / Under Review";

    let updatedDb = { ...dbState };
    let updatedUser = { ...currentUser, kycStatus: newKycStatus, documents: updatedDocs };

    if (currentRole === "staff") {
      updatedDb.employees = (dbState.employees || []).map((emp) =>
        emp.id === currentUser.id ? { ...emp, kycStatus: newKycStatus, documents: updatedDocs } : emp
      );
    } else if (currentRole === "dsa") {
      updatedDb.dsas = (dbState.dsas || []).map((d) =>
        d.dsaId === currentUser.dsaId ? { ...d, kycStatus: newKycStatus, documents: updatedDocs } : d
      );
    } else if (currentRole === "branch") {
      updatedDb.branches = (dbState.branches || []).map((b) =>
        b.id === currentUser.id ? { ...b, kycStatus: newKycStatus, documents: updatedDocs } : b
      );
    }

    // Add activity notification
    const newNotif = {
      id: "NOTIF" + Date.now(),
      title: `${currentRole.toUpperCase()} KYC Verification Submitted`,
      message: `Partner ID ${currentUser.id || currentUser.dsaId} (${currentUser.name}) submitted documents for administrative review.`,
      time: new Date().toLocaleString("en-IN"),
    };
    updatedDb.notifications = [newNotif, ...(dbState.notifications || [])];

    onUpdateDb(updatedDb);
    onUpdateCurrentUser(updatedUser);
    setSuccessMsg("KYC documents uploaded successfully! Sent to Admin for review.");
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
        <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white flex items-center gap-2">
          <UserCheck className="w-8 h-8 text-blue-600" />
          KYC Compliance Verification
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Submit secure identity proof files to verify your business credentials.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-400 rounded-xl p-4 flex items-start gap-2 text-sm font-semibold">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* KYC Status Banner */}
      <div
        className={`p-5 rounded-2xl border ${
          kycStatus === "Approved"
            ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900"
            : kycStatus === "Submitted / Under Review"
            ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900"
            : kycStatus === "Rejected"
            ? "bg-rose-50 border-rose-200 text-rose-850 dark:bg-rose-950/20 dark:border-rose-900"
            : "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900"
        }`}
      >
        <div className="flex gap-4 items-center">
          <div className="p-3 rounded-xl bg-white dark:bg-gray-900 shadow-sm shrink-0">
            {kycStatus === "Approved" ? (
              <ShieldCheck className="w-8 h-8 text-emerald-600" />
            ) : (
              <AlertTriangle className={`w-8 h-8 ${kycStatus === "Submitted / Under Review" ? "text-amber-500" : kycStatus === "Rejected" ? "text-rose-500" : "text-blue-500"}`} />
            )}
          </div>
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider block">Verification status</span>
            <h3 className="font-display font-bold text-xl uppercase tracking-wide mt-0.5">{kycStatus}</h3>
            <p className="text-sm mt-1 opacity-90">
              {kycStatus === "Approved"
                ? "Your credentials are fully verified. All loan operations and partner privileges are active."
                : kycStatus === "Submitted / Under Review"
                ? "Administrative desk is auditing your details. Average review turnaround is 1-2 business hours."
                : kycStatus === "Rejected"
                ? "Your KYC was rejected due to blurry or invalid documents. Please review and re-upload clear files."
                : "A mandatory one-time identity verification is required on your first login to complete CRM profile integration."}
            </p>
          </div>
        </div>
      </div>

      {/* Upload Form */}
      {kycStatus !== "Approved" && kycStatus !== "Submitted / Under Review" && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg text-gray-800 dark:text-white">Upload Digital ID Documents</h3>
          <p className="text-xs text-rose-500 font-bold">* All 4 documents are mandatory for Staff and DSA partners.</p>
          <form onSubmit={handleSubmitKyc} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Aadhaar Card */}
              <div className="border border-dashed border-gray-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-gray-50/50 dark:bg-gray-950/50">
                <UploadCloud className="w-8 h-8 text-blue-500" />
                <div>
                  <span className="text-xs font-bold block text-gray-700 dark:text-gray-300">Aadhaar Card Front & Back (PDF/Image)</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Max size 2MB. Ensure Aadhaar number is legible.</p>
                </div>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => handleFileUpload("aadhar", e)}
                  className="text-xs text-gray-500 cursor-pointer file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-50 file:text-blue-600"
                />
                {aadharData && (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ✓ Document Attached
                  </span>
                )}
              </div>

              {/* PAN Card */}
              <div className="border border-dashed border-gray-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-gray-50/50 dark:bg-gray-950/50">
                <UploadCloud className="w-8 h-8 text-blue-500" />
                <div>
                  <span className="text-xs font-bold block text-gray-700 dark:text-gray-300">PAN Card Front Side (Image)</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Must match the registered name in profile.</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload("pan", e)}
                  className="text-xs text-gray-500 cursor-pointer file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-50 file:text-blue-600"
                />
                {panData && (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ✓ Document Attached
                  </span>
                )}
              </div>

              {/* Education Proof */}
              <div className="border border-dashed border-gray-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-gray-50/50 dark:bg-gray-950/50">
                <UploadCloud className="w-8 h-8 text-blue-500" />
                <div>
                  <span className="text-xs font-bold block text-gray-700 dark:text-gray-300">Education Proof (Graduation/12th Certificate)</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Upload scanned copy or digital mark sheet.</p>
                </div>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => handleFileUpload("education", e)}
                  className="text-xs text-gray-500 cursor-pointer file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-50 file:text-blue-600"
                />
                {educationData && (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ✓ Document Attached
                  </span>
                )}
              </div>

              {/* Bank Passbook */}
              <div className="border border-dashed border-gray-200 dark:border-gray-800 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-gray-50/50 dark:bg-gray-950/50">
                <UploadCloud className="w-8 h-8 text-blue-500" />
                <div>
                  <span className="text-xs font-bold block text-gray-700 dark:text-gray-300">Bank Passbook / Cancelled Cheque (Image)</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Required for processing salary / commission disbursements.</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload("passbook", e)}
                  className="text-xs text-gray-500 cursor-pointer file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-blue-50 file:text-blue-600"
                />
                {passbookData && (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ✓ Document Attached
                  </span>
                )}
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              SUBMIT DOCUMENTS FOR VERIFICATION
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
