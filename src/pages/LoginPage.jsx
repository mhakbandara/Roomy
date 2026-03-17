import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Checkbox from "../components/common/Checkbox";
import Input from "../components/common/Input";
import StatusMessage from "../components/common/StatusMessage";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authError = useAuthStore((s) => s.authError);
  const signIn = useAuthStore((s) => s.signIn);
  const resetPassword = useAuthStore((s) => s.resetPassword);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepMeLoggedIn, setKeepMeLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState(null);

  const canSubmit = useMemo(
    () => email.trim().length > 0 && password.length >= 6 && !submitting,
    [email, password, submitting],
  );

  async function onSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password, keepMeLoggedIn });
      navigate("/dashboard");
    } catch (err) {
      setLocalError(err?.message ?? "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onSendReset() {
    const nextEmail = resetEmail.trim();
    setResetError(null);
    setResetSent(false);
    if (!nextEmail) {
      setResetError("Enter your email address to receive a reset link.");
      return;
    }

    setResetSubmitting(true);
    try {
      await resetPassword(nextEmail);
      setResetSent(true);
    } catch (err) {
      setResetError(err?.message ?? "Unable to send reset email.");
    } finally {
      setResetSubmitting(false);
    }
  }

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-7">
        <div className="text-center">
          <div className="text-2xl font-semibold tracking-tight text-slate-900">
            Roomify
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Visualize your dream space in minutes
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-600 text-center">
          Welcome back! Please enter your details.
        </div>

        {authError ? (
          <div className="mt-4">
            <StatusMessage tone="error">{authError.message}</StatusMessage>
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            leading={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            leading={<Lock className="h-4 w-4" />}
            trailing={
              <button
                type="button"
                className="text-slate-400 hover:text-slate-700"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="flex items-center justify-between">
            <Checkbox
              checked={keepMeLoggedIn}
              onChange={(e) => setKeepMeLoggedIn(e.target.checked)}
              label="Keep me logged in"
            />
            <button
              type="button"
              className="text-sm font-medium text-slate-900 underline underline-offset-4"
              onClick={() => {
                setResetOpen((v) => !v);
                setResetEmail((prev) => (prev ? prev : email));
                setResetSent(false);
                setResetError(null);
              }}
            >
              Forgot password?
            </button>
          </div>

          {resetOpen ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-medium text-slate-900">
                Reset your password
              </div>
              <div className="mt-1 text-sm text-slate-600">
                We&apos;ll email you a reset link.
              </div>
              <div className="mt-4 space-y-3">
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
                {resetError ? (
                  <StatusMessage tone="error">{resetError}</StatusMessage>
                ) : resetSent ? (
                  <StatusMessage tone="success">
                    Reset email sent. Check your inbox.
                  </StatusMessage>
                ) : null}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setResetOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={onSendReset}
                    disabled={resetSubmitting}
                  >
                    {resetSubmitting ? "Sending…" : "Send reset link"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {localError ? (
            <StatusMessage tone="error">{localError}</StatusMessage>
          ) : null}

          <Button type="submit" disabled={!canSubmit} className="w-full">
            {submitting ? "Logging in…" : "Log in"}
          </Button>

          <div className="text-sm text-center text-slate-600">
            Don&apos;t have an account?{" "}
            <Link
              className="text-slate-900 underline underline-offset-4"
              to="/register"
            >
              Sign up
            </Link>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px bg-slate-200 flex-1" />
              or continue with
              <div className="h-px bg-slate-200 flex-1" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {["G", "f", ""].map((label) => (
                <button
                  key={label}
                  type="button"
                  className="h-11 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-semibold"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
