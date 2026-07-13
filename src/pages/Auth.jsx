import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo.jsx";
import { Button, Input, Label, Card } from "../components/ui.jsx";
import { InlineError, Spinner } from "../components/states.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { businessApi, apiErrorMessage } from "../lib/api.js";

export default function Auth({ mode }) {
  const navigate = useNavigate();
  const { login, signup } = useAuth();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (isSignup) await signup(email, password);
      else await login(email, password);

      // New accounts have no business yet → onboarding; otherwise dashboard.
      try {
        await businessApi.me();
        navigate("/app");
      } catch {
        navigate("/onboarding");
      }
    } catch (err) {
      setError(apiErrorMessage(err, "Could not sign you in — please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link to="/">
        <Logo />
      </Link>
      <Card className="mt-8 w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-slate-900">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isSignup
            ? "Start your free 14-day trial — no credit card needed."
            : "Log in to your LeadPilot dashboard."}
        </p>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {isSignup && (
            <div>
              <Label>Your name</Label>
              <Input
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="you@business.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <InlineError>{error}</InlineError>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Spinner size={14} />}
            {isSignup ? "Create account" : "Log in"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-blue-600 hover:underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New to LeadPilot?{" "}
              <Link to="/signup" className="font-medium text-blue-600 hover:underline">
                Get started
              </Link>
            </>
          )}
        </p>
      </Card>
    </div>
  );
}
