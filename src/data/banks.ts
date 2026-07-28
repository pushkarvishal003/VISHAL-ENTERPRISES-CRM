export interface BankNbfc {
  name: string;
  code: string;
  type: "Bank" | "NBFC";
  applyUrl: string;
  interestRate: string;
  processingFee: string;
  terms: string;
  logoColor: string;
}

export const bankNbfcList: BankNbfc[] = [
  {
    name: "Piramal Capital & Housing Finance",
    code: "PIRAMAL",
    type: "NBFC",
    applyUrl: "https://www.urbanmoney.com/personal-loan/piramal-finance/apply-online?partnerId=NjE4ODI2",
    interestRate: "Starting @ 10.50% p.a.",
    processingFee: "1.0% - 2.0%",
    terms: "Official Channel Partner (ID: NjE4ODI2). Fast track personal, business & home loan disbursals.",
    logoColor: "from-red-600 via-rose-700 to-amber-700"
  },
  {
    name: "Bajaj Finance (Bajaj Finserv)",
    code: "BAJAJ",
    type: "NBFC",
    applyUrl: "https://www.bajajfinserv.in/loans",
    interestRate: "Starting @ 11.00% p.a.",
    processingFee: "1.5% - 2.5%",
    terms: "Collateral-free business & personal loans disbursed in under 24 hours.",
    logoColor: "from-blue-800 to-indigo-900"
  },
  {
    name: "L&T Finance",
    code: "LTF",
    type: "NBFC",
    applyUrl: "https://www.ltfs.com/",
    interestRate: "Starting @ 11.50% p.a.",
    processingFee: "1.0% - 2.0%",
    terms: "Simplified personal, SME, rural and housing loans with digital KYC verification.",
    logoColor: "from-amber-600 to-orange-600"
  },
  {
    name: "Hero FinCorp",
    code: "HERO",
    type: "NBFC",
    applyUrl: "https://www.herofincorp.com/",
    interestRate: "Starting @ 11.25% p.a.",
    processingFee: "1.5% - 2.0%",
    terms: "Instant instant digital personal loans up to ₹5 Lakhs.",
    logoColor: "from-rose-700 to-red-800"
  },
  {
    name: "Tata Capital",
    code: "TATA",
    type: "NBFC",
    applyUrl: "https://www.tatacapital.com/online-loans.html",
    interestRate: "Starting @ 10.99% p.a.",
    processingFee: "Up to 2.0%",
    terms: "Multi-channel support with custom pocket-friendly EMI schedules.",
    logoColor: "from-sky-700 to-blue-900"
  },
  {
    name: "Indifi Technologies",
    code: "INDIFI",
    type: "NBFC",
    applyUrl: "https://www.indifi.com/",
    interestRate: "Starting @ 12.00% p.a.",
    processingFee: "1.5% - 2.0%",
    terms: "Unsecured business loans for MSMEs and retailers with zero collateral.",
    logoColor: "from-teal-700 to-emerald-800"
  },
  {
    name: "Credit Sea",
    code: "CREDITSEA",
    type: "NBFC",
    applyUrl: "https://www.creditsea.com/",
    interestRate: "Starting @ 12.50% p.a.",
    processingFee: "2.0%",
    terms: "Instant short-term micro personal credit for salaried individuals.",
    logoColor: "from-cyan-700 to-blue-800"
  },
  {
    name: "Prefr",
    code: "PREFR",
    type: "NBFC",
    applyUrl: "https://prefr.com/",
    interestRate: "Starting @ 11.99% p.a.",
    processingFee: "1.5% - 2.5%",
    terms: "Paperless digital personal loans up to ₹3 Lakhs.",
    logoColor: "from-purple-700 to-indigo-800"
  },
  {
    name: "Zype",
    code: "ZYPE",
    type: "NBFC",
    applyUrl: "https://www.getzype.com/",
    interestRate: "Starting @ 12.00% p.a.",
    processingFee: "1.5%",
    terms: "Instant credit line and personal loan app for quick disbursals.",
    logoColor: "from-emerald-700 to-teal-800"
  },
  {
    name: "FatakPay",
    code: "FATAKPAY",
    type: "NBFC",
    applyUrl: "https://fatakpay.com/",
    interestRate: "Starting @ 12.00% p.a.",
    processingFee: "1.0% - 2.0%",
    terms: "Financial wellness credit facility for everyday needs.",
    logoColor: "from-orange-600 to-amber-700"
  },
  {
    name: "Unity Small Finance Bank",
    code: "UNITY",
    type: "Bank",
    applyUrl: "https://theunitybank.com/",
    interestRate: "Starting @ 9.99% p.a.",
    processingFee: "1.0%",
    terms: "Small finance bank personal & micro-business loans.",
    logoColor: "from-blue-700 to-indigo-800"
  },
  {
    name: "Bhanix Finance (Cashe)",
    code: "BHANIX",
    type: "NBFC",
    applyUrl: "https://www.cashe.co.in/",
    interestRate: "Starting @ 12.00% p.a.",
    processingFee: "2.0%",
    terms: "AI-driven social loan quota digital credit line.",
    logoColor: "from-violet-700 to-purple-800"
  },
  {
    name: "ART Affordable Housing",
    code: "ART",
    type: "NBFC",
    applyUrl: "https://arthfc.com/",
    interestRate: "Starting @ 9.50% p.a.",
    processingFee: "1.0%",
    terms: "Affordable housing finance for low & middle income families.",
    logoColor: "from-stone-700 to-slate-800"
  },
  {
    name: "Aavas Financiers",
    code: "AAVAS",
    type: "NBFC",
    applyUrl: "https://www.aavas.in/",
    interestRate: "Starting @ 9.75% p.a.",
    processingFee: "1.0%",
    terms: "Housing loans in semi-urban and rural regions.",
    logoColor: "from-sky-800 to-blue-900"
  },
  {
    name: "Aditya Birla Housing Finance",
    code: "ABHFC",
    type: "NBFC",
    applyUrl: "https://homefinance.adityabirlacapital.com/",
    interestRate: "Starting @ 9.25% p.a.",
    processingFee: "0.5% - 1.0%",
    terms: "Comprehensive home construction and plot purchase financing.",
    logoColor: "from-red-800 to-rose-900"
  },
  {
    name: "UrbanMoney LAP Channel",
    code: "URBANMONEY",
    type: "NBFC",
    applyUrl: "https://www.urbanmoney.com/",
    interestRate: "Starting @ 9.00% p.a.",
    processingFee: "1.0%",
    terms: "High value Loan Against Property via national partner channels.",
    logoColor: "from-amber-700 to-yellow-800"
  },
  {
    name: "Credit Card Instant Apply Channel",
    code: "CREDITCARD",
    type: "Bank",
    applyUrl: "https://www.urbanmoney.com/credit-cards",
    interestRate: "Starting @ 0% for 45 Days",
    processingFee: "Nil to ₹500",
    terms: "Instant credit card digital processing with lifetime free options.",
    logoColor: "from-blue-600 to-cyan-700"
  }
];

export const loanTypes: Record<string, string[]> = {
  "Personal Loan": [
    "Aadhaar Card",
    "PAN Card",
    "Mobile Number Linked to Aadhaar",
    "Last 3 Months Bank Statement",
    "Last 3 Months Salary Slips",
    "Current Address Proof",
    "Passport-size Photograph"
  ],
  "Business Loan": [
    "Applicant & Co-Applicant Aadhaar Card",
    "Applicant & Co-Applicant PAN Card",
    "Business Proof (GST / ITR / Udyam / Gumasta Certificate)",
    "Last 12 Months Current Account Bank Statement",
    "Last 2 Years Business ITR with Balance Sheet",
    "Office Address Proof & Photo"
  ],
  "Home Loan": [
    "Aadhaar Card & PAN Card",
    "Passport-size Photographs",
    "Last 6 Months Bank Statement (Salary/Savings Account)",
    "Last 3 Months Salary Slips & Form 16",
    "ITR with Computation of Income (last 2 years for Self-Employed)",
    "Property Title Documents (Agreement to Sale, Layout Blueprint, NOC)"
  ],
  "Loan Against Property (LAP)": [
    "Aadhaar Card & PAN Card",
    "Property Registered Deed & Approved blue print map",
    "Last 6 Months updated Bank Statement",
    "Business Proof / Income Statements (Salary slips or ITR)",
    "Existing Loan Track Record (if any)"
  ],
  "Car Loan": [
    "Aadhaar Card & PAN Card",
    "Last 3 Months Bank Statement",
    "Income Proof (Salary Slip or ITR)",
    "Vehicle Proforma Invoice & RC of old vehicle (if used car loan)"
  ],
  "Used Car Loan": [
    "Aadhaar Card & PAN Card",
    "Existing RC, Car Insurance Certificate",
    "Last 3 Months Bank Statement",
    "Income Proof (Salary slip or Form 16 / ITR)"
  ],
  "Two Wheeler Loan": [
    "Aadhaar Card & PAN Card",
    "Recent Photograph",
    "Last 3 Months Savings Account Bank Statement",
    "Address Proof"
  ],
  "Education Loan": [
    "Aadhaar Card & PAN Card (Student and Co-borrower)",
    "Academic Records (10th/12th/Graduation Certificates)",
    "Confirmed Admission Letter from College/University",
    "Detailed Course Fee Structure Blueprint",
    "Co-borrower Income Proof (ITR & Bank Statements)"
  ],
  "Gold Loan": [
    "Aadhaar Card & PAN Card",
    "Recent passport size photo",
    "Gold ornaments/valuables declaration"
  ],
  "Working Capital Loan": [
    "Aadhaar Card & PAN Card of Partners/Directors",
    "Business registration cert & GSTIN profile",
    "Last 12 Months Cash Credit/Current account statement",
    "ITR & audited financial reports (last 3 years)"
  ],
  "Machinery Loan": [
    "Aadhaar Card & PAN Card of Key promoters",
    "Quotation invoice of machinery to be purchased"
  ],
  "MSME Loan": [
    "Aadhaar Card & PAN Card",
    "Udyam Registration Certificate",
    "GST Returns for last 12 months",
    "Bank statements and ITR with financial reports"
  ],
  "Credit Card": [
    "Aadhaar Card & PAN Card",
    "Last 3 Months Salary Slips (for salaried)",
    "ITR for last 2 years (for self-employed)",
    "Existing Credit Card statement (if applying Card-on-Card)"
  ]
};

export const defaultPermissions: Record<string, string[]> = {
  "Manager": ["Dashboard", "Customer Management", "Loan Management", "Employee Management", "Reports", "Notifications"],
  "Branch Manager": ["Dashboard", "Customer Management", "Loan Management", "Reports", "DSA Partner Panel", "Notifications"],
  "Team Leader": ["Dashboard", "Customer Management", "Loan Management", "Notifications"],
  "Loan Officer": ["Customer Management", "Loan Management", "Notifications"],
  "Sales Executive": ["Customer Management", "Loan Management", "Notifications"],
  "DSA": ["DSA Partner Panel", "Customer Management", "Loan Management", "Notifications"],
  "Field Executive": ["Customer Management", "Notifications"],
  "Telecaller": ["Customer Management", "Notifications"],
  "Accountant": ["Dashboard", "Commission Management", "Reports", "Notifications"],
  "HR Executive": ["Employee Management", "Reports", "Notifications"]
};
