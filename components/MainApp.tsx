import React, { useState, useRef } from "react";
import ReportView, { SubmittedProfileData } from "./ReportView";
import FormInterface from "./FormInterface";
import { Send, AlertTriangle, RefreshCw, Loader2 } from "lucide-react";

interface MainAppProps {
  onReturnHome?: () => void;
}

interface SubmissionReceipt {
  submissionId: string;
  submittedAt: string;
  message: string;
  formData: SubmittedProfileData;
}

const MainApp = ({ onReturnHome }: MainAppProps) => {
  const [view, setView] = useState<'form' | 'submitting' | 'confirmed' | 'error'>('form');
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSubmitProfile = async (formData: SubmittedProfileData) => {
    try {
      localStorage.setItem('minus_user_temp_data', JSON.stringify(formData));
    } catch {
      // Ignore storage errors in restricted environments
    }

    setView('submitting');
    setErrorMessage("");
    setReceipt(null);

    if (abortControllerRef.current) abortControllerRef.current.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort();
      setErrorMessage("Submission timed out. Please check your connection and try again.");
      setView('error');
    }, 15000);

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formData }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit your profile right now.");
      }

      try {
        localStorage.removeItem('minus_user_temp_data');
      } catch {
        // Ignore storage cleanup errors
      }

      setReceipt({
        submissionId: data.submissionId,
        submittedAt: data.submittedAt,
        message: data.message,
        formData,
      });
      setView('confirmed');
    } catch (error: unknown) {
      clearTimeout(timeoutId);
      const errObj = error as { name?: string; message?: string };
      if (errObj?.name === 'AbortError') return;

      setErrorMessage(errObj?.message || "Submission failed. Please try again.");
      setView('error');
    }
  };

  const handleRetry = () => {
    setErrorMessage("");
    setView('form');
  };

  const handleNewSubmission = () => {
    setReceipt(null);
    setErrorMessage("");
    setView('form');
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  };

  if (view === 'error') {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-4 sm:px-6 py-8 overflow-x-clip">
        <div className="bg-white border-4 border-neo-red p-5 sm:p-8 max-w-lg w-full shadow-[6px_6px_0px_0px_#000000] sm:shadow-[12px_12px_0px_0px_#000000] text-center">
          <div className="inline-block p-3 sm:p-4 bg-neo-red border-4 border-black mb-5 sm:mb-6">
            <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-heading uppercase text-black mb-4">
            Submission Failed
          </h2>
          <div className="bg-neutral-100 border-2 border-black p-4 mb-6 sm:mb-8 font-mono text-xs sm:text-sm text-red-600 break-words font-bold">
            {errorMessage}
          </div>
          <button
            onClick={handleRetry}
            className="bg-black text-white px-6 py-3.5 sm:px-8 sm:py-4 min-h-[44px] font-bold font-heading uppercase tracking-widest border-4 border-black hover:bg-white hover:text-black hover:translate-x-1 hover:translate-y-1 transition-all flex items-center justify-center gap-2 mx-auto w-full"
          >
            <RefreshCw className="w-5 h-5" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  if (view === 'submitting') {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-4 sm:px-6 py-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid opacity-20"></div>
        <div className="relative z-10 bg-paper text-black border-4 border-black p-6 sm:p-10 max-w-md w-full shadow-[6px_6px_0px_0px_#00E699] sm:shadow-[12px_12px_0px_0px_#00E699] text-center">
          <div className="inline-block border-4 border-black p-3.5 sm:p-4 mb-5 sm:mb-6 bg-neo-yellow transform -rotate-3">
            <Send className="w-9 h-9 sm:w-10 sm:h-10 text-black" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-black uppercase mb-2">Submitting</h2>
          <p className="font-mono text-xs font-bold text-slate-600 uppercase tracking-widest mb-6">
            Sending profile to Minus review queue
          </p>
          <div className="flex items-center justify-center gap-2 font-mono text-xs font-bold text-black">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Validating details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'confirmed' && receipt) {
    return (
      <ReportView
        submissionId={receipt.submissionId}
        submittedAt={receipt.submittedAt}
        message={receipt.message}
        data={receipt.formData}
        onNewSubmission={handleNewSubmission}
        onReturnHome={onReturnHome}
      />
    );
  }

  return (
    <div className="min-h-screen bg-obsidian w-full flex flex-col justify-center items-center relative pt-24 pb-20 sm:pb-12 md:py-12 px-4 sm:px-6 lg:px-8 overflow-x-clip">
      <div className="absolute inset-0 bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none"></div>
      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center">
        <FormInterface onSubmit={handleSubmitProfile} />
      </div>
    </div>
  );
};

export default MainApp;
