import React, { useState } from "react";
import { Link2, UserCheck, Send, CheckCircle2, ShieldCheck, X, FileText, AlertCircle } from "lucide-react";
import { DbState, Client, Loan } from "../types";

interface ReferralLeadModalProps {
  refType: "staff" | "dsa";
  refId: string;
  refName?: string;
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  onClose?: () => void;
}

export default function ReferralLeadModal({
  refType,
  refId,
  refName,
  dbState,
  onUpdateDb,
  onClose
}: ReferralLeadModalProps) {
  // Find referrer details from DB if refName is not provided
  let actualName = refName || "";
  if (!actualName) {
    if (refType === "staff") {
      const emp = dbState.employees?.find(e => e.id === refId || e.userId === refId);
      actualName = emp ? emp.name : `Staff (${refId})`;
    } else {
      const dsa = dbState.dsas?.find(d => d.dsaId === refId || d.userId === refId);
      actualName = dsa ? dsa.name : `DSA Partner (${refId})`;
    }
  }

  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [loanType, setLoanType] = useState("Personal Loan");
  const [loanAmount, setLoanAmount] = useState("300000");
  const [occupation, setOccupation] = useState("Salaried");
  const [monthlyIncome, setMonthlyIncome] = useState("45000");
  const [pan, setPan] = useState("");
  const [remarks, setRemarks] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [leadRefId, setLeadRefId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !mobile.trim() || !city.trim() || !loanAmount.trim()) {
      alert("Please fill in all mandatory fields (Name, Mobile, City, Loan Amount).");
      return;
    }

    const cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const newClientId = "CLI" + Date.now();
    const newLoanId = "LOAN" + Date.now();
    const formattedDate = new Date().toLocaleDateString("en-IN");

    const newClient: Client = {
      id: newClientId,
      name: customerName.trim(),
      mobile: cleanMobile,
      email: email.trim(),
      pan: pan.trim().toUpperCase(),
      city: city.trim(),
      loanType,
      referredByType: refType,
      referredById: refId,
      referredByName: actualName,
      referralDate: formattedDate
    };

    const newLoan: Loan = {
      id: newLoanId,
      client: newClientId,
      type: loanType,
      bank: "Pending Bank Assignment",
      amount: loanAmount.trim(),
      focusEmpId: refType === "staff" ? refId : "ADM001",
      tenure: "5 Years",
      rate: "10.5% p.a.",
      monthly: "Auto-Calculated",
      status: "Under Process",
      sanctionFile: "",
      sanctionFileData: "",
      sanctionLetterApproval: "Pending",
      uploadedDocName: "",
      uploadedDocData: "",
      docApproval: "Pending",
      processingScreenshot: "",
      processingScreenshotApproval: "Pending",
      step: "wait",
      date: formattedDate,
      referredByType: refType,
      referredById: refId,
      referredByName: actualName
    };

    const newServiceRequest = {
      id: "SR_REF_" + Date.now(),
      type: "Loan Service" as const,
      requesterType: refType,
      requesterId: refId,
      requesterName: actualName,
      mobile,
      email,
      city,
      title: `Referral Lead: ${customerName} (${loanType} ₹${loanAmount})`,
      description: `New customer referral lead submitted by ${refType.toUpperCase()} ${actualName} [ID: ${refId}]. Customer Mobile: ${mobile}, Occupation: ${occupation}, Income: ₹${monthlyIncome}. Remarks: ${remarks || 'None'}`,
      status: "Pending" as const,
      createdAt: new Date().toLocaleString("en-IN")
    };

    const updatedClients = [newClient, ...(dbState.clients || [])];
    const updatedLoans = [newLoan, ...(dbState.loans || [])];
    const updatedServiceRequests = [newServiceRequest, ...(dbState.serviceRequests || [])];
    const updatedNotifications = [
      {
        id: "NOTIF_REF_" + Date.now(),
        title: `New Lead Referred by ${refType.toUpperCase()} (${actualName})`,
        message: `Customer ${newClient.name} (${newClient.mobile}) applied for ${loanType} ₹${loanAmount} via ${refType.toUpperCase()} ${actualName} [ID: ${refId}]. Service Request created.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...(dbState.notifications || [])
    ];

    onUpdateDb({
      ...dbState,
      clients: updatedClients,
      loans: updatedLoans,
      serviceRequests: updatedServiceRequests,
      notifications: updatedNotifications
    });

    setLeadRefId(newLoanId);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl border border-gray-100 dark:border-gray-800 relative my-8">
        
        <button
          onClick={() => {
            if (onClose) {
              onClose();
            } else {
              window.location.href = window.location.pathname;
            }
          }}
          className="absolute top-5 right-5 p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 transition cursor-pointer"
          title="Close Form / बंद करें"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div className="space-y-6">
            {/* Header Banner */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-2xl text-white font-bold text-xl shadow-lg shadow-blue-500/20">
                <Link2 className="w-6 h-6" />
              </div>
              <h2 className="font-display font-extrabold text-2xl text-gray-900 dark:text-white">
                Referred Customer Loan Application
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Vishal Enterprises Official Partner & Staff Referral Portal
              </p>

              {/* Referrer Identification Card - Real time tracked */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/60 dark:to-orange-950/60 border border-amber-300 dark:border-amber-800 p-3.5 rounded-2xl mt-2 text-left flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500 text-white rounded-xl font-bold shadow-md">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800 dark:text-amber-400 block">
                      ⚡ REAL-TIME REFERRER DETECTED
                    </span>
                    <p className="text-xs font-black text-gray-900 dark:text-white">
                      Referred By: <span className="text-amber-700 dark:text-amber-300">{actualName}</span>
                    </p>
                    <p className="text-[11px] font-mono font-bold text-gray-600 dark:text-gray-300">
                      {refType === "staff" ? "Staff Employee ID" : "DSA Partner ID"}: <strong className="text-amber-600 dark:text-amber-400">{refId}</strong>
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-amber-600 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-wider shrink-0 shadow-sm animate-pulse">
                  AUTO LINKED
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Full Customer Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Verma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Mobile Number *</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. customer@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">City / Address *</label>
                  <input
                    type="text"
                    placeholder="e.g. Patna, Bihar"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Loan Product Required *</label>
                  <select
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  >
                    <option value="Personal Loan">Personal Loan</option>
                    <option value="Home Loan">Home Loan</option>
                    <option value="Business Loan">Business Loan</option>
                    <option value="Loan Against Property">Loan Against Property (LAP)</option>
                    <option value="Vehicle Loan">Vehicle Loan</option>
                    <option value="Gold Loan">Gold Loan</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Requested Amount (₹) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 500000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Employment Type</label>
                  <select
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  >
                    <option value="Salaried">Salaried Employee</option>
                    <option value="Self-Employed Professional">Self-Employed Professional</option>
                    <option value="Business Owner">Business Owner</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Monthly Income / Turnover (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 45000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">PAN Number (Optional)</label>
                <input
                  type="text"
                  placeholder="10-digit PAN"
                  maxLength={10}
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white uppercase"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-1 block">Additional Remarks / Loan Details</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Urgent requirement for home renovation within 7 days."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl p-2.5 outline-none font-semibold text-gray-900 dark:text-white resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onClose) onClose();
                    else window.location.href = window.location.pathname;
                  }}
                  className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Close Form (बंद करें)
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-blue-500/20 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Submit Lead
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center space-y-4 py-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="font-display font-bold text-2xl text-gray-900 dark:text-white">
              Referral Lead Registered Successfully!
            </h3>

            <p className="text-xs text-gray-600 dark:text-gray-300 max-w-md mx-auto">
              Your application has been logged under referral partner <strong>{actualName}</strong> ({refId}). Our executive team will review your profile and initiate bank processing immediately.
            </p>

            <div className="bg-gray-50 dark:bg-gray-800/60 p-4 rounded-2xl text-left max-w-sm mx-auto space-y-1.5 border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Lead Reference ID:</span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400">{leadRefId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Customer Name:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{customerName}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Loan Product:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{loanType} (₹{loanAmount})</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Referred By:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{actualName} ({refType.toUpperCase()})</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  if (onClose) onClose();
                  else window.location.href = window.location.pathname;
                }}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs tracking-wide hover:bg-blue-700 transition cursor-pointer"
              >
                Done / Return to CRM
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
