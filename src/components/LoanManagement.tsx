import React, { useState, useEffect } from "react";
import {
  Landmark,
  FilePlus2,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Calendar,
  UploadCloud,
  AlertCircle,
  CheckSquare,
  Eye,
  FileText,
  Download,
  ExternalLink,
  User,
  Briefcase,
  Home,
  Building,
  Coins,
  Car,
  ArrowRight,
  ShieldCheck,
  Check,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Copy,
  CreditCard
} from "lucide-react";
import { Loan, Client, DbState } from "../types";
import { bankNbfcList, loanTypes } from "../data/banks";
import { generateBankDocumentPdf } from "../utils/pdfGenerator";
import UserDetailsModal from "./UserDetailsModal";

export const PERSONAL_LOAN_BANKS = [
  { id: "bajaj", name: "Bajaj Finserv", url: "https://www.urbanmoney.com/personal-loan/bajaj-finserv/apply-online?partnerId=NjE4ODI2" },
  { id: "credit-sea", name: "Credit Sea", url: "https://www.urbanmoney.com/personal-loan/credit-sea/apply-online?partnerId=NjE4ODI2" },
  { id: "hero-fincorp", name: "Hero FinCorp", url: "https://www.urbanmoney.com/personal-loan/hero-fincorp/apply-online?partnerId=NjE4ODI2" },
  { id: "prefr", name: "Prefr", url: "https://www.urbanmoney.com/personal-loan/prefr/apply-online?partnerId=NjE4ODI2" },
  { id: "zype", name: "Zype", url: "https://www.urbanmoney.com/personal-loan/zype/apply-online?partnerId=NjE4ODI2" },
  { id: "fatak-pay", name: "FatakPay", url: "https://www.urbanmoney.com/personal-loan/fatak-pay/apply-online?partnerId=NjE4ODI2" },
  { id: "unity-small-finance", name: "Unity Small Finance", url: "https://www.urbanmoney.com/personal-loan/unity-small-finance/apply-online?partnerId=NjE4ODI2" },
  { id: "bhanix-finance", name: "Bhanix Finance", url: "https://www.urbanmoney.com/personal-loan/bhanix-finance/apply-online?partnerId=NjE4ODI2" },
  { id: "tata-capital", name: "Tata Capital", url: "https://www.urbanmoney.com/personal-loan/tata-capital-financial-services-ltd/apply-online?partnerId=NjE4ODI2" },
  { id: "piramal-pl", name: "Piramal Finance", url: "https://www.urbanmoney.com/personal-loan/piramal-finance/apply-online?partnerId=NjE4ODI2" },
  { id: "lt-finance", name: "L&T Finance", url: "https://www.urbanmoney.com/personal-loan/lt-finance/apply-online?partnerId=NjE4ODI2" }
];

export const BUSINESS_LOAN_BANKS = [
  { id: "indifi", name: "Indifi Technologies", url: "https://www.urbanmoney.com/business-loan/indifi/apply-online?partnerId=NjE4ODI2" },
  { id: "piramal-bl", name: "Piramal Finance", url: "https://www.urbanmoney.com/business-loan/piramal-finance/apply-online?partnerId=NjE4ODI2" }
];

export const HOME_LOAN_BANKS = [
  { id: "piramal-hl", name: "Piramal Finance", url: "https://www.urbanmoney.com/home-loan/piramal-finance/apply-online?partnerId=NjE4ODI2&bankId=17" },
  { id: "art-affordable", name: "ART Affordable Housing Finance", url: "https://www.urbanmoney.com/home-loan/art-affordable-housing-finance-limited/apply-online?partnerId=NjE4ODI2&bankId=32" },
  { id: "lt-finance-hl", name: "L&T Finance", url: "https://www.urbanmoney.com/home-loan/lt-finance/apply-online?partnerId=NjE4ODI2&bankId=30" },
  { id: "aavas", name: "Aavas Financiers", url: "https://www.urbanmoney.com/home-loan/aavas-financiers/apply-online?partnerId=NjE4ODI2&bankId=26" },
  { id: "aditya-birla", name: "Aditya Birla Housing Finance", url: "https://www.urbanmoney.com/home-loan/aditya-birla-housing-finance-limited/apply-online?partnerId=NjE4ODI2&bankId=35" }
];

export const LAP_BANKS = [
  { id: "lap-urbanmoney", name: "UrbanMoney LAP Channel", url: "http://sqweb.in/VyU78GAS" }
];

export const CREDIT_CARD_BANKS = [
  { id: "cc-urbanmoney", name: "Credit Card Instant Apply Channel", url: "http://sqweb.in/rSy01WYf" }
];

const PARTNER_LOAN_TYPES = [
  {
    id: "personal",
    title: "Personal Loan",
    category: "Personal Loan",
    partnerBank: "Piramal Finance / UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/personal-loan/piramal-finance/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "User",
    bgColor: "from-blue-600 to-indigo-700",
    badge: "Piramal Partner",
    maxAmount: "₹25 Lakhs",
    minRoi: "10.5% p.a.",
    eligibility: [
      "Age Criteria: 21 to 58 Years",
      "Min Monthly Income: ₹15,000 / month",
      "CIBIL Score: 650 or higher",
      "Vintage: Min 6 months in current organisation"
    ],
    documents: [
      "PAN Card & Aadhaar Card (KYC)",
      "Last 3 Months Salary Slips / Income Certificate",
      "Last 6 Months Bank Statement (Salary Account)",
      "Passport Size Photograph"
    ]
  },
  {
    id: "business",
    title: "Business Loan",
    category: "Business Loan",
    partnerBank: "Piramal Finance / UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/business-loan/piramal-finance/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "Briefcase",
    bgColor: "from-purple-600 to-pink-700",
    badge: "Piramal Partner",
    maxAmount: "₹50 Lakhs",
    minRoi: "12.0% p.a.",
    eligibility: [
      "Business Vintage: Minimum 2 Years active operations",
      "Annual Turnover: ₹10 Lakhs+",
      "CIBIL Score: 680 or higher",
      "Promoter Age: 24 to 65 Years"
    ],
    documents: [
      "Business PAN Card & Owner PAN/Aadhaar",
      "GST Registration Certificate & 1 Year GST Returns",
      "Last 12 Months Current Bank Account Statement",
      "2 Years Audited ITR with Computation Sheets"
    ]
  },
  {
    id: "home",
    title: "Home Loan / Housing Loan",
    category: "Home Loan",
    partnerBank: "UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/home-loan/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "Home",
    bgColor: "from-emerald-600 to-teal-700",
    badge: "UrbanMoney Channel",
    maxAmount: "₹5 Crores",
    minRoi: "8.4% p.a.",
    eligibility: [
      "Age Limit: 21 to 65 Years",
      "Salaried / Self-Employed professionals",
      "CIBIL Score: 700 or higher",
      "Clean legal title residential property"
    ],
    documents: [
      "Applicant & Co-Applicant Identity & Address Proof",
      "Property Sale Agreement, Title Deed & Approved Map",
      "Income Proof (Form 16 / 2 Yrs ITR)",
      "Last 6 Months Bank Statement"
    ]
  },
  {
    id: "lap",
    title: "Loan Against Property (LAP)",
    category: "Loan Against Property",
    partnerBank: "UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/loan-against-property/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "Building",
    bgColor: "from-amber-600 to-orange-700",
    badge: "UrbanMoney Channel",
    maxAmount: "₹3 Crores",
    minRoi: "9.5% p.a.",
    eligibility: [
      "Mortgage of Residential or Commercial Property",
      "Age Limit: 21 to 65 Years",
      "Stable monthly income flow"
    ],
    documents: [
      "Property Ownership Deeds & Municipal Tax Receipts",
      "KYC (PAN & Aadhaar)",
      "Last 1 Year Bank Statement",
      "Business / Salary Income Proof"
    ]
  },
  {
    id: "gold",
    title: "Gold Loan",
    category: "Gold Loan",
    partnerBank: "UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/gold-loan/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "Coins",
    bgColor: "from-yellow-500 to-amber-700",
    badge: "Instant Approval",
    maxAmount: "₹50 Lakhs",
    minRoi: "9.0% p.a.",
    eligibility: [
      "Age Limit: 18+ Years",
      "Gold Ornaments Purity: 18 to 24 Karat",
      "Instant Disbursal in 30 minutes"
    ],
    documents: [
      "Aadhaar Card",
      "PAN Card",
      "Passport Photograph"
    ]
  },
  {
    id: "car",
    title: "Car / Vehicle Loan",
    category: "Car Loan",
    partnerBank: "UrbanMoney Channel",
    partnerUrl: "https://www.urbanmoney.com/car-loan/apply-online?partnerId=NjE4ODI2",
    partnerId: "NjE4ODI2",
    iconName: "Car",
    bgColor: "from-indigo-600 to-blue-800",
    badge: "UrbanMoney Channel",
    maxAmount: "₹1 Crore",
    minRoi: "8.75% p.a.",
    eligibility: [
      "Age Limit: 21 to 60 Years",
      "Monthly Income: Min ₹20,000 / month",
      "Valid Driving License"
    ],
    documents: [
      "KYC Proof (Aadhaar & PAN)",
      "Car Dealer Proforma Invoice",
      "Last 3 Months Salary Slip / Bank Statement"
    ]
  }
];

interface LoanManagementProps {
  dbState: DbState;
  onUpdateDb: (updatedDb: DbState) => void;
  currentUser: any;
  currentRole: string;
}

export default function LoanManagement({ dbState, onUpdateDb, currentUser, currentRole }: LoanManagementProps) {
  const isAdmin = currentRole === "admin" || currentUser?.role === "admin";
  const isStaff = currentRole === "staff";
  const isDsa = currentRole === "dsa";
  const isBranch = currentRole === "branch";

  const [tab, setTab] = useState<"apply" | "status">(isAdmin ? "status" : "apply");
  const [selectedBankCategory, setSelectedBankCategory] = useState<"PL" | "BL" | "HL" | "LAP" | "CC" | "FORM" | null>(null);
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);
  const [applyModalBank, setApplyModalBank] = useState<{ name: string; url: string; category: string } | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [inspectUserId, setInspectUserId] = useState<{ id: string; type: "staff" | "dsa" } | null>(null);

  // Form State
  const [selectedClientName, setSelectedClientName] = useState("");
  const [customClientName, setCustomClientName] = useState("");
  const [customClientMobile, setCustomClientMobile] = useState("");
  const [isCustomClient, setIsCustomClient] = useState(false);
  
  const [selectedLoanType, setSelectedLoanType] = useState("Personal Loan");
  const [selectedBank, setSelectedBank] = useState("");
  const [amount, setAmount] = useState("");
  const [tenure, setTenure] = useState("");
  const [rate, setRate] = useState("");
  const [assignedEmpId, setAssignedEmpId] = useState("");
  const [emi, setEmi] = useState("₹0");
  const [successMsg, setSuccessMsg] = useState("");

  // Pay Processing Charge Modal State
  const [activePayModalLoan, setActivePayModalLoan] = useState<Loan | null>(null);
  const [modalLoanReceipt, setModalLoanReceipt] = useState<{ name: string; data: string } | null>(null);
  const [modalPaymentScreenshot, setModalPaymentScreenshot] = useState<{ name: string; data: string } | null>(null);

  // Query Raised Modal State
  const [queryModalLoan, setQueryModalLoan] = useState<Loan | null>(null);
  const [queryInputText, setQueryInputText] = useState("");

  // Partner Loan Apply State
  const [selectedPartnerLoan, setSelectedPartnerLoan] = useState<typeof PARTNER_LOAN_TYPES[0] | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadMobile, setLeadMobile] = useState("");
  const [leadAmount, setLeadAmount] = useState("");
  const [leadCity, setLeadCity] = useState("New Delhi");
  const [leadFatherName, setLeadFatherName] = useState("");
  const [leadMotherName, setLeadMotherName] = useState("");
  const [leadLoanTenure, setLeadLoanTenure] = useState("60");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCurrentAddress, setLeadCurrentAddress] = useState("");
  const [leadOfficeAddress, setLeadOfficeAddress] = useState("");
  const [leadPhotoData, setLeadPhotoData] = useState("");
  const [leadBusinessProofName, setLeadBusinessProofName] = useState("");
  const [leadBusinessProofData, setLeadBusinessProofData] = useState("");
  const [showIframeModal, setShowIframeModal] = useState<string | null>(null);

  const handleCopyUtm = (bankId: string, url: string, bankName: string) => {
    try {
      navigator.clipboard.writeText(url);
      setCopiedBankId(bankId);
      setSuccessMsg(`✓ Copied UTM apply link for ${bankName} to clipboard!`);
      setTimeout(() => {
        setCopiedBankId(null);
        setSuccessMsg("");
      }, 3000);
    } catch (err) {
      alert(`UTM Link: ${url}`);
    }
  };

  const handleApplyNowClick = (bankName: string, url: string, category: string) => {
    setApplyModalBank({ name: bankName, url, category });
    setLeadName("");
    setLeadMobile("");
    setLeadAmount("500000");
  };

  const handleDirectBankLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyModalBank) return;

    if (!leadName.trim() || !leadMobile.trim() || !leadAmount.trim()) {
      alert("Please enter Customer Full Name, Mobile Number and Requested Loan Amount!");
      return;
    }

    const cleanMobile = leadMobile.replace(/\D/g, "");
    if (cleanMobile.length < 10) {
      alert("Please enter a valid 10-digit mobile number!");
      return;
    }

    if (isDsa && currentUser && currentUser.kycStatus !== "Approved") {
      alert("Your DSA profile verification is pending. Please complete KYC and obtain Admin approval first!");
      return;
    }

    let finalEmpId = assignedEmpId || (dbState.employees[0]?.id || "EMP101");
    if (isStaff && currentUser) {
      finalEmpId = currentUser.id;
    } else if (isDsa && currentUser) {
      finalEmpId = currentUser.dsaId;
    }

    let updatedClients = [...dbState.clients];
    const existingClient = updatedClients.find(c => c.mobile === cleanMobile);
    let finalClientName = leadName.trim();

    if (!existingClient) {
      const newClient: Client = {
        id: "CL" + Math.floor(1000 + Math.random() * 9000),
        name: finalClientName,
        mobile: cleanMobile,
        email: `${finalClientName.toLowerCase().replace(/\s+/g, "")}@client.com`,
        pan: "ABCDE1234F",
        city: leadCity || "New Delhi",
        loanType: applyModalBank.category
      };
      updatedClients.push(newClient);
    } else {
      finalClientName = existingClient.name;
    }

    let dsaCommAmt = "0";
    if (isDsa && currentUser) {
      const commRate = parseFloat(currentUser.commissionRate || "2.5");
      const numAmount = parseFloat(leadAmount || "0");
      dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
    }

    const newLoan: Loan = {
      id: "LN" + Math.floor(10000 + Math.random() * 90000),
      client: finalClientName,
      type: applyModalBank.category,
      bank: applyModalBank.name,
      amount: leadAmount,
      focusEmpId: finalEmpId,
      tenure: "60",
      rate: "10.5",
      monthly: "₹" + Math.round((parseFloat(leadAmount) * 0.02)).toLocaleString("en-IN"),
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
      date: new Date().toISOString().split("T")[0],
      dsaCommissionAmount: dsaCommAmt
    };

    const updatedLoans = [newLoan, ...dbState.loans];
    onUpdateDb({ ...dbState, clients: updatedClients, loans: updatedLoans });

    // Open bank application URL directly
    window.open(applyModalBank.url, "_blank", "noopener,noreferrer");

    setSuccessMsg(`Lead file created! Tracking ID: ${newLoan.id}. Direct application opened.`);
    setApplyModalBank(null);
    setTimeout(() => {
      setSuccessMsg("");
      setTab("status");
    }, 1500);
  };

  // Calculate EMI
  useEffect(() => {
    const amtVal = parseFloat(amount || "0");
    const tenureVal = parseFloat(tenure || "0");
    const rateVal = parseFloat(rate || "0") / 12 / 100;

    if (amtVal > 0 && tenureVal > 0) {
      if (rateVal > 0) {
        const calculated = (amtVal * rateVal * Math.pow(1 + rateVal, tenureVal)) / (Math.pow(1 + rateVal, tenureVal) - 1);
        setEmi("₹" + (isFinite(calculated) ? Math.round(calculated).toLocaleString("en-IN") : "0"));
      } else {
        setEmi("₹" + Math.round(amtVal / tenureVal).toLocaleString("en-IN"));
      }
    } else {
      setEmi("₹0");
    }
  }, [amount, tenure, rate]);

  // Set default bank and assignment on mount
  useEffect(() => {
    if (bankNbfcList.length > 0 && !selectedBank) {
      setSelectedBank(bankNbfcList[0].name);
    }
    if (dbState.employees.length > 0 && !assignedEmpId) {
      setAssignedEmpId(dbState.employees[0].id);
    }
    if (dbState.clients.length > 0 && !selectedClientName && !isCustomClient) {
      setSelectedClientName(dbState.clients[0].name);
    } else if (dbState.clients.length === 0) {
      setIsCustomClient(true);
    }
  }, [dbState, selectedBank, assignedEmpId, selectedClientName, isCustomClient]);

  const handlePartnerLoanLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartnerLoan) return;

    if (!leadName.trim() || !leadMobile.trim() || !leadAmount.trim()) {
      alert("Please enter Customer Full Name, Mobile Number and Requested Loan Amount!");
      return;
    }

    const cleanMobile = leadMobile.replace(/\D/g, "");
    if (cleanMobile.length < 10) {
      alert("Please enter a valid 10-digit mobile number!");
      return;
    }

    if (isDsa && currentUser && currentUser.kycStatus !== "Approved") {
      alert("Your DSA profile verification is pending. Please complete KYC and obtain Admin approval first!");
      return;
    }

    // Determine assigned personnel
    let finalEmpId = assignedEmpId || (dbState.employees[0]?.id || "EMP101");
    if (isStaff && currentUser) {
      finalEmpId = currentUser.id;
    } else if (isDsa && currentUser) {
      finalEmpId = currentUser.dsaId;
    }

    // Check if client exists or register
    let updatedClients = [...dbState.clients];
    const existingClient = updatedClients.find(c => c.mobile === cleanMobile);
    let finalClientName = leadName.trim();

    if (!existingClient) {
      const newClient: Client = {
        id: "CL" + Math.floor(1000 + Math.random() * 9000),
        name: finalClientName,
        mobile: cleanMobile,
        email: `${finalClientName.toLowerCase().replace(/\s+/g, "")}@client.com`,
        pan: "ABCDE1234F",
        city: leadCity || "New Delhi",
        loanType: selectedPartnerLoan.category
      };
      updatedClients.push(newClient);
    } else {
      finalClientName = existingClient.name;
    }

    // Calculate DSA Commission
    let dsaCommAmt = "0";
    if (isDsa && currentUser) {
      const commRate = parseFloat(currentUser.commissionRate || "2.5");
      const numAmount = parseFloat(leadAmount || "0");
      dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
    } else {
      const matchingDsa = dbState.dsas.find(d => d.dsaId === finalEmpId);
      if (matchingDsa) {
        const commRate = parseFloat(matchingDsa.commissionRate || "2.5");
        const numAmount = parseFloat(leadAmount || "0");
        dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
      }
    }

    const newLoan: Loan = {
      id: "LN" + Math.floor(10000 + Math.random() * 90000),
      client: finalClientName,
      type: selectedPartnerLoan.category,
      bank: selectedPartnerLoan.partnerBank,
      amount: leadAmount,
      focusEmpId: finalEmpId,
      tenure: leadLoanTenure || "60",
      rate: selectedPartnerLoan.minRoi.replace(/[^0-9.]/g, "") || "10.5",
      monthly: "₹" + Math.round((parseFloat(leadAmount) * 0.02)).toLocaleString("en-IN"),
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
      date: new Date().toISOString().split("T")[0],
      dsaCommissionAmount: dsaCommAmt,
      fatherName: leadFatherName,
      motherName: leadMotherName,
      email: leadEmail,
      currentAddress: leadCurrentAddress,
      officeAddress: leadOfficeAddress,
      customerPhotoData: leadPhotoData,
      businessProofName: leadBusinessProofName,
      businessProofData: leadBusinessProofData
    };

    const updatedLoans = [newLoan, ...dbState.loans];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: `Real-Time Lead Generated: ${newLoan.type}`,
        message: `New partner lead ${newLoan.id} created for ${newLoan.client} (${newLoan.type}, ₹${parseFloat(newLoan.amount).toLocaleString("en-IN")}) via ${selectedPartnerLoan.partnerBank}.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];

    onUpdateDb({ ...dbState, clients: updatedClients, loans: updatedLoans, notifications: updatedNotifications });

    // Open partner online apply link
    window.open(selectedPartnerLoan.partnerUrl, "_blank", "noopener,noreferrer");

    // Success notification
    setSuccessMsg(`Lead generated in real-time! Tracking ID: ${newLoan.id}. Direct Piramal/UrbanMoney partner portal opened.`);

    // Reset partner modal inputs
    setSelectedPartnerLoan(null);
    setLeadName("");
    setLeadMobile("");
    setLeadAmount("");
    setLeadFatherName("");
    setLeadMotherName("");
    setLeadEmail("");
    setLeadCurrentAddress("");
    setLeadOfficeAddress("");
    setLeadPhotoData("");
    setLeadBusinessProofName("");
    setLeadBusinessProofData("");

    setTimeout(() => {
      setSuccessMsg("");
      setTab("status");
    }, 1500);
  };

  const handleApplyLoan = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isDsa && currentUser && currentUser.kycStatus !== "Approved") {
      alert("Your DSA profile verification is pending. Please complete KYC and obtain Admin approval first!");
      return;
    }

    let finalClientName = selectedClientName;
    let updatedClients = [...dbState.clients];

    if (isCustomClient) {
      if (!customClientName.trim() || !customClientMobile.trim()) {
        alert("Please enter Customer Name and 10-digit Mobile Number!");
        return;
      }
      const cleanMobile = customClientMobile.replace(/\D/g, "");
      finalClientName = customClientName.trim();
      
      // Auto-register new client if not present
      if (!updatedClients.some(c => c.name.toLowerCase() === finalClientName.toLowerCase() || c.mobile === cleanMobile)) {
        const newClient: Client = {
          id: "CL" + Math.floor(1000 + Math.random() * 9000),
          name: finalClientName,
          mobile: cleanMobile,
          email: `${finalClientName.toLowerCase().replace(/\s+/g, "")}@client.com`,
          pan: "ABCDE1234F",
          city: "New Delhi",
          loanType: selectedLoanType
        };
        updatedClients.push(newClient);
      }
    }

    if (!finalClientName || !amount || !tenure || !rate) {
      alert("All fields are mandatory! Please fill in all loan parameters.");
      return;
    }

    // Determine final assigned personnel ID
    let finalEmpId = assignedEmpId;
    if (isStaff && currentUser) {
      finalEmpId = currentUser.id;
    } else if (isDsa && currentUser) {
      finalEmpId = currentUser.dsaId;
    }

    // Calculate DSA Commission
    let dsaCommAmt = "0";
    if (isDsa && currentUser) {
      const commRate = parseFloat(currentUser.commissionRate || "2.5");
      const numAmount = parseFloat(amount || "0");
      dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
    } else {
      // Find assigned DSA if any
      const matchingDsa = dbState.dsas.find(d => d.dsaId === finalEmpId);
      if (matchingDsa) {
        const commRate = parseFloat(matchingDsa.commissionRate || "2.5");
        const numAmount = parseFloat(amount || "0");
        dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
      }
    }

    const newLoan: Loan = {
      id: "LN" + Math.floor(10000 + Math.random() * 90000),
      client: finalClientName,
      type: selectedLoanType,
      bank: selectedBank,
      amount,
      focusEmpId: finalEmpId,
      tenure,
      rate,
      monthly: emi,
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
      date: new Date().toISOString().split("T")[0],
      dsaCommissionAmount: dsaCommAmt
    };

    const updatedLoans = [...dbState.loans, newLoan];
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Loan Application Submitted",
        message: `New loan application file ${newLoan.id} submitted for customer ${newLoan.client} (Amount: ₹${parseFloat(newLoan.amount).toLocaleString("en-IN")}).`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];

    onUpdateDb({ ...dbState, clients: updatedClients, loans: updatedLoans, notifications: updatedNotifications });
    setSuccessMsg(`Application file created successfully. Tracking ID: ${newLoan.id}`);
    
    // Reset Form
    setAmount("");
    setTenure("");
    setRate("");
    setCustomClientName("");
    setCustomClientMobile("");
    
    setTimeout(() => {
      setSuccessMsg("");
      setTab("status");
    }, 1500);
  };

  const handleUpdateStatus = (loanId: string, newStatus: any) => {
    if (newStatus === "Query Raised") {
      const loan = dbState.loans.find(l => l.id === loanId);
      if (loan) {
        setQueryModalLoan(loan);
        setQueryInputText(loan.queryNote || "");
      }
      return;
    }

    const updatedLoans = dbState.loans.map(l => {
      if (l.id === loanId) {
        return { ...l, status: newStatus };
      }
      return l;
    });
    onUpdateDb({ ...dbState, loans: updatedLoans });
  };

  const handleSaveQuery = () => {
    if (!queryModalLoan) return;
    if (!queryInputText.trim()) {
      alert("Please enter the specific query or loan problem details!");
      return;
    }

    const updatedLoans = dbState.loans.map(l => {
      if (l.id === queryModalLoan.id) {
        return {
          ...l,
          status: "Query Raised" as const,
          queryNote: queryInputText.trim(),
          queryRaisedBy: `${currentUser?.name || 'Admin'} (${currentRole.toUpperCase()})`,
          queryRaisedDate: new Date().toLocaleString("en-IN")
        };
      }
      return l;
    });

    onUpdateDb({
      ...dbState,
      loans: updatedLoans,
      notifications: [
        {
          id: "NOTIF_QUERY_" + Date.now(),
          title: `Query Raised on Loan ${queryModalLoan.id}`,
          message: `Query: "${queryInputText.trim().substring(0, 80)}..." on loan for ${queryModalLoan.client}`,
          time: new Date().toLocaleString("en-IN")
        },
        ...(dbState.notifications || [])
      ]
    });

    alert(`Query raised successfully on Loan Application ${queryModalLoan.id}!`);
    setQueryModalLoan(null);
    setQueryInputText("");
  };

  const handleResolveQuery = (loanId: string) => {
    const updatedLoans = dbState.loans.map(l => {
      if (l.id === loanId) {
        return {
          ...l,
          status: "Under Process" as const
        };
      }
      return l;
    });
    onUpdateDb({ ...dbState, loans: updatedLoans });
    alert(`Query marked as resolved. Loan status updated to Under Process.`);
  };

  const handleDeleteLoan = (loanId: string) => {
    if (confirm(`Delete loan application file ${loanId}? This operation is irreversible.`)) {
      const filtered = dbState.loans.filter(l => l.id !== loanId);
      onUpdateDb({ ...dbState, loans: filtered });
    }
  };

  // Staff upload logic
  const handleFileUpload = (loanId: string, type: "doc" | "screenshot", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const updated = dbState.loans.map(l => {
        if (l.id === loanId) {
          if (type === "doc") {
            return {
              ...l,
              uploadedDocName: file.name,
              uploadedDocData: event.target?.result as string,
              docApproval: "Pending" as const,
              step: "wait" as const
            };
          } else {
            return {
              ...l,
              processingScreenshot: event.target?.result as string,
              processingScreenshotApproval: "Pending" as const,
              step: "wait" as const
            };
          }
        }
        return l;
      });
      onUpdateDb({ ...dbState, loans: updated });
      alert("Attachment uploaded successfully! Admin is notified.");
    };
    reader.readAsDataURL(file);
  };

  // Admin approval of uploads
  const handleApproveAttachment = (loanId: string, type: "doc" | "screenshot", approved: boolean) => {
    const updated = dbState.loans.map(l => {
      if (l.id === loanId) {
        if (type === "doc") {
          return { ...l, docApproval: (approved ? "Approved" : "Rejected") as any };
        } else {
          return { ...l, processingScreenshotApproval: (approved ? "Approved" : "Rejected") as any };
        }
      }
      return l;
    });
    onUpdateDb({ ...dbState, loans: updated });
  };

  // Admin upload sanction letter
  const handleAdminSanctionLetter = (loanId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const updated = dbState.loans.map(l => {
        if (l.id === loanId) {
          return {
            ...l,
            sanctionFile: file.name,
            sanctionFileData: event.target?.result as string,
            sanctionLetterApproval: "Approved" as const
          };
        }
        return l;
      });
      onUpdateDb({ ...dbState, loans: updated });
      alert("Sanction letter issued and attached successfully!");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadDisbursedLoanReceipt = (loanId: string, fileName: string, fileData: string) => {
    const updated = dbState.loans.map(l => {
      if (l.id === loanId) {
        return {
          ...l,
          disbursedLoanReceiptName: fileName,
          disbursedLoanReceiptData: fileData,
          loanReceiptName: fileName,
          loanReceiptData: fileData
        };
      }
      return l;
    });
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Disbursed Loan Receipt Uploaded",
        message: `Official Bank/NBFC loan receipt uploaded for loan file ${loanId}.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];
    onUpdateDb({ ...dbState, loans: updated, notifications: updatedNotifications });
    alert("Official Bank/NBFC Loan Receipt uploaded successfully!");
  };

  const handleModalSubmitPaymentAndReceipts = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePayModalLoan) return;

    if (!modalLoanReceipt && !activePayModalLoan.disbursedLoanReceiptName && !activePayModalLoan.loanReceiptName) {
      alert("Please upload the Official Bank/NBFC Loan Receipt (लोन रसीद)!");
      return;
    }

    if (!modalPaymentScreenshot && !activePayModalLoan.processingPaymentReceiptName) {
      alert("Please upload the Processing Charge Payment Screenshot (प्रोसेसिंग शुल्क भुगतान का स्क्रीनशॉट)!");
      return;
    }

    // Calculate DSA commission if missing
    let dsaCommAmt = activePayModalLoan.dsaCommissionAmount || "0";
    if (!dsaCommAmt || dsaCommAmt === "0") {
      const numAmount = parseFloat(activePayModalLoan.amount || "0");
      let commRate = 2.5;
      const matchingDsa = dbState.dsas.find(d => d.dsaId === activePayModalLoan.focusEmpId);
      if (matchingDsa) {
        commRate = parseFloat(matchingDsa.commissionRate || "2.5");
      } else if (currentUser && currentUser.commissionRate) {
        commRate = parseFloat(currentUser.commissionRate || "2.5");
      }
      dsaCommAmt = Math.round((numAmount * commRate) / 100).toString();
    }

    const updated = dbState.loans.map(l => {
      if (l.id === activePayModalLoan.id) {
        return {
          ...l,
          processingChargePaid: true,
          dsaCommissionAmount: dsaCommAmt,
          ...(modalLoanReceipt ? {
            disbursedLoanReceiptName: modalLoanReceipt.name,
            disbursedLoanReceiptData: modalLoanReceipt.data,
            loanReceiptName: modalLoanReceipt.name,
            loanReceiptData: modalLoanReceipt.data
          } : {}),
          ...(modalPaymentScreenshot ? {
            processingPaymentReceiptName: modalPaymentScreenshot.name,
            processingPaymentReceiptData: modalPaymentScreenshot.data,
            processingPaymentReceiptApproved: "Pending" as const,
            receiptApproved: "Pending" as const
          } : {})
        };
      }
      return l;
    });

    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Processing Charge Paid & Receipts Uploaded",
        message: `Payment screenshot and loan receipt uploaded for file ${activePayModalLoan.id}. DSA Commission ₹${parseFloat(dsaCommAmt).toLocaleString("en-IN")} recorded.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];

    onUpdateDb({ ...dbState, loans: updated, notifications: updatedNotifications });
    alert("Payment screenshot & loan receipt uploaded successfully! DSA Commission recorded and sent to Admin for file closure verification.");

    setActivePayModalLoan(null);
    setModalLoanReceipt(null);
    setModalPaymentScreenshot(null);
  };

  const handlePayAndUploadProcessingCharge = (loanId: string, fileName: string, fileData: string) => {
    const updated = dbState.loans.map(l => {
      if (l.id === loanId) {
        return {
          ...l,
          processingChargePaid: true,
          processingPaymentReceiptName: fileName,
          processingPaymentReceiptData: fileData,
          processingPaymentReceiptApproved: "Pending" as const,
          receiptApproved: "Pending" as const
        };
      }
      return l;
    });
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Processing Charge Paid & Receipt Uploaded",
        message: `Processing charges paid and payment proof uploaded for loan file ${loanId}.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];
    onUpdateDb({ ...dbState, loans: updated, notifications: updatedNotifications });
    alert("Processing charge marked as Paid & Payment Receipt uploaded successfully! Sent to Admin for file closure verification.");
  };

  const handleApproveReceipt = (loanId: string, approve: boolean) => {
    const updated = dbState.loans.map(l => {
      if (l.id === loanId) {
        return {
          ...l,
          receiptApproved: (approve ? "Approved" : "Rejected") as any,
          processingPaymentReceiptApproved: (approve ? "Approved" : "Rejected") as any
        };
      }
      return l;
    });
    onUpdateDb({ ...dbState, loans: updated });
    alert(approve ? "Processing charge payment & loan receipt approved! The file can now be closed." : "Payment receipt rejected.");
  };

  const handleCloseFile = (loanId: string) => {
    const updated = dbState.loans.map(l => {
      if (l.id === loanId) {
        return {
          ...l,
          status: "Closed" as const
        };
      }
      return l;
    });
    const updatedNotifications = [
      {
        id: "NOTIF" + Date.now(),
        title: "Loan File Closed Successfully",
        message: `Loan file ${loanId} has been closed by admin. Dynamic commissions updated.`,
        time: new Date().toLocaleString("en-IN")
      },
      ...dbState.notifications
    ];
    onUpdateDb({ ...dbState, loans: updated, notifications: updatedNotifications });
    alert("Loan file has been closed successfully! Status updated to Closed.");
  };

  // Filter loan files based on role scope
  const getScopedLoans = () => {
    let list = dbState.loans;
    if (isStaff) {
      list = list.filter(l => l.focusEmpId === currentUser.id);
    } else if (isDsa) {
      list = list.filter(l => l.focusEmpId === currentUser.dsaId);
    }
    
    if (statusFilter !== "ALL") {
      list = list.filter(l => l.status === statusFilter);
    }
    return list;
  };

  const activeLoans = getScopedLoans();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 gap-2">
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 dark:text-white flex items-center gap-2">
            <Landmark className="w-8 h-8 text-blue-600" />
            Loan Management
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {isAdmin 
              ? "Admin Console: Manage loan status, approvals, sanction letters & disbursement receipts."
              : "Generate customer loan leads, select partner banks, or track active loan applications."}
          </p>
        </div>

        {isAdmin && (
          <span className="text-xs font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-800 self-start sm:self-auto">
            🛡️ Admin Management Access
          </span>
        )}
      </div>

      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        <button
          onClick={() => { setTab("apply"); setSelectedBankCategory(null); }}
          className={`py-2 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "apply" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {isAdmin ? "Apply Loan (Partner Links)" : "Apply New Loan"}
        </button>
        <button
          onClick={() => setTab("status")}
          className={`py-2 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
            tab === "status" ? "bg-blue-600 text-white shadow" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {isAdmin ? "Loan Files & Status Console" : "Pipeline Status Log"} ({activeLoans.length})
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl p-3.5 flex items-start gap-2 text-sm font-semibold shadow-sm">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {tab === "apply" && (
        <div className="space-y-6">
          {selectedBankCategory === null ? (
            <>
              {/* Header banner */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/30 text-blue-200 px-3 py-1 rounded-full border border-blue-400/30">
                    UrbanMoney & Partner Channel (ID: NjE4ODI2)
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-white mt-2">
                    Loan Management — Select Loan Type
                  </h3>
                  <p className="text-gray-300 text-xs mt-1 max-w-2xl">
                    Select Personal Loan or Business Loan to view partner banks, copy shareable UTM links, or apply online for instant lead generation.
                  </p>
                </div>
              </div>

              {/* Main Selection Box Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* 1. Personal Loan Box */}
                <div
                  onClick={() => setSelectedBankCategory("PL")}
                  className="bg-white dark:bg-gray-900 border-2 border-blue-500/30 dark:border-blue-500/20 hover:border-blue-600 rounded-3xl p-6 transition-all duration-200 hover:shadow-2xl cursor-pointer group flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                        <User className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-[10px] font-extrabold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full border border-blue-300 dark:border-blue-800">
                        11 Partner Banks
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-extrabold text-xl text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                        Personal Loan (PL)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Bajaj Finserv, Credit Sea, Hero FinCorp, Prefr, Zype, FatakPay, Unity, Bhanix, Tata Capital, Piramal, L&T
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                    <span>Choose Bank for PL</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 2. Business Loan Box */}
                <div
                  onClick={() => setSelectedBankCategory("BL")}
                  className="bg-white dark:bg-gray-900 border-2 border-purple-500/30 dark:border-purple-500/20 hover:border-purple-600 rounded-3xl p-6 transition-all duration-200 hover:shadow-2xl cursor-pointer group flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                        <Briefcase className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-[10px] font-extrabold bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full border border-purple-300 dark:border-purple-800">
                        2 Partner Banks
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-extrabold text-xl text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                        Business Loan (BL)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Indifi Technologies & Piramal Finance
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 group-hover:translate-x-1 transition-transform">
                    <span>Choose Bank for BL</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 3. Home Loan Box */}
                <div
                  onClick={() => setSelectedBankCategory("HL")}
                  className="bg-white dark:bg-gray-900 border-2 border-emerald-500/30 dark:border-emerald-500/20 hover:border-emerald-600 rounded-3xl p-6 transition-all duration-200 hover:shadow-2xl cursor-pointer group flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                        <Home className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
                        5 Partner Banks
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-extrabold text-xl text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                        Home Loan (HL)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Piramal, ART Affordable, L&T Finance, Aavas Financiers, Aditya Birla
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                    <span>Choose Bank for HL</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 4. Loan Against Property Box */}
                <div
                  onClick={() => setSelectedBankCategory("LAP")}
                  className="bg-white dark:bg-gray-900 border-2 border-amber-500/30 dark:border-amber-500/20 hover:border-amber-600 rounded-3xl p-6 transition-all duration-200 hover:shadow-2xl cursor-pointer group flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                        <Building className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-3 py-1 rounded-full border border-amber-300 dark:border-amber-800">
                        Partner Link
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-extrabold text-xl text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
                        Loan Against Property (LAP)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        UrbanMoney Channel Partner Apply Link
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                    <span>Choose Bank for LAP</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 5. Credit Card Box */}
                <div
                  onClick={() => setSelectedBankCategory("CC")}
                  className="bg-white dark:bg-gray-900 border-2 border-rose-500/30 dark:border-rose-500/20 hover:border-rose-600 rounded-3xl p-6 transition-all duration-200 hover:shadow-2xl cursor-pointer group flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-600 to-pink-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                        <CreditCard className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 px-3 py-1 rounded-full border border-rose-300 dark:border-rose-800">
                        Instant Link
                      </span>
                    </div>

                    <div>
                      <h4 className="font-display font-extrabold text-xl text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition">
                        Credit Card (CC)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Instant Partner Credit Card Application
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-400 group-hover:translate-x-1 transition-transform">
                    <span>Choose Bank for CC</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* List of Banks Screen - Exact match to design requirement */
            <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-2xl space-y-0">
              {/* Header Bar */}
              <div className="bg-gray-900 dark:bg-black text-white px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedBankCategory(null)}
                    className="p-1.5 rounded-lg hover:bg-gray-800 text-white transition cursor-pointer flex items-center justify-center bg-gray-800/80"
                    title="Go Back"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <h3 className="font-display font-bold text-xl text-white">List of Banks</h3>
                </div>
                <span className="text-xs font-mono bg-blue-600/30 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30 hidden sm:inline-block">
                  Partner ID: NjE4ODI2
                </span>
              </div>

              {/* Body Content */}
              <div className="p-5 sm:p-6 bg-slate-50 dark:bg-gray-900/60 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">
                    Choose Bank for {selectedBankCategory}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Click Copy UTM to share application link or Apply Now to submit lead.
                  </p>
                </div>

                {/* Bank Cards Stack */}
                <div className="space-y-3">
                  {(
                    selectedBankCategory === "PL" ? PERSONAL_LOAN_BANKS :
                    selectedBankCategory === "BL" ? BUSINESS_LOAN_BANKS :
                    selectedBankCategory === "HL" ? HOME_LOAN_BANKS :
                    selectedBankCategory === "LAP" ? LAP_BANKS :
                    selectedBankCategory === "CC" ? CREDIT_CARD_BANKS : []
                  ).map((bank) => (
                    <div
                      key={bank.id}
                      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-gray-900 dark:text-white text-base sm:text-lg">
                          {bank.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono truncate max-w-sm sm:max-w-md">
                          {bank.url}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyUtm(bank.id, bank.url, bank.name)}
                          className="flex-1 sm:flex-none px-4 py-2 border border-gray-800 dark:border-gray-200 bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 text-xs sm:text-sm font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          {copiedBankId === bank.id ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" />
                              <span className="text-emerald-600">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy UTM</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleApplyNowClick(
                            bank.name,
                            bank.url,
                            selectedBankCategory === "PL" ? "Personal Loan" :
                            selectedBankCategory === "BL" ? "Business Loan" :
                            selectedBankCategory === "HL" ? "Home Loan" :
                            selectedBankCategory === "LAP" ? "Loan Against Property" :
                            selectedBankCategory === "CC" ? "Credit Card" : "Loan"
                          )}
                          className="flex-1 sm:flex-none px-5 py-2 bg-gray-900 hover:bg-black text-white dark:bg-blue-600 dark:hover:bg-blue-700 text-xs sm:text-sm font-bold rounded-lg transition shadow cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span>Apply Now</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Selected Loan Eligibility & Document Modal / Overlay */}
          {selectedPartnerLoan && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden my-8">
                
                {/* Modal Header */}
                <div className={`p-6 bg-gradient-to-r ${selectedPartnerLoan.bgColor} text-white flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl">
                      {selectedPartnerLoan.iconName === "User" && <User className="w-6 h-6 text-white" />}
                      {selectedPartnerLoan.iconName === "Briefcase" && <Briefcase className="w-6 h-6 text-white" />}
                      {selectedPartnerLoan.iconName === "Home" && <Home className="w-6 h-6 text-white" />}
                      {selectedPartnerLoan.iconName === "Building" && <Building className="w-6 h-6 text-white" />}
                      {selectedPartnerLoan.iconName === "Coins" && <Coins className="w-6 h-6 text-white" />}
                      {selectedPartnerLoan.iconName === "Car" && <Car className="w-6 h-6 text-white" />}
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-200 bg-black/20 px-2.5 py-0.5 rounded-full">
                        {selectedPartnerLoan.partnerBank}
                      </span>
                      <h3 className="font-display font-extrabold text-2xl text-white mt-1">
                        {selectedPartnerLoan.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedPartnerLoan(null)}
                    className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white cursor-pointer transition"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
                  
                  {/* Grid 1: Eligibility & Documents */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Eligibility criteria */}
                    <div className="bg-blue-50/70 dark:bg-blue-950/30 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/50 space-y-3">
                      <h4 className="font-display font-extrabold text-sm text-blue-900 dark:text-blue-300 flex items-center gap-2 uppercase tracking-wide">
                        <CheckSquare className="w-4 h-4 text-blue-600" />
                        Eligibility Criteria (पात्रता)
                      </h4>
                      <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                        {selectedPartnerLoan.eligibility.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                            <span className="font-medium">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Required Documents */}
                    <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 space-y-3">
                      <h4 className="font-display font-extrabold text-sm text-emerald-900 dark:text-emerald-300 flex items-center gap-2 uppercase tracking-wide">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        Required Documents (आवश्यक दस्तावेज)
                      </h4>
                      <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                        {selectedPartnerLoan.documents.map((doc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                            <span className="font-medium">{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Customer Lead Registration Form */}
                  <div className="bg-gray-50 dark:bg-gray-800/80 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-2">
                      <h4 className="font-display font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-600" />
                        Customer Lead Information (ग्राहक जानकारी)
                      </h4>
                      <span className="text-[10px] font-bold text-gray-400">
                        Real-Time Sync to Staff / DSA Dashboard
                      </span>
                    </div>

                    <form onSubmit={handlePartnerLoanLeadSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Customer Full Name *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Rahul Sharma"
                            value={leadName}
                            onChange={(e) => setLeadName(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Father's Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Suresh Sharma"
                            value={leadFatherName}
                            onChange={(e) => setLeadFatherName(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Mother's Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Sunita Sharma"
                            value={leadMotherName}
                            onChange={(e) => setLeadMotherName(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            10-Digit Mobile Number *
                          </label>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="e.g. 9876543210"
                            value={leadMobile}
                            onChange={(e) => setLeadMobile(e.target.value.replace(/\D/g, ""))}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Email Address
                          </label>
                          <input
                            type="email"
                            placeholder="e.g. rahul@example.com"
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Requested Amount (₹ INR) *
                          </label>
                          <input
                            type="number"
                            placeholder="e.g. 500000"
                            value={leadAmount}
                            onChange={(e) => setLeadAmount(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Loan Duration / Tenure (Months)
                          </label>
                          <select
                            value={leadLoanTenure}
                            onChange={(e) => setLeadLoanTenure(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          >
                            <option value="12">12 Months (1 Year)</option>
                            <option value="24">24 Months (2 Years)</option>
                            <option value="36">36 Months (3 Years)</option>
                            <option value="48">48 Months (4 Years)</option>
                            <option value="60">60 Months (5 Years)</option>
                            <option value="84">84 Months (7 Years)</option>
                            <option value="120">120 Months (10 Years)</option>
                            <option value="180">180 Months (15 Years)</option>
                            <option value="240">240 Months (20 Years)</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Current Residential Address
                          </label>
                          <input
                            type="text"
                            placeholder="House No, Street, City, Pincode"
                            value={leadCurrentAddress}
                            onChange={(e) => setLeadCurrentAddress(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                            Office / Business Address
                          </label>
                          <input
                            type="text"
                            placeholder="Office Name, Plot/Shop, City"
                            value={leadOfficeAddress}
                            onChange={(e) => setLeadOfficeAddress(e.target.value)}
                            className="w-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl p-2.5 outline-none"
                          />
                        </div>
                      </div>

                      {/* Photo & Business Proof File Uploads */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-gray-900 p-3.5 rounded-xl border border-gray-200 dark:border-gray-700">
                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block flex items-center gap-1.5">
                            <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
                            Customer Photo Upload
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => setLeadPhotoData(ev.target?.result as string);
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          />
                          {leadPhotoData && (
                            <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ Photo Attached</span>
                          )}
                        </div>

                        <div>
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1 block flex items-center gap-1.5">
                            <UploadCloud className="w-3.5 h-3.5 text-purple-600" />
                            Business Proof Upload (GST / Registration / MSME)
                          </label>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setLeadBusinessProofName(file.name);
                                const reader = new FileReader();
                                reader.onload = (ev) => setLeadBusinessProofData(ev.target?.result as string);
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                          />
                          {leadBusinessProofName && (
                            <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ {leadBusinessProofName} Attached</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                        <div className="text-[11px] text-gray-500 dark:text-gray-400">
                          Partner Link: <code className="text-blue-600 dark:text-blue-400 font-mono text-[10px]">{selectedPartnerLoan.partnerUrl}</code>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => setSelectedPartnerLoan(null)}
                            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                          
                          <button
                            type="submit"
                            className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Next: Apply Online</span>
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>

                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "status" && (
        <div className="space-y-4">
          {/* Status Filters */}
          <div className="flex gap-2 flex-wrap bg-gray-50 dark:bg-gray-950 p-2 rounded-2xl border border-gray-200/50 dark:border-gray-800/50">
            {["ALL", "Under Process", "Query Raised", "Approved", "Rejected", "Disbursed", "Closed"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`py-1.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
                  statusFilter === s
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {s === "Query Raised" ? "⚠️ Query Raised" : s}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {activeLoans.map((l) => {
              let originalIndex = dbState.loans.findIndex(orig => orig.id === l.id);

              return (
                <div key={l.id} className="glass-card p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                    
                    {/* File Identity */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-800 dark:text-white text-base">ID: {l.id}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                          {l.type}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Client: {l.client}</p>
                      <p className="text-xs text-gray-400">Assigned Partner: {l.bank}</p>
                      <p className="text-[11px] text-gray-500 font-semibold">
                        Owner Officer / DSA ID:{" "}
                        {l.focusEmpId ? (
                          <button
                            onClick={() => {
                              const isDsaMatch = dbState.dsas.some((d) => d.dsaId === l.focusEmpId || d.userId === l.focusEmpId);
                              setInspectUserId({ id: l.focusEmpId, type: isDsaMatch ? "dsa" : "staff" });
                            }}
                            className="font-mono bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-1.5 py-0.5 rounded text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
                            title="Click to view full personal info, KYC & loan history"
                          >
                            <Eye className="w-3 h-3" /> {l.focusEmpId}
                          </button>
                        ) : (
                          <span className="font-mono text-gray-400">N/A</span>
                        )}
                      </p>
                      {l.referredByType && (
                        <div className="mt-2 p-2 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-extrabold uppercase text-amber-800 dark:text-amber-300">
                              🔗 REFERRED BY: {l.referredByType === "staff" ? "STAFF" : "DSA"}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 rounded">
                              ID: {l.referredById}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                            Referrer Name: {l.referredByName || l.referredById}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Financial Terms */}
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500 font-bold">FINANCIAL PROFILE</p>
                      <p className="text-sm font-bold text-gray-800 dark:text-white">Amount: ₹{parseFloat(l.amount).toLocaleString("en-IN")}</p>
                      <p className="text-xs text-gray-400">Tenure: {l.tenure} Months | Rate: {l.rate}%</p>
                      <p className="text-xs font-semibold text-blue-600">Calculated EMI: {l.monthly}</p>
                    </div>

                    {/* Lifecycle status & operations */}
                    <div className="space-y-2 text-right md:justify-self-end">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        l.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                        l.status === "Disbursed" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                        l.status === "Rejected" ? "bg-red-50 text-red-700 border border-red-200" :
                        l.status === "Closed" ? "bg-gray-100 text-gray-700 border border-gray-300" :
                        l.status === "Query Raised" ? "bg-amber-100 text-amber-900 border border-amber-300 font-extrabold" :
                        "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}>
                        {l.status === "Query Raised" ? "⚠️ Query Raised" : l.status}
                      </span>
                      
                      {/* Status configuration controls */}
                      <div className="space-y-1.5 text-left md:text-right">
                        {currentRole === "admin" && (
                          <select
                            value={l.status}
                            onChange={(e) => handleUpdateStatus(l.id, e.target.value as any)}
                            className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 bg-white dark:bg-gray-900 outline-none font-bold"
                          >
                            <option value="Under Process">Under Process</option>
                            <option value="Query Raised">⚠️ Query Raised</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Disbursed">Disbursed</option>
                            <option value="Closed">Closed</option>
                          </select>
                        )}

                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => {
                              setQueryModalLoan(l);
                              setQueryInputText(l.queryNote || "");
                            }}
                            className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Raise or edit loan issue query"
                          >
                            ⚠️ {l.queryNote ? "Edit Query" : "Raise Query"}
                          </button>

                          {currentRole === "admin" && (
                            <button
                              onClick={() => handleDeleteLoan(l.id)}
                              className="text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Query Raised Banner (Visible to Staff, DSA, Branch & Admin) */}
                  {(l.status === "Query Raised" || l.queryNote) && (
                    <div className="p-4 bg-amber-50/90 dark:bg-amber-950/60 border-l-4 border-amber-500 rounded-r-2xl space-y-2 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="p-1 bg-amber-500 text-white rounded-lg text-xs font-black">⚠️</span>
                          <span className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-200">
                            Raised Query / Loan Problem Details
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                          Raised By: {l.queryRaisedBy || "Admin / Staff"} ({l.queryRaisedDate || "Recent"})
                        </span>
                      </div>

                      <div className="p-3 bg-white/80 dark:bg-gray-900/80 rounded-xl border border-amber-200 dark:border-amber-800/60">
                        <p className="text-xs font-extrabold text-amber-950 dark:text-amber-100 whitespace-pre-wrap">
                          "{l.queryNote || "Query details pending."}"
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                        <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                          Note: This query is visible to Staff, DSA Partner, Branch, and Admin. Please provide required clarifications/documents.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setQueryModalLoan(l);
                              setQueryInputText(l.queryNote || "");
                            }}
                            className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow"
                          >
                            Update Query
                          </button>
                          <button
                            onClick={() => handleResolveQuery(l.id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow"
                          >
                            ✓ Mark Resolved (Under Process)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Attachment Management segment */}
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Sanction Letter column */}
                    <div className="bg-gray-50/50 dark:bg-gray-950 p-3.5 rounded-xl border border-gray-200/50 dark:border-gray-800/50 space-y-2">
                      <span className="text-[11px] font-bold text-gray-400 block uppercase">Official Sanction Document</span>
                      {l.sanctionFile ? (
                        <div className="flex items-center justify-between text-xs bg-white dark:bg-gray-900 p-2 rounded-lg border border-gray-100 dark:border-gray-800">
                          <span className="truncate max-w-[70%] font-semibold">📎 {l.sanctionFile}</span>
                          <a href={l.sanctionFileData} download={l.sanctionFile} className="text-blue-600 hover:underline font-bold">Download</a>
                        </div>
                      ) : (
                        <div className="text-xs text-gray-400 italic">No official sanction document issued yet.</div>
                      )}

                      {currentRole === "admin" && !l.sanctionFile && (
                        <div className="field pt-1">
                          <label className="text-[10px] font-bold text-slate-400 block mb-1">Issue Sanction Letter (PDF/Image)</label>
                          <input
                            type="file"
                            onChange={(e) => handleAdminSanctionLetter(l.id, e)}
                            className="text-[10px] text-gray-500 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    {/* Operational Proofs column (Staff Upload, Admin Approves) */}
                    <div className="bg-gray-50/50 dark:bg-gray-950 p-3.5 rounded-xl border border-gray-200/50 dark:border-gray-800/50 space-y-2">
                      <span className="text-[11px] font-bold text-gray-400 block uppercase">Operational Proof / Payment Screen</span>
                      
                      {/* Document Attachment Upload (Staff, DSA, or Branch) */}
                      {(isStaff || isDsa || currentRole === "branch") && (
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="text-[10px] font-bold text-gray-400 block mb-1">Attach ID Documents</label>
                            <input
                              type="file"
                              onChange={(e) => handleFileUpload(l.id, "doc", e)}
                              className="text-[9px] text-gray-400 block"
                            />
                            {l.uploadedDocName && <span className="text-[10px] block truncate text-blue-600 mt-1 font-semibold">✓ {l.uploadedDocName} ({l.docApproval})</span>}
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-gray-400 block mb-1">Payment/Fee Screenshot</label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileUpload(l.id, "screenshot", e)}
                              className="text-[9px] text-gray-400 block"
                            />
                            {l.processingScreenshot && <span className="text-[10px] block text-blue-600 mt-1 font-semibold">✓ Screen Attached ({l.processingScreenshotApproval})</span>}
                          </div>
                        </div>
                      )}

                      {/* Admin View and Approval Controls */}
                      {currentRole === "admin" && (
                        <div className="space-y-2">
                          {l.uploadedDocName ? (
                            <div className="flex items-center justify-between text-xs bg-white dark:bg-gray-900 p-2 rounded-lg border">
                              <span className="truncate max-w-[60%] font-semibold">📎 doc: {l.uploadedDocName}</span>
                              <div className="flex gap-2">
                                <a href={l.uploadedDocData} download={l.uploadedDocName} className="text-blue-600 hover:underline">Download</a>
                                <button
                                  onClick={() => handleApproveAttachment(l.id, "doc", l.docApproval !== "Approved")}
                                  className={`font-bold ${l.docApproval === "Approved" ? "text-rose-500" : "text-emerald-500"}`}
                                >
                                  {l.docApproval === "Approved" ? "Revoke" : "Approve"}
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {l.processingScreenshot ? (
                            <div className="flex items-center justify-between text-xs bg-white dark:bg-gray-900 p-2 rounded-lg border">
                              <span className="font-semibold">📎 Payment Screenshot Attached</span>
                              <div className="flex gap-2">
                                <a href={l.processingScreenshot} download="payment_proof.png" className="text-blue-600 hover:underline">Download</a>
                                <button
                                  onClick={() => handleApproveAttachment(l.id, "screenshot", l.processingScreenshotApproval !== "Approved")}
                                  className={`font-bold ${l.processingScreenshotApproval === "Approved" ? "text-rose-500" : "text-emerald-500"}`}
                                >
                                  {l.processingScreenshotApproval === "Approved" ? "Revoke" : "Approve"}
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {!l.uploadedDocName && !l.processingScreenshot && (
                            <div className="text-xs text-gray-400 italic">No files submitted by Field Officer yet.</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Post-Disbursement & File Closure Flow (Pay processing charges, Upload loan receipt, Admin Approval, Close File) */}
                  {(l.status === "Disbursed" || l.status === "Closed") && (
                    <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckSquare className="w-4 h-4 text-emerald-500 animate-pulse" />
                          Post-Disbursement & Closure Actions
                        </span>
                        <span className="text-[10px] bg-blue-600/10 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wide">
                          File Stage
                        </span>
                      </div>

                      {/* DSA Commission Display Banner - ONLY visible to DSA or Admin, hidden from Staff */}
                      {!isStaff && (isDsa || currentRole === "admin") && (
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 rounded-xl flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider block">DSA Commission Status</span>
                            <span className="text-base font-extrabold font-mono text-emerald-700 dark:text-emerald-300">
                              ₹{l.dsaCommissionAmount ? parseFloat(l.dsaCommissionAmount).toLocaleString("en-IN") : Math.round((parseFloat(l.amount || "0") * 2.5) / 100).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide">
                            {l.status === "Closed" ? "Commission Released" : "Earned Commission"}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {/* Column 1: Upload Disbursed Loan Receipt & Processing Charge Payment */}
                        <div className="space-y-3">
                          <p className="font-bold text-gray-700 dark:text-gray-300 uppercase text-[10px] tracking-wider">1. Post-Disbursement Uploads</p>
                          
                          {/* Disbursed Loan Receipt */}
                          <div className="bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
                            <span className="font-bold text-gray-800 dark:text-white block text-[11px]">A. Official Bank/NBFC Loan Receipt</span>
                            {l.disbursedLoanReceiptName || l.loanReceiptName ? (
                              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 p-2 rounded-lg text-[10px] font-semibold flex items-center justify-between">
                                <span className="truncate max-w-[150px]">✓ {l.disbursedLoanReceiptName || l.loanReceiptName}</span>
                                <a href={l.disbursedLoanReceiptData || l.loanReceiptData} download={l.disbursedLoanReceiptName || l.loanReceiptName} className="underline text-blue-600 font-bold">Download</a>
                              </div>
                            ) : (
                              <div>
                                <input
                                  type="file"
                                  id={`disbursed-receipt-${l.id}`}
                                  accept="image/*,application/pdf"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                      handleUploadDisbursedLoanReceipt(l.id, file.name, event.target?.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }}
                                />
                                <button
                                  onClick={() => document.getElementById(`disbursed-receipt-${l.id}`)?.click()}
                                  className="w-full bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 text-gray-800 dark:text-white font-bold py-2 rounded-lg text-[10px] uppercase tracking-wider transition cursor-pointer text-center"
                                >
                                  📄 Upload Bank Loan Receipt
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Pay Processing Charge & Payment Receipt */}
                          <div className="bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
                            <span className="font-bold text-gray-800 dark:text-white block text-[11px]">B. Processing Charge Payment & Uploads</span>
                            {l.processingChargePaid ? (
                              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 p-2.5 rounded-lg text-[10px] space-y-1">
                                <span className="font-bold block">✓ Processing Charge Paid</span>
                                {l.processingPaymentReceiptName && (
                                  <a href={l.processingPaymentReceiptData} download={l.processingPaymentReceiptName} className="underline text-blue-600 font-bold block truncate">
                                    Screenshot: {l.processingPaymentReceiptName}
                                  </a>
                                )}
                                <span className="text-[9px] uppercase font-bold text-amber-600 block">Approval: {l.processingPaymentReceiptApproved || l.receiptApproved || "Pending"}</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setActivePayModalLoan(l);
                                  setModalLoanReceipt(null);
                                  setModalPaymentScreenshot(null);
                                }}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-[11px] uppercase tracking-wider transition cursor-pointer text-center shadow flex items-center justify-center gap-1"
                              >
                                💳 Pay Processing Charge (अकाउंट विवरण व रसीद अपलोड)
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Column 2: Verification & File Closure */}
                        <div className="space-y-3">
                          <p className="font-bold text-gray-700 dark:text-gray-300 uppercase text-[10px] tracking-wider">2. Admin Verification Desk</p>
                          
                          {/* Admin Verification Controls */}
                          {currentRole === "admin" && l.processingChargePaid && (l.receiptApproved !== "Approved" && l.processingPaymentReceiptApproved !== "Approved") && (
                            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-3 rounded-xl space-y-2">
                              <span className="font-bold text-amber-700 dark:text-amber-400 block text-[11px]">ADMIN VERIFICATION REQUIRED:</span>
                              <p className="text-gray-600 text-[10px]">Verify processing charge payment receipt before permitting file closure.</p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleApproveReceipt(l.id, true)}
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded text-[10px] uppercase cursor-pointer"
                                >
                                  Approve Payment
                                </button>
                                <button
                                  onClick={() => handleApproveReceipt(l.id, false)}
                                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-1.5 rounded text-[10px] uppercase cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          )}

                          {/* File Closure Trigger Option */}
                          {l.status === "Disbursed" ? (
                            (l.receiptApproved === "Approved" || l.processingPaymentReceiptApproved === "Approved" || currentRole === "admin") ? (
                              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 p-3 rounded-xl text-center space-y-2">
                                <span className="font-bold text-emerald-800 dark:text-emerald-400 block text-[11px]">✓ Verification Cleared</span>
                                <p className="text-gray-500 text-[10px]">All post-disbursement receipts verified. File ready for final closure.</p>
                                <button
                                  onClick={() => handleCloseFile(l.id)}
                                  className="w-full bg-slate-900 hover:bg-slate-950 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl text-[11px] uppercase tracking-wider transition cursor-pointer shadow"
                                >
                                  Close Loan File (Mark Closed)
                                </button>
                              </div>
                            ) : (
                              <div className="bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl text-center border">
                                <span className="text-gray-400 italic text-[11px] block">Awaiting payment verification to close file.</span>
                              </div>
                            )
                          ) : (
                            <div className="bg-gray-100 dark:bg-gray-900 p-3.5 rounded-xl text-center border border-gray-200 dark:border-gray-800">
                              <span className="font-bold text-gray-600 dark:text-gray-300 block text-[11px]">🔒 LOAN FILE CLOSED</span>
                              <p className="text-gray-400 text-[10px] mt-0.5">Application pipeline archived. Commission & payouts finalized.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}

            {activeLoans.length === 0 && (
              <div className="bg-gray-50 dark:bg-gray-900/30 text-center py-10 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Landmark className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <span className="text-sm font-semibold text-gray-500">No loan files found under this category filter.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pay Processing Charge Modal */}
      {activePayModalLoan && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/40 rounded-2xl text-blue-600 dark:text-blue-400">
                  <Landmark className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">Pay Processing Charge & Upload Receipts</h3>
                  <p className="text-xs text-gray-500">Loan File ID: <span className="font-mono font-bold text-blue-600">{activePayModalLoan.id}</span></p>
                </div>
              </div>
              <button
                onClick={() => {
                  setActivePayModalLoan(null);
                  setModalLoanReceipt(null);
                  setModalPaymentScreenshot(null);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Loan Overview Badge */}
            <div className="bg-slate-50 dark:bg-gray-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-gray-800 text-xs space-y-1">
              <div className="flex justify-between font-bold text-gray-800 dark:text-gray-200">
                <span>Customer: {activePayModalLoan.client}</span>
                <span>Amount: ₹{parseFloat(activePayModalLoan.amount || "0").toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-[11px]">
                <span>Bank: {activePayModalLoan.bank}</span>
                <span>Type: {activePayModalLoan.type}</span>
              </div>
            </div>

            {/* Company Official Bank Account Info Box (Account Number & IFSC Code) */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4.5 rounded-2xl shadow-md space-y-3 border border-blue-800">
              <div className="flex items-center justify-between border-b border-blue-800/80 pb-2">
                <span className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Company Bank Account Details (प्रोसेसिंग शुल्क खाता)
                </span>
                <span className="text-[10px] bg-blue-500/20 text-blue-200 px-2 py-0.5 rounded font-mono font-bold">VERIFIED</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-blue-300 block">Account Holder Name</span>
                  <span className="font-bold text-white">Vishal Enterprises Pvt Ltd</span>
                </div>
                <div>
                  <span className="text-[10px] text-blue-300 block">Bank Name</span>
                  <span className="font-bold text-white">HDFC Bank Ltd</span>
                </div>
                <div>
                  <span className="text-[10px] text-blue-300 block">Account Number</span>
                  <span className="font-mono font-extrabold text-amber-300 tracking-wider text-sm">50200088991122</span>
                </div>
                <div>
                  <span className="text-[10px] text-blue-300 block">IFSC Code</span>
                  <span className="font-mono font-extrabold text-amber-300 tracking-wider text-sm">HDFC0001234</span>
                </div>
              </div>

              <div className="pt-2 border-t border-blue-800/80 flex items-center justify-between text-xs">
                <span className="text-[11px] text-blue-200 font-semibold">Scan & Pay UPI ID:</span>
                <span className="font-mono font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/50">vishal.enterprises@okaxis</span>
              </div>
            </div>

            {/* Forms: 2 File Uploads */}
            <form onSubmit={handleModalSubmitPaymentAndReceipts} className="space-y-4">
              <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Upload Required Documents Below / दस्तावेज़ अपलोड करें:
              </p>

              {/* Upload 1: Bank/NBFC Official Loan Receipt */}
              <div className="border border-gray-200 dark:border-gray-700 p-3.5 rounded-2xl bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                <label className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                  1. Official Bank/NBFC Loan Receipt (लोन रसीद) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setModalLoanReceipt({ name: file.name, data: event.target?.result as string });
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                />
                {(modalLoanReceipt || activePayModalLoan.disbursedLoanReceiptName || activePayModalLoan.loanReceiptName) && (
                  <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    ✓ Attached: {modalLoanReceipt?.name || activePayModalLoan.disbursedLoanReceiptName || activePayModalLoan.loanReceiptName}
                  </p>
                )}
              </div>

              {/* Upload 2: Processing Payment Screenshot */}
              <div className="border border-gray-200 dark:border-gray-700 p-3.5 rounded-2xl bg-gray-50/50 dark:bg-gray-800/40 space-y-2">
                <label className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                  2. Processing Fee Payment Screenshot (पेमेंट स्क्रीनशॉट / स्लिप) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setModalPaymentScreenshot({ name: file.name, data: event.target?.result as string });
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                />
                {(modalPaymentScreenshot || activePayModalLoan.processingPaymentReceiptName) && (
                  <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    ✓ Attached: {modalPaymentScreenshot?.name || activePayModalLoan.processingPaymentReceiptName}
                  </p>
                )}
              </div>

              {/* DSA Commission Callout Notice - ONLY visible to DSA or Admin, hidden from Staff */}
              {!isStaff && (isDsa || currentRole === "admin") && (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3 rounded-2xl text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                  <div>
                    <span className="font-bold block">DSA Commission Status:</span>
                    <span>Commission credited to DSA ID portal on submission!</span>
                  </div>
                  <span className="font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400 bg-white dark:bg-gray-900 px-2.5 py-1 rounded-xl shadow-sm border">
                    ₹{Math.round((parseFloat(activePayModalLoan.amount || "0") * 2.5) / 100).toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActivePayModalLoan(null);
                    setModalLoanReceipt(null);
                    setModalPaymentScreenshot(null);
                  }}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-2xl text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs transition shadow-lg cursor-pointer"
                >
                  Submit Payment & Receipts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Apply Modal Bank Lead Generation Modal */}
      {applyModalBank && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="bg-gray-900 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-400/30">
                  {applyModalBank.category} Lead Generation
                </span>
                <h3 className="font-bold text-xl text-white mt-1">
                  Apply via {applyModalBank.name}
                </h3>
              </div>
              <button
                onClick={() => setApplyModalBank(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer transition"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDirectBankLeadSubmit} className="p-5 space-y-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Enter applicant information to register a tracked lead in your CRM database and open the partner application portal.
              </p>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Customer 10-Digit Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={leadMobile}
                  onChange={(e) => setLeadMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Requested Loan Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={leadAmount}
                  onChange={(e) => setLeadAmount(e.target.value)}
                  placeholder="500000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setApplyModalBank(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Create Lead & Open Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Query Raised Input Modal */}
      {queryModalLoan && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-lg">
                  ⚠️
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-gray-900 dark:text-white">
                    Raise Query / Report Loan Issue
                  </h3>
                  <p className="text-xs text-gray-500">
                    Loan ID: <span className="font-mono font-bold text-blue-600">{queryModalLoan.id}</span> | Client: {queryModalLoan.client}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setQueryModalLoan(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">
                Enter Query / Problem Details (Visible to Staff, DSA & Branch):
              </label>
              <textarea
                rows={4}
                value={queryInputText}
                onChange={(e) => setQueryInputText(e.target.value)}
                placeholder="e.g. Bank statement for last 6 months missing, CIBIL score clarification needed, Aadhaar photo blur, low income eligibility..."
                className="w-full p-3 text-xs border border-gray-200 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
              />
              <p className="text-[11px] text-amber-600 font-medium">
                Note: Setting a query will update the loan status to "Query Raised". Staff, DSA, and Branch will see this exact query message when checking their loan status.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setQueryModalLoan(null)}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveQuery}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer"
              >
                Submit Query & Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Inspection Modal */}
      {inspectUserId && (
        <UserDetailsModal
          userType={inspectUserId.type}
          userId={inspectUserId.id}
          dbState={dbState}
          onClose={() => setInspectUserId(null)}
          onUpdateDb={onUpdateDb}
          currentRole={currentRole}
        />
      )}
    </div>
  );
}
