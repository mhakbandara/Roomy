import { Link, Navigate, useNavigate } from "react-router-dom";
import { Mail, User, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import Input from "../components/common/Input";
import StatusMessage from "../components/common/StatusMessage";
import { useAuthStore } from "../store/authStore";

export default function RegisterPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authError = useAuthStore((s) => s.authError);
  const signUp = useAuthStore((s) => s.signUp);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);

  const canSubmit = useMemo(
    () => email.trim().length > 0 && password.length >= 6 && !submitting,
    [email, password, submitting],
  );

  async function onSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      navigate("/dashboard");
    } catch (err) {
      setLocalError(err?.message ?? "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  }

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-7">
        <div className="text-center">
          <div className="text-2xl font-semibold tracking-tight text-slate-900">
            Create your Roomify account
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Visualize your dream space in minutes
          </div>
        </div>

        {authError ? (
          <div className="mt-4">
            <StatusMessage tone="error">{authError.message}</StatusMessage>
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Input
            label="Full name"
            placeholder="Jane Doe"
            autoComplete="name"
            leading={<User className="h-4 w-4" />}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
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
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            leading={<Lock className="h-4 w-4" />}
            hint="Minimum 6 characters."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {localError ? (
            <StatusMessage tone="error">{localError}</StatusMessage>
          ) : null}

          <Button type="submit" disabled={!canSubmit} className="w-full">
            {submitting ? "Creating account…" : "Sign up"}
          </Button>

          <div className="text-xs text-slate-500 text-center">
            By signing up, you agree to the Terms and Privacy Policy.
          </div>

          <div className="text-sm text-center text-slate-600">
            Already have an account?{" "}
            <Link
              className="text-slate-900 underline underline-offset-4"
              to="/login"
            >
              Log in
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
