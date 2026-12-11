
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CarFront,
  ShieldCheck,
  Mail,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Loader2,
  Timer,
  KeyRound,
} from "lucide-react";

import {
  verifyVendorOtp,
  resendVendorOtp,
} from "../../Redux/Slices/VendorSlice";

const OTP_DURATION = 60;

const VerifyOtp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { loading } = useSelector((state) => state.vendor);

  const email =
    location.state?.email ||
    sessionStorage.getItem("vendorResetEmail") ||
    "";

  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(OTP_DURATION);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
      return;
    }

    sessionStorage.setItem("vendorResetEmail", email);
  }, [email, navigate]);

  // 60-second countdown timer
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  const formattedTime = `00:${String(seconds).padStart(2, "0")}`;

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(value);
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    try {
      const response = await dispatch(
        verifyVendorOtp({
          email,
          otp,
        })
      ).unwrap();

      toast.success(response.message || "OTP verified successfully!");

      navigate("/reset-password", {
        replace: true,
        state: { email },
      });
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Invalid or expired OTP"
      );
    }
  };

  const handleResend = async () => {
    if (seconds > 0 || resending) return;

    try {
      setResending(true);

      const response = await dispatch(
        resendVendorOtp({ email })
      ).unwrap();

      setOtp("");
      setSeconds(OTP_DURATION);

      toast.success(response.message || "New OTP sent successfully!");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to resend OTP"
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/70 border border-slate-100">

        {/* LEFT PANEL */}
        <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-12 text-white relative overflow-hidden">

          <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                <CarFront size={29} />
              </div>

              <div>
                <h2 className="text-2xl font-bold tracking-wide">
                  Drive<span className="text-cyan-300">Hub</span>
                </h2>
                <p className="text-xs text-blue-200">
                  Vendor Partner Portal
                </p>
              </div>
            </div>

            <div className="mt-24">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-sm text-blue-100">
                <ShieldCheck size={16} />
                Email Verification
              </span>

              <h1 className="text-5xl font-bold leading-tight mt-7">
                One more step
                <span className="block text-cyan-300">
                  to secure access.
                </span>
              </h1>

              <p className="text-blue-100/80 mt-6 text-lg leading-8 max-w-md">
                Verify your email with the one-time password sent to
                your registered email address.
              </p>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <KeyRound size={19} />
              </div>
              <div>
                <p className="font-semibold text-sm">
                  One-time password protection
                </p>
                <p className="text-xs text-blue-200 mt-1">
                  Never share your OTP with anyone
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">

            {/* MOBILE LOGO */}
            <div className="flex lg:hidden items-center justify-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-blue-700 text-white flex items-center justify-center">
                <CarFront size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Drive<span className="text-blue-700">Hub</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Vendor Partner Portal
                </p>
              </div>
            </div>

            <div className="mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-6">
                <Mail size={27} />
              </div>

              <p className="text-sm font-semibold text-blue-700 mb-2">
                OTP VERIFICATION
              </p>

              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                Verify Your Email
              </h1>

              <p className="text-slate-500 mt-3 leading-6">
                Enter the 6-digit verification code sent to:
              </p>

              <p className="font-semibold text-slate-800 mt-2 break-all">
                {email}
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-6">

              {/* OTP INPUT */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Enter 6-Digit OTP
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={handleOtpChange}
                  placeholder="• • • • • •"
                  maxLength={6}
                  required
                  className="w-full h-16 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-center text-2xl sm:text-3xl font-bold tracking-[0.65em] pl-5 outline-none transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />

                <p className="text-xs text-slate-400 mt-2">
                  Enter the OTP received in your email inbox.
                </p>
              </div>

              {/* TIMER */}
              <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center shadow-sm">
                      <Timer size={21} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        OTP expires in
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Complete verification before expiry
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xl font-bold tabular-nums ${
                      seconds <= 10 ? "text-red-600" : "text-blue-700"
                    }`}
                  >
                    {formattedTime}
                  </span>
                </div>

                <div className="w-full h-2 bg-blue-100 rounded-full mt-4 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 rounded-full transition-all duration-1000"
                    style={{
                      width: `${(seconds / OTP_DURATION) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* VERIFY BUTTON */}
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full h-14 flex items-center justify-center gap-3 cursor-pointer rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-lg shadow-blue-700/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={21} className="animate-spin" />
                    Verifying OTP...
                  </>
                ) : (
                  <>
                    Verify OTP
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>

            {/* RESEND OTP */}
            <div className="mt-7 text-center">
              <p className="text-sm text-slate-500">
                Didn't receive the OTP?
              </p>

              <button
                type="button"
                onClick={handleResend}
                disabled={seconds > 0 || resending}
                className="inline-flex items-center gap-2 mt-3 text-sm font-bold text-blue-700 hover:text-blue-900 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                {resending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Sending new OTP...
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} />
                    {seconds > 0
                      ? `Resend OTP in ${formattedTime}`
                      : "Resend OTP"}
                  </>
                )}
              </button>
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/forgot-password"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
              >
                <ArrowLeft size={17} />
                Change Email Address
              </Link>
            </div>
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={16} />
              Never share your OTP with anyone.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
