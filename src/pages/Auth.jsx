import { Link, useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo.jsx";
import { Button, Input, Label, Card } from "../components/ui.jsx";

// Mock auth screens — no real authentication yet.
// Signup routes to onboarding; login routes straight to the dashboard.
export default function Auth({ mode }) {
  const navigate = useNavigate();
  const isSignup = mode === "signup";

  const submit = (e) => {
    e.preventDefault();
    navigate(isSignup ? "/onboarding" : "/app");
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
              <Input placeholder="Alex Morgan" required />
            </div>
          )}
          <div>
            <Label>Email</Label>
            <Input type="email" placeholder="you@business.com" required />
          </div>
          <div>
            <Label>Password</Label>
            <Input type="password" placeholder="••••••••" required />
          </div>
          <Button type="submit" className="w-full">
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
