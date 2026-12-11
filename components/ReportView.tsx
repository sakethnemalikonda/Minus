import React from "react";
import {
  CheckCircle2,
  Download,
  Home,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  Clock,
} from "lucide-react";

interface RequirementItem {
  amount: number;
  tenure: number;
}

interface LoanItem {
  type?: string;
  lender?: string;
  outstanding: number;
  interestRate: number;
  emi: number;
  tenure: number;
}

interface CreditCardItem {
  bank?: string;
  limit: number;
  outstanding: number;
  dueDate?: string;
}

interface BnplItem {
  provider?: string;
  outstanding: number;
  emi: number;
  tenure: number;
}

export interface SubmittedProfileData {
  name: string;
  phone: string;
  email: string;
  occupation: string;
  income: number;
  cibilScore?: number;
  hasMonthlyNeeds?: string;
  monthlyRequirements?: RequirementItem[];
  hasFD?: string;
  fdBank?: string;
  fdAmount?: number;
  fdInterest?: number;
  fdTenure?: number;
  hasRD?: string;
  rdBank?: string;
  rdAmount?: number;
  rdTenure?: number;
  hasSavings?: string;
  savingsAmount?: number;
  physicalAssets?: string;
  hasLoans?: string;
  loans?: LoanItem[];
  hasCreditCards?: string;
  creditCards?: CreditCardItem[];
  hasBNPL?: string;
  bnplPlans?: BnplItem[];
  termsAgreed?: boolean;
  termsAgreedAt?: string;
}

interface ReportViewProps {
  submissionId: string;
  submittedAt: string;
  message: string;
  data: SubmittedProfileData;
  onNewSubmission: () => void;
  onReturnHome?: () => void;
}

const formatINR = (val?: number) => {
  if (typeof val !== "number" || !Number.isFinite(val)) return "₹0";
  return `₹${new Intl.NumberFormat("en-IN").format(val)}`;
};

const ReportView = ({
  submissionId,
  submittedAt,
  message,
  data,
  onNewSubmission,
  onReturnHome,
}: ReportViewProps) => {
  const formattedDate = new Date(submittedAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const requirements = data.monthlyRequirements || [];
  const loans = data.loans || [];
  const creditCards = data.creditCards || [];
  const bnplPlans = data.bnplPlans || [];

  return (
    <div className="min-h-screen bg-obsidian text-slate-50 relative overflow-x-clip">
      <style>{`
        @media print {
          @page { margin: 10mm; }
          body {
            background-color: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          .fixed { display: none !important; }
          .min-h-screen {
            min-height: auto !important;
            background: white !important;
            padding: 0 !important;
          }
          #confirmation-container,
          .system-status-card {
            background: white !important;
            border: 2px solid black !important;
            color: black !important;
            box-shadow: none !important;
          }
          .system-status-card * {
            color: black !important;
            border-color: black !important;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 pb-24 sm:pb-32 pt-24 sm:pt-32">
        {/* Status Header Card */}
        <div className="system-status-card bg-neutral-900 border-2 border-white p-4 sm:p-6 md:p-8 shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] sm:shadow-neo">
          <div className="flex flex-wrap justify-between items-start gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div className="bg-neo-mint text-black px-3 py-1 font-mono text-xs font-bold border-2 border-black break-all sm:break-normal">
              SUBMISSION ID: {submissionId}
            </div>
            <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-neo-mint shrink-0" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-heading font-black uppercase leading-none mb-4 tracking-tight">
            Details Submitted <br />
            <span className="text-neo-mint">For Team Review</span>
          </h1>
          <p className="text-slate-300 font-mono text-xs sm:text-sm border-t border-dashed border-white/20 pt-4">
            Received on {formattedDate} • Reviewed manually by the Minus team
          </p>
        </div>

        {/* Confirmation & Summary Card */}
        <div
          id="confirmation-container"
          className="bg-paper text-black border-4 border-black p-4 sm:p-6 md:p-10 shadow-[6px_6px_0px_0px_#00E699] sm:shadow-[12px_12px_0px_0px_#00E699] space-y-6 sm:space-y-8"
        >
          {/* Confirmation Notice */}
          <div className="bg-neo-yellow border-4 border-black p-4 sm:p-6 shadow-[4px_4px_0px_0px_black]">
            <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
              <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-black shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="font-heading font-black text-xl sm:text-2xl uppercase mb-2">
                  What Happens Next
                </h2>
                <p className="font-mono text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                  {message}
                </p>
                <div className="mt-4 pt-4 border-t-2 border-black/20 flex flex-wrap gap-3 sm:gap-6 font-mono text-xs font-bold">
                  <span className="inline-flex items-center gap-2 break-all sm:break-normal">
                    <Phone className="w-4 h-4 shrink-0" /> {data.phone}
                  </span>
                  <span className="inline-flex items-center gap-2 break-all sm:break-normal">
                    <Mail className="w-4 h-4 shrink-0" /> {data.email}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" /> Manual human review
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Submitted Profile Summary */}
          <div>
            <h3 className="font-heading font-black text-lg sm:text-xl uppercase border-b-4 border-black pb-2 mb-4">
              Submitted Profile Summary
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div className="bg-white border-2 border-black p-4 space-y-1.5 break-words">
                <p className="font-heading font-black text-sm uppercase text-slate-500">
                  Identity &amp; Cashflow
                </p>
                <p><strong>Name:</strong> {data.name}</p>
                <p><strong>Occupation:</strong> {data.occupation}</p>
                <p><strong>Monthly Income:</strong> {formatINR(data.income)}</p>
                <p>
                  <strong>CIBIL Score:</strong>{" "}
                  {data.cibilScore && data.cibilScore > 0 ? data.cibilScore : "Not provided"}
                </p>
              </div>

              <div className="bg-white border-2 border-black p-4 space-y-1.5">
                <p className="font-heading font-black text-sm uppercase text-slate-500">
                  Assets &amp; Buffers
                </p>
                <p>
                  <strong>Fixed Deposit:</strong>{" "}
                  {data.hasFD === "Yes"
                    ? `${formatINR(data.fdAmount)} @ ${data.fdInterest || 0}% (${data.fdBank || "Bank"})`
                    : "No"}
                </p>
                <p>
                  <strong>Recurring Deposit:</strong>{" "}
                  {data.hasRD === "Yes"
                    ? `${formatINR(data.rdAmount)}/mo (${data.rdBank || "Bank"})`
                    : "No"}
                </p>
                <p>
                  <strong>Idle Savings:</strong>{" "}
                  {data.hasSavings === "Yes" ? formatINR(data.savingsAmount) : "No"}
                </p>
                {data.physicalAssets && (
                  <p><strong>Physical Assets:</strong> {data.physicalAssets}</p>
                )}
              </div>
            </div>
          </div>

          {/* Compulsory Monthly Obligations */}
          <div className="bg-white border-2 border-black p-4 font-mono text-xs">
            <p className="font-heading font-black text-sm uppercase text-slate-500 mb-2">
              Compulsory Monthly Obligations ({requirements.length})
            </p>
            {requirements.length === 0 ? (
              <p className="text-slate-600">None reported.</p>
            ) : (
              <ul className="space-y-1">
                {requirements.map((req, idx) => (
                  <li key={idx}>
                    Requirement #{idx + 1}: <strong>{formatINR(req.amount)}/mo</strong> for{" "}
                    {req.tenure} months
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Liabilities Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
            <div className="bg-white border-2 border-black p-4">
              <p className="font-heading font-black text-sm uppercase text-slate-500 mb-2">
                Active Loans ({loans.length})
              </p>
              {loans.length === 0 ? (
                <p className="text-slate-600">None reported.</p>
              ) : (
                <ul className="space-y-2">
                  {loans.map((loan, idx) => (
                    <li key={idx} className="border-t border-black/15 pt-1.5 first:border-t-0 first:pt-0">
                      <strong>{loan.type || `Loan ${idx + 1}`}</strong>
                      {loan.lender ? ` (${loan.lender})` : ""}
                      <div>{formatINR(loan.outstanding)} @ {loan.interestRate}%</div>
                      <div>EMI: {formatINR(loan.emi)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border-2 border-black p-4">
              <p className="font-heading font-black text-sm uppercase text-slate-500 mb-2">
                Credit Cards ({creditCards.length})
              </p>
              {creditCards.length === 0 ? (
                <p className="text-slate-600">None reported.</p>
              ) : (
                <ul className="space-y-2">
                  {creditCards.map((card, idx) => (
                    <li key={idx} className="border-t border-black/15 pt-1.5 first:border-t-0 first:pt-0">
                      <strong>{card.bank || `Card ${idx + 1}`}</strong>
                      <div>Outstanding: {formatINR(card.outstanding)}</div>
                      <div>Limit: {formatINR(card.limit)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border-2 border-black p-4">
              <p className="font-heading font-black text-sm uppercase text-slate-500 mb-2">
                BNPL Plans ({bnplPlans.length})
              </p>
              {bnplPlans.length === 0 ? (
                <p className="text-slate-600">None reported.</p>
              ) : (
                <ul className="space-y-2">
                  {bnplPlans.map((plan, idx) => (
                    <li key={idx} className="border-t border-black/15 pt-1.5 first:border-t-0 first:pt-0">
                      <strong>{plan.provider || `BNPL ${idx + 1}`}</strong>
                      <div>Outstanding: {formatINR(plan.outstanding)}</div>
                      <div>EMI: {formatINR(plan.emi)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-2 no-print">
          <button
            onClick={() => window.print()}
            className="group bg-white border-4 border-black p-5 sm:p-6 flex flex-col justify-between min-h-[104px] sm:h-32 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_white] transition-all"
          >
            <Download className="w-7 h-7 sm:w-8 sm:h-8 text-black group-hover:scale-110 transition-transform" />
            <span className="font-heading font-black text-base sm:text-lg uppercase text-black text-left leading-none">
              Save Summary (PDF)
            </span>
          </button>

          <button
            onClick={onNewSubmission}
            className="group bg-neo-mint border-4 border-black p-5 sm:p-6 flex flex-col justify-between min-h-[104px] sm:h-32 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_white] transition-all shadow-[4px_4px_0px_0px_white]"
          >
            <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8 text-black group-hover:scale-110 transition-transform" />
            <span className="font-heading font-black text-base sm:text-lg uppercase text-black text-left leading-none">
              Start Another Submission
            </span>
          </button>

          <button
            onClick={onReturnHome || onNewSubmission}
            className="group sm:col-span-2 lg:col-span-1 bg-neo-black border-4 border-white p-5 sm:p-6 flex flex-col justify-between min-h-[104px] sm:h-32 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#F2C94C] transition-all"
          >
            <Home className="w-7 h-7 sm:w-8 sm:h-8 text-white group-hover:text-neo-yellow group-hover:scale-110 transition-transform" />
            <span className="font-heading font-black text-base sm:text-lg uppercase text-white text-left leading-none">
              Return Home
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportView;
