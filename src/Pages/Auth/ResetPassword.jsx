
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CarFront,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Loader2,
  KeyRound,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { resetVendorPassword } from "../../Redux/Slices/VendorSlice";

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { loading } = useSelector((state) => state.vendor);

  const email =
    location.state?.email ||
    sessionStorage.getItem("vendorResetEmail") ||
    "";

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const password = formData.newPassword;

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /\d/.test(password),
    },
    {
      label: "One special character (@$!%*?&)",
      valid: /[@$!%*?&]/.test(password),
    },
  ];

  const isPasswordValid = passwordRules.every((rule) => rule.valid);

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.newPassword === formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please verify your email and OTP first");
      navigate("/forgot-password", { replace: true });
      return;
    }

    if (!isPasswordValid) {
      toast.error("Please follow all password requirements");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await dispatch(
        resetVendorPassword({
          email,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        })
      ).unwrap();

      toast.success(response.message || "Password reset successfully!");

      sessionStorage.removeItem("vendorResetEmail");

      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to reset password. Please try again."
      );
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
                Secure Password Setup
              </span>

              <h1 className="text-5xl font-bold leading-tight mt-7">
                Create your
                <span className="block text-cyan-300">
                  new password.
                </span>
              </h1>

              <p className="text-blue-100/80 mt-6 text-lg leading-8 max-w-md">
                Choose a strong password to keep your vendor account
                safe and secure.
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
                  Strong password, safer account
                </p>
                <p className="text-xs text-blue-200 mt-1">
                  Protect your business information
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
                <Lock size={27} />
              </div>

              <p className="text-sm font-semibold text-blue-700 mb-2">
                CREATE NEW PASSWORD
              </p>

              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                Reset Password
              </h1>

              <p className="text-slate-500 mt-3 leading-6">
                Create a new password for your vendor account.
              </p>

              <p className="text-sm font-semibold text-slate-700 mt-3 break-all">
                {email}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* NEW PASSWORD */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  New Password
                </label>

                <div className="relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    className="w-full h-14 pl-12 pr-12 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {/* PASSWORD RULES */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700 mb-3">
                  Password must contain:
                </p>

                <div className="space-y-2">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.label}
                      className="flex items-center gap-2 text-xs"
                    >
                      {rule.valid ? (
                        <CheckCircle2
                          size={16}
                          className="text-green-600 shrink-0"
                        />
                      ) : (
                        <XCircle
                          size={16}
                          className="text-slate-300 shrink-0"
                        />
                      )}

                      <span
                        className={
                          rule.valid
                            ? "text-green-700 font-medium"
                            : "text-slate-500"
                        }
                      >
                        {rule.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Confirm New Password
                </label>

                <div className="relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    className="w-full h-14 pl-12 pr-12 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700 cursor-pointer"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>

                {formData.confirmPassword.length > 0 && (
                  <p
                    className={`text-xs mt-2 font-medium ${
                      passwordsMatch ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {passwordsMatch
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}
              </div>

              {/* RESET BUTTON */}
              <button
                type="submit"
                disabled={loading || !isPasswordValid || !passwordsMatch}
                className="w-full h-14 flex items-center justify-center gap-3 rounded-xl cursor-pointer bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-lg shadow-blue-700/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={21} className="animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    Reset Password
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

            </form>

            <div className="mt-7 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
              >
                <ArrowLeft size={17} />
                Back to Login
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={16} />
              Your account information is securely protected.
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
