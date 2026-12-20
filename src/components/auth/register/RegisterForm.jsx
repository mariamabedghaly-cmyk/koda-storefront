import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { schema } from "./services/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerUser } from "./services/api";
import { Loader, Zap, User, Mail, Lock, Phone } from "lucide-react";
import { toast } from "sonner";

export default function RegisterForm() {
   const navigate = useNavigate();
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange",
  });

  const onValid = async (values) => {
    const payload = await registerUser(values);

    if (payload?.success) {
      const { email, username } = values;
      reset();
      toast.success(payload.message);
      navigate("/verify-otp", { state: { email, username, mode: "register" } });
    } else {
      toast.error(payload?.message || "Something went wrong, please try again");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
     
      <div className="mb-8 text-center">
        <div className="mb-3 flex items-center justify-center gap-2 text-[#4F46E5]">
          <Zap className="h-7 w-7 stroke-[2.2]" />
          <span className="text-2xl font-bold tracking-tight">Koda Store</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Create an account</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Join us and start shopping
        </p>
      </div>

      <div className="w-full max-w-110 rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <form className="space-y-4" onSubmit={handleSubmit(onValid)}>
         
          <div>
            <label className="mb-1.5 block text-start text-sm font-medium text-slate-600">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="johndoe"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
                {...register("username")}
              />
            </div>
            {errors.username && (
              <p className="mt-1 text-xs text-red-500">
                {errors.username?.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-start text-sm font-medium text-slate-600">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email?.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-start text-sm font-medium text-slate-600">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
                {...register("password")}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password?.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-[#4F46E5] py-2.5 text-sm font-semibold text-white cursor-pointer transition hover:bg-[#4338CA] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-indigo-300"
            disabled={!isValid || !isDirty || isSubmitting}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <Loader className="h-5 w-5 animate-spin" />
              </div>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?
          <Link
            to="/login"
            className="ml-1 font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
