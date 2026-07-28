import React, { useState } from "react";
import { ShieldCheck, Phone, Key, UserCheck, AlertCircle, RefreshCw } from "lucide-react";
import { validateUserId, validatePassword } from "../utils/validation";

interface RegistrationWizardProps {
  onSuccess: () => void;
}

export default function RegistrationWizard({ onSuccess }: RegistrationWizardProps) {
  const [step, setStep] = useState<"mobile" | "otp" | "credentials">("mobile");
  const [mobile, setMobile] = useState("");
  const [simulatedOtp, setSimulatedOtp] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const indianMobileRegex = /^[6-9]\d{9}$/;
    if (!indianMobileRegex.test(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number (e.g. 7645862234) starting with 6, 7, 8, or 9.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = await res.json();
      if (res.ok) {
        setSimulatedOtp(data.otp);
        setStep("otp");
      } else {
        setError(data.error || "Failed to trigger verification code.");
      }
    } catch (err: any) {
      setError("Network error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.length < 6) {
      setError("Verification code must be exactly 6 digits.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, otp: otpInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message);
        setStep("credentials");
      } else {
        setError(data.error || "Invalid verification code.");
      }
    } catch (err: any) {
      setError("Network error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    const uRes = validateUserId(userId);
    if (!uRes.valid) {
      setError(uRes.message || "Invalid User ID");
      return;
    }
    const pRes = validatePassword(password);
    if (!pRes.valid) {
      setError(pRes.message || "Invalid Password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, userId, password }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        onSuccess();
      } else {
        setError(data.error || "Registration failed.");
      }
    } catch (err: any) {
      setError("Network error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 bg-radial-gradient">
      <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600"></div>
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-blue-500/10 rounded-2xl text-blue-400 mb-2">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-3xl tracking-tight text-white">Vishal Enterprises</h2>
          <p className="text-slate-400 text-sm">Super Admin System Initializer</p>
        </div>

        {/* Display Simulated OTP Alert Box styled as a highly polished iOS/Android Notification Card */}
        {simulatedOtp && step === "otp" && (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-4 shadow-xl relative overflow-hidden animate-bounce">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
            <div className="pl-2 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-bold flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                  💬 MESSAGES (NOW)
                </span>
                <span className="font-mono">+91 {mobile}</span>
              </div>
              <p className="text-xs text-slate-200 text-left font-medium">
                <strong className="text-white block font-semibold mb-0.5">VISHAL-ENT OTP GATEWAY:</strong>
                Your Vishal Enterprises Admin Verification OTP code is <span className="font-mono text-base font-bold text-emerald-400 tracking-wider bg-slate-950 px-2 py-0.5 rounded border border-emerald-500/20 select-all ml-1">{simulatedOtp}</span>. Do not disclose this OTP to anyone.
              </p>
              <div className="text-[10px] text-slate-500 text-left border-t border-slate-800/60 pt-1.5 flex justify-between items-center">
                <span>Copy code to paste in the input box below.</span>
                <button 
                  type="button" 
                  onClick={() => {
                    navigator.clipboard.writeText(simulatedOtp);
                    alert("OTP copied to clipboard!");
                  }}
                  className="text-emerald-400 hover:underline font-bold"
                >
                  COPY OTP
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Step forms */}
        {step === "mobile" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Super Admin Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
                <input
                  type="tel"
                  placeholder="Enter 10-Digit Mobile"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl py-3 pl-12 pr-4 text-white placeholder-slate-600 outline-none transition text-sm font-semibold tracking-wider"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-blue-500/20 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Send Verification OTP
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Enter 6-Digit OTP Code</label>
              <div className="relative">
                <Key className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Enter 6-Digit OTP"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl py-3 pl-12 pr-4 text-white placeholder-slate-600 outline-none transition text-sm font-semibold tracking-widest text-center"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStep("mobile")}
                className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 font-semibold py-3 rounded-xl transition text-sm cursor-pointer"
              >
                Change Number
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition text-sm flex items-center justify-center gap-1 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                Verify OTP
              </button>
            </div>
          </form>
        )}

        {step === "credentials" && (
          <form onSubmit={handleRegisterCredentials} className="space-y-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 text-xs text-blue-400 text-center font-semibold">
              ✓ Mobile verified. Please define your Master credentials.
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase block">Define Super Admin User ID</label>
                <input
                  type="text"
                  placeholder="e.g. vishal_admin"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl py-2.5 px-4 text-white placeholder-slate-600 outline-none transition text-sm"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase block">Set Private Security Password</label>
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl py-2.5 px-4 text-white placeholder-slate-600 outline-none transition text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold py-3.5 rounded-xl transition shadow-lg text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Initialize CRM Database
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
