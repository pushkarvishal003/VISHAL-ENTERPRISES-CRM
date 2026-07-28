import { BankNbfc } from "../data/banks";

export function generateBankDocumentPdf(
  bank: BankNbfc,
  loanType: string,
  docList: string[],
  companyName: string = "Vishal Enterprises CRM"
) {
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${bank.name} - ${loanType} Required Document Checklist</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #1e293b;
          background: #ffffff;
          padding: 32px;
          font-size: 13px;
          line-height: 1.5;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 16px;
          margin-bottom: 24px;
        }

        .brand-title {
          font-size: 22px;
          font-weight: 800;
          color: #1e3a8a;
          letter-spacing: -0.5px;
          text-transform: uppercase;
        }

        .brand-sub {
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .doc-meta {
          text-align: right;
          font-size: 11px;
          color: #475569;
        }

        .bank-banner {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-left: 6px solid #2563eb;
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .bank-name {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
        }

        .bank-badge {
          display: inline-block;
          background: #2563eb;
          color: #ffffff;
          font-size: 10px;
          font-weight: 800;
          padding: 3px 10px;
          border-radius: 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .bank-details {
          font-size: 11px;
          color: #475569;
          margin-top: 4px;
        }

        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-bottom: 1px solid #cbd5e1;
          padding-bottom: 6px;
        }

        .checklist-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
          margin-bottom: 24px;
        }

        .checklist-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 10px 14px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }

        .checkbox {
          width: 18px;
          height: 18px;
          border: 2px solid #2563eb;
          border-radius: 4px;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .item-text {
          font-size: 12px;
          font-weight: 600;
          color: #334155;
        }

        .notes-box {
          background: #eff6ff;
          border: 1px dashed #3b82f6;
          border-radius: 10px;
          padding: 14px 18px;
          margin-bottom: 24px;
        }

        .notes-header {
          font-size: 11px;
          font-weight: 700;
          color: #1e40af;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .notes-list {
          font-size: 11px;
          color: #1e3a8a;
          padding-left: 16px;
        }

        .notes-list li {
          margin-bottom: 4px;
        }

        .footer {
          margin-top: 40px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          font-size: 10px;
          color: #94a3b8;
        }

        .signature-box {
          text-align: center;
          width: 180px;
        }

        .sig-line {
          border-bottom: 1px solid #94a3b8;
          margin-bottom: 6px;
          height: 30px;
        }

        .sig-title {
          font-size: 10px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
        }

        @media print {
          body {
            padding: 16px;
          }
          .no-print {
            display: none !important;
          }
        }
      </style>
    </head>
    <body>

      <div class="no-print" style="margin-bottom: 20px; text-align: right;">
        <button onclick="window.print()" style="background: #2563eb; color: #ffffff; border: none; padding: 10px 20px; font-weight: 700; border-radius: 8px; cursor: pointer; font-size: 12px;">
          🖨️ Print / Save PDF Document
        </button>
      </div>

      <!-- Header -->
      <div class="header">
        <div>
          <div class="brand-title">${companyName}</div>
          <div class="brand-sub">Official Loan Consultancy & Partner Verification Desk</div>
        </div>
        <div class="doc-meta">
          <div><strong>Date:</strong> ${currentDate}</div>
          <div><strong>Doc Code:</strong> DOC-${bank.code}-${loanType.replace(/\s+/g, "").toUpperCase()}</div>
          <div><strong>Status:</strong> Active Guidelines</div>
        </div>
      </div>

      <!-- Bank & Loan Banner -->
      <div class="bank-banner">
        <div>
          <span class="bank-badge">${bank.type} CHANNEL</span>
          <div class="bank-name">${bank.name} (${bank.code})</div>
          <div class="bank-details">
            <strong>Target Product:</strong> ${loanType} &bull; 
            <strong>Interest Rate:</strong> ${bank.interestRate} &bull; 
            <strong>Processing Fee:</strong> ${bank.processingFee}
          </div>
        </div>
      </div>

      <!-- Section Title -->
      <div class="section-title">
        📋 Mandatory Document Checklist for Customer File Submission
      </div>

      <!-- Checklist Items -->
      <div class="checklist-grid">
        ${docList.map(doc => `
          <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-text">${doc}</div>
          </div>
        `).join("")}
      </div>

      <!-- Special Guidelines & Terms -->
      <div class="notes-box">
        <div class="notes-header">⚠️ Channel Partner Rules & Bank Sanction Guidelines (${bank.name})</div>
        <ul class="notes-list">
          <li>${bank.terms || "All copies must be self-attested by applicant."}</li>
          <li>Aadhaar card must be linked with active mobile number for e-sign / OTP verification.</li>
          <li>Bank statement must clearly display account holder name, IFSC code, and 6-month continuous transaction log.</li>
          <li>For self-employed applicants, last 2 years ITR with Computation Sheet and Balance Sheet is required.</li>
          <li>Processing charges must be submitted via verified bank gateway screenshot upon file approval.</li>
        </ul>
      </div>

      <!-- Verification Footer -->
      <div class="footer">
        <div>
          <div>Generated via Vishal Enterprises Official CRM Portal</div>
          <div>Authorized Staff / DSA / Branch Verification Copy</div>
        </div>
        
        <div class="signature-box">
          <div class="sig-line"></div>
          <div class="sig-title">Authorized Seal & Signature</div>
        </div>
      </div>

    </body>
    </html>
  `;

  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
  } else {
    alert("Pop-up blocker active! Please allow pop-ups for this site to download/print the Bank Document Checklist PDF.");
  }
}
