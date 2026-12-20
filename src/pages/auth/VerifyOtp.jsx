import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, Loader, Lock, Mail, Zap } from "lucide-react";
import { toast } from "sonner";
import { API } from "../../API";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const mode = location.state?.mode === "reset" ? "reset" : "register";

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isReset = mode === "reset";

  const onSubmit = async (event) => {
    event.preventDefault();

    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code we sent to your email");
      return;
    }

    if (isReset && newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const body = isReset
        ? { email, otp: otp.trim(), newPassword }
        : { email, otp: otp.trim() };

      const endpoint = isReset
        ? "/auth/forgot-password/verify-otp"
        : "/auth/register/verify-otp";

      const response = await API.post(endpoint, body);

      toast.success(
        response.data?.message ||
          (isReset ? "Password updated, sign in again" : "Account verified, sign in now")
      );
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "That code is not correct. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
        <div className="w-full max-w-110 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">No email to verify</h1>
          <p className="mt-2 text-sm text-slate-500">
            Start again from sign up or forgot password.
          </p>
          <Link
            to="/register"
            className="mt-5 inline-block rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="mb-8 text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-[#4F46E5]">
          <Zap className="h-7 w-7 stroke-[2.2]" />
          <span className="text-2xl font-bold tracking-tight">Koda Store</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {isReset ? "Reset your password" : "Verify your email"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          We sent a 6-digit code to {email}
        </p>
      </div>

      <div className="w-full max-w-110 rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label
              htmlFor="otp"
              className="mb-1.5 block text-start text-sm font-medium text-slate-600"
            >
              Verification code
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className={inputClass}
              />
            </div>
          </div>

          {isReset ? (
            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-start text-sm font-medium text-slate-600"
              >
                New password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className={inputClass}
                />
              </div>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="text-xs text-red-500">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#4F46E5] py-2.5 text-sm font-semibold text-white cursor-pointer transition hover:bg-[#4338CA] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            {submitting ? (
              <span className="flex items-center justify-center">
                <Loader className="h-5 w-5 animate-spin" />
              </span>
            ) : (
              isReset ? "Set new password" : "Verify and continue"
            )}
          </button>
        </form>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-sm text-slate-500">
          <Mail className="h-3.5 w-3.5" />
          Wrong email?
          <Link to="/register" className="font-medium text-[#4F46E5] hover:underline">
            Start over
          </Link>
        </p>
      </div>
    </div>
  );
}
