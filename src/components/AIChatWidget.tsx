import React, { useState } from "react";
import { Sparkles, Send, MessageSquare, ShieldAlert, CheckCircle, RefreshCw, X } from "lucide-react";
import { Client, DbState } from "../types";

interface AIChatWidgetProps {
  dbState: DbState;
  initialClient?: Client;
  onClose?: () => void;
}

export default function AIChatWidget({ dbState, initialClient, onClose }: AIChatWidgetProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "eligibility" | "fraud">("chat");
  
  // Chat state
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Hello! I am **Vishal Enterprises AI Assistant**. I can help you analyze eligibility, answer complex loan policies, write professional customer emails, or write WhatsApp responses. What can I do for you today?" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Eligibility state - Full Form
  const [selectedClientId, setSelectedClientId] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [applicantMobile, setApplicantMobile] = useState("");
  const [applicantCity, setApplicantCity] = useState("New Delhi");
  const [loanType, setLoanType] = useState("Personal Loan");
  const [employmentType, setEmploymentType] = useState("Salaried");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [requestedAmount, setRequestedAmount] = useState("");
  const [desiredTenure, setDesiredTenure] = useState("60");
  const [cibilScore, setCibilScore] = useState("750+ (Excellent)");
  const [coApplicantIncome, setCoApplicantIncome] = useState("");
  const [existingEmi, setExistingEmi] = useState("");
  const [eligibilityResult, setEligibilityResult] = useState("");
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

  // Auto fill form when client is selected
  const handleSelectClientForEligibility = (clientId: string) => {
    setSelectedClientId(clientId);
    if (!clientId) return;
    const client = dbState.clients.find(c => c.id === clientId);
    if (client) {
      setApplicantName(client.name || "");
      setApplicantMobile(client.mobile || "");
      setApplicantCity(client.city || "New Delhi");
      if (client.loanType) setLoanType(client.loanType);
    }
  };

  // Trigger when a client is forwarded from directory
  React.useEffect(() => {
    if (initialClient) {
      handleSelectClientForEligibility(initialClient.id);
      setActiveTab("eligibility");
    }
  }, [initialClient]);

  // Fraud state
  const [selectedFraudClientId, setSelectedFraudClientId] = useState("");
  const [additionalComments, setAdditionalComments] = useState("");
  const [fraudResult, setFraudResult] = useState("");
  const [fraudLoading, setFraudLoading] = useState(false);

  // API handler
  const handleAIRequest = async (prompt: string, context?: any, callback?: (text: string) => void) => {
    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, context }),
      });
      const data = await response.json();
      if (response.ok && data.text) {
        if (callback) callback(data.text);
      } else {
        alert(data.error || "Failed to contact Gemini Server.");
      }
    } catch (err: any) {
      alert("Error contacting server: " + err.message);
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: "user", text: userMsg }]);
    setChatInput("");
    setChatLoading(true);

    const context = {
      clientsCount: dbState.clients.length,
      loansCount: dbState.loans.length,
      employeesCount: dbState.employees.length,
      dsasCount: dbState.dsas.length
    };

    handleAIRequest(userMsg, context, (aiText) => {
      setChatHistory(prev => [...prev, { sender: "ai", text: aiText }]);
      setChatLoading(false);
    });
  };

  const handleCheckEligibility = () => {
    if (!applicantName.trim() && !selectedClientId) {
      alert("Please enter Applicant Full Name or choose a registered Client Profile!");
      return;
    }

    if (!monthlyIncome.trim() && !requestedAmount.trim()) {
      alert("Please enter Applicant Monthly Income and Requested Loan Amount to calculate eligibility!");
      return;
    }

    setEligibilityLoading(true);
    setEligibilityResult("");

    const totalIncome = (parseFloat(monthlyIncome) || 0) + (parseFloat(coApplicantIncome) || 0);
    const existingObligations = parseFloat(existingEmi) || 0;
    const foirEstimate = totalIncome > 0 ? Math.round((existingObligations / totalIncome) * 100) : 0;

    const prompt = `
      Please perform an Indian Banking & NBFC Loan Eligibility Assessment for this Applicant Profile:
      
      APPLICANT INFORMATION:
      - Full Name: ${applicantName || "N/A"}
      - Mobile: ${applicantMobile || "N/A"}
      - City / Location: ${applicantCity || "New Delhi"}
      - Requested Loan Type: ${loanType}
      - Employment Sector: ${employmentType}
      - Primary Monthly Income: ₹${monthlyIncome || "0"}
      - Requested Sanction Amount: ₹${requestedAmount || "0"}
      - Desired Tenure: ${desiredTenure} Months
      - CIBIL / Credit Score Tier: ${cibilScore}
      - Existing Monthly EMIs / Debt: ₹${existingEmi || "0"}
      - Co-Applicant Monthly Income: ₹${coApplicantIncome || "0"}
      - Total Household Income: ₹${totalIncome}
      - Estimated Current FOIR: ${foirEstimate}%

      ASSESSMENT REQUIREMENTS:
      1. Overall Eligibility Status (Approved / Conditional / High Risk)
      2. Max Eligible Loan Amount Estimation (₹ INR) & Estimated Monthly EMI
      3. FOIR & Multiplier Evaluation (Indian Bank Standard Rules)
      4. Top Recommended Partner Banks & NBFCs (e.g. Piramal Finance, UrbanMoney, HDFC, SBI, ICICI, Kotak)
      5. Actionable Advice to Boost Eligibility (e.g., adding co-applicant, closing existing loans, increasing tenure).
      Format response with clear headings and bullet points.
    `;

    const context = {
      applicantName,
      loanType,
      monthlyIncome,
      requestedAmount,
      employmentType,
      cibilScore,
      totalIncome,
      existingObligations
    };

    handleAIRequest(prompt, context, (aiText) => {
      setEligibilityResult(aiText);
      setEligibilityLoading(false);
    });
  };

  const handleRunFraudAnalysis = () => {
    const client = dbState.clients.find(c => c.id === selectedFraudClientId);
    if (!client) {
      alert("Please select a client to assess risk.");
      return;
    }
    setFraudLoading(true);
    setFraudResult("");

    const prompt = `
      Perform an automated Fraud Prevention, Verification Audit and Risk Score evaluation for client file:
      - Name: ${client.name}
      - Mobile: ${client.mobile}
      - Email: ${client.email}
      - PAN Number: ${client.pan}
      - City: ${client.city}
      - Selected Loan: ${client.loanType}

      Additional Audit Remarks: ${additionalComments || "None provided"}

      Evaluate potential compliance discrepancies:
      1. Is the PAN format structurally valid?
      2. Does the city geography carry specific loan clearance challenges in India?
      3. Are there any common fraud vectors for ${client.loanType}s?
      Assign a final "Risk Score Tiers" (Low, Medium, or High Risk) with 1-10 numerical assessment, and list validation steps for our Field Executives.
    `;

    handleAIRequest(prompt, { client, comments: additionalComments }, (aiText) => {
      setFraudResult(aiText);
      setFraudLoading(false);
    });
  };

  return (
    <div className="glass-card flex flex-col h-[650px] overflow-hidden" id="aiChatSuiteContainer">
      {/* Header */}
      <div className="p-4 bg-teal-600 text-white flex items-center justify-between rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          <h3 className="font-display font-semibold tracking-wide text-lg">Vishal AI CRM Suite</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-teal-700 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex-1 py-3 text-center text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === "chat"
              ? "text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 bg-white dark:bg-gray-950"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          AI Copilot
        </button>
        <button
          onClick={() => setActiveTab("eligibility")}
          className={`flex-1 py-3 text-center text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === "eligibility"
              ? "text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 bg-white dark:bg-gray-950"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Eligibility
        </button>
        <button
          onClick={() => setActiveTab("fraud")}
          className={`flex-1 py-3 text-center text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
            activeTab === "fraud"
              ? "text-teal-600 dark:text-teal-400 border-b-2 border-teal-600 bg-white dark:bg-gray-950"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Risk Audit
        </button>
      </div>

      {/* View Container */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50 dark:bg-gray-900/30">
        {activeTab === "chat" && (
          <div className="flex flex-col h-full">
            {/* History */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm whitespace-pre-wrap leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-teal-600 text-white rounded-tr-none"
                        : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-tl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-none p-3 shadow-sm flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-teal-600 animate-spin" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">Gemini is processing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex gap-2 bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded-xl">
              <input
                type="text"
                placeholder="Ask Vishal AI (e.g. Mudra requirements, write follow up email...)"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                className="flex-1 bg-transparent px-2 text-sm outline-none border-none focus:ring-0 text-gray-800 dark:text-gray-100"
              />
              <button
                onClick={handleSendChat}
                disabled={chatLoading}
                className="p-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-lg transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === "eligibility" && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-2">
                <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  Full Applicant Eligibility Evaluator
                </h4>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 px-2 py-0.5 rounded-md border border-teal-200 dark:border-teal-800">
                  AI Banking Engine
                </span>
              </div>

              {/* Quick Select Registered Client */}
              {dbState.clients.length > 0 && (
                <div className="field bg-teal-50/50 dark:bg-teal-950/20 p-2.5 rounded-xl border border-teal-100 dark:border-teal-900/40">
                  <label className="text-[11px] font-bold text-teal-800 dark:text-teal-300 mb-1 block">
                    ⚡ Auto-Fill From Existing Client Profile (Optional)
                  </label>
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleSelectClientForEligibility(e.target.value)}
                    className="w-full text-xs font-semibold border border-teal-200 dark:border-teal-800 rounded-lg p-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  >
                    <option value="">-- Manual Entry or Choose Client --</option>
                    {dbState.clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.mobile} ({c.loanType})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Full Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Applicant Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                    required
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Mobile Number</label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    value={applicantMobile}
                    onChange={(e) => setApplicantMobile(e.target.value.replace(/\D/g, ""))}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">City / Location</label>
                  <input
                    type="text"
                    placeholder="e.g. New Delhi, Patna, Ranchi"
                    value={applicantCity}
                    onChange={(e) => setApplicantCity(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Loan Category *</label>
                  <select
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none"
                  >
                    <option value="Personal Loan">Personal Loan</option>
                    <option value="Home Loan">Home Loan</option>
                    <option value="Business Loan">Business Loan</option>
                    <option value="Loan Against Property">Loan Against Property (LAP)</option>
                    <option value="Gold Loan">Gold Loan</option>
                    <option value="Vehicle Loan">Vehicle / Car Loan</option>
                    <option value="Education Loan">Education Loan</option>
                  </select>
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Employment Type</label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none"
                  >
                    <option value="Salaried">Salaried Employee</option>
                    <option value="Self-Employed / Business">Self-Employed Business Owner</option>
                    <option value="Professional (Doctor/CA/Lawyer)">Professional (Doctor / CA / Lawyer)</option>
                    <option value="Farmer / Agriculture">Farmer / Agriculturalist</option>
                    <option value="Other / Pensioner">Other / Pensioner</option>
                  </select>
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Monthly Income (₹ INR) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                    required
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Requested Amount (₹ INR) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 1000000"
                    value={requestedAmount}
                    onChange={(e) => setRequestedAmount(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                    required
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Desired Tenure (Months)</label>
                  <input
                    type="number"
                    placeholder="e.g. 60"
                    value={desiredTenure}
                    onChange={(e) => setDesiredTenure(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                  />
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">CIBIL Score Range</label>
                  <select
                    value={cibilScore}
                    onChange={(e) => setCibilScore(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none"
                  >
                    <option value="750+ (Excellent)">750+ (Excellent)</option>
                    <option value="700-749 (Good)">700 - 749 (Good)</option>
                    <option value="650-699 (Average)">650 - 699 (Average)</option>
                    <option value="Below 650 (Poor/Default)">Below 650 (Risk / Low)</option>
                    <option value="No Credit History (NTC)">No Credit History (New To Credit)</option>
                  </select>
                </div>

                <div className="field">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Existing EMIs (Monthly ₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 12000"
                    value={existingEmi}
                    onChange={(e) => setExistingEmi(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                  />
                </div>

                <div className="field sm:col-span-2">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1 block">Co-Applicant Monthly Income (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 30000 (Spouse/Parent Income)"
                    value={coApplicantIncome}
                    onChange={(e) => setCoApplicantIncome(e.target.value)}
                    className="w-full text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-gray-900 dark:text-white outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <button
                onClick={handleCheckEligibility}
                disabled={eligibilityLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-extrabold py-3 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-teal-600/20 cursor-pointer"
              >
                {eligibilityLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Analyzing Full Eligibility Profile...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Calculate AI Loan Eligibility
                  </>
                )}
              </button>
            </div>

            {eligibilityResult && (
              <div className="bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 rounded-xl p-4 text-xs text-gray-800 dark:text-gray-100 whitespace-pre-wrap leading-relaxed shadow-sm">
                {eligibilityResult}
              </div>
            )}
          </div>
        )}

        {activeTab === "fraud" && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-xl space-y-3">
              <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Anti-Fraud & Risk Evaluator
              </h4>
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Select Client File</label>
                <select
                  value={selectedFraudClientId}
                  onChange={(e) => setSelectedFraudClientId(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent"
                >
                  <option value="">-- Select Client Profile --</option>
                  {dbState.clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.pan})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block">Manual Audit Remarks (Optional)</label>
                <textarea
                  placeholder="e.g. Document signatures appear consistent. Address match positive."
                  value={additionalComments}
                  onChange={(e) => setAdditionalComments(e.target.value)}
                  className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent h-20 resize-none"
                />
              </div>
              <button
                onClick={handleRunFraudAnalysis}
                disabled={fraudLoading}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-lg transition text-sm flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
              >
                {fraudLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Running Integrity Scans...
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    Evaluate Fraud & Risk Tiers
                  </>
                )}
              </button>
            </div>

            {fraudResult && (
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-4 text-sm text-gray-800 dark:text-gray-100 whitespace-pre-wrap leading-relaxed">
                {fraudResult}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
