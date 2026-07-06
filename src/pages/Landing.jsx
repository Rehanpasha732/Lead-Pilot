import { useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Zap,
  ShieldCheck,
  CalendarCheck,
  LayoutDashboard,
  BarChart3,
  Sparkles,
  ArrowRight,
  Check,
  Building2,
  Stethoscope,
  Dumbbell,
  Scissors,
  Briefcase,
  Clock,
  TrendingUp,
  MessagesSquare,
} from "lucide-react";
import { Button, Card } from "../components/ui.jsx";
import { StatusBadge } from "../components/badges.jsx";

/* ---------- Hero dashboard preview (decorative mockup) ---------- */

function MockRow({ initials, color, name, msg, status }) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${color}`}
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium text-slate-800">{name}</p>
        <p className="truncate text-[10px] text-slate-400">{msg}</p>
      </div>
      <span className="scale-[0.8] origin-right">
        <StatusBadge status={status} />
      </span>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <span className="text-[11px] font-medium text-slate-500">
          Bayside Realty — dashboard
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
          <Sparkles size={9} /> AI replying
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        {[
          { label: "Leads today", value: "12" },
          { label: "AI replied", value: "9" },
          { label: "Meetings", value: "4", blue: true },
        ].map((s) => (
          <div
            key={s.label}
            className={`rounded-lg border p-2.5 ${
              s.blue ? "border-blue-200 bg-blue-50/60" : "border-slate-200"
            }`}
          >
            <p className="text-[10px] text-slate-500">{s.label}</p>
            <p
              className={`text-lg font-semibold ${
                s.blue ? "text-blue-700" : "text-slate-900"
              }`}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>
      <div className="mx-3 mb-3 rounded-lg border border-slate-200 divide-y divide-slate-100">
        <MockRow
          initials="SM"
          color="bg-blue-100 text-blue-700"
          name="Sarah Mitchell"
          msg="Is the 2-bed on Cedar Lane still available?"
          status="needs_approval"
        />
        <MockRow
          initials="JO"
          color="bg-emerald-100 text-emerald-700"
          name="James Okafor"
          msg="Thursday 3pm works perfectly."
          status="meeting_booked"
        />
        <MockRow
          initials="PS"
          color="bg-violet-100 text-violet-700"
          name="Priya Sharma"
          msg="That's great! Maybe next week."
          status="replied"
        />
      </div>
    </div>
  );
}

/* ---------- Sections ---------- */

const steps = [
  {
    icon: MessagesSquare,
    title: "A lead messages you",
    text: "From your website form, WhatsApp or Instagram — day or night.",
  },
  {
    icon: Sparkles,
    title: "The AI replies instantly",
    text: "It answers using your services, prices, FAQ and tone — like a well-trained assistant.",
  },
  {
    icon: CalendarCheck,
    title: "It books the meeting",
    text: "If the lead wants to meet, LeadPilot checks your calendar and books a slot.",
  },
  {
    icon: LayoutDashboard,
    title: "You track everything",
    text: "Every lead, reply and booking in one simple dashboard.",
  },
];

const features = [
  {
    icon: Zap,
    title: "Instant AI replies",
    text: "Leads get a smart, personalized answer in seconds — not hours later when they've gone cold.",
  },
  {
    icon: MessageCircle,
    title: "Works where your leads are",
    text: "Website form, WhatsApp and Instagram — one inbox, every channel covered.",
  },
  {
    icon: ShieldCheck,
    title: "You stay in control",
    text: "Approve every reply with one click before it sends, or switch to auto-send when you're ready.",
  },
  {
    icon: CalendarCheck,
    title: "Automatic meeting booking",
    text: "The AI offers your real availability and books meetings straight into your calendar.",
  },
  {
    icon: LayoutDashboard,
    title: "One simple dashboard",
    text: "See new leads, pending approvals and booked meetings at a glance. No training needed.",
  },
  {
    icon: BarChart3,
    title: "Weekly performance summary",
    text: "Know how many leads you got, how fast they were answered, and how many became meetings.",
  },
];

const audiences = [
  { icon: Building2, label: "Real estate" },
  { icon: Stethoscope, label: "Clinics" },
  { icon: Dumbbell, label: "Gyms" },
  { icon: Scissors, label: "Salons" },
  { icon: Briefcase, label: "Agencies" },
];

const plans = [
  {
    name: "Starter",
    price: 19,
    tagline: "For solo businesses getting started",
    features: [
      "Up to 100 leads / month",
      "1 channel connected",
      "AI replies with approval",
      "Email support",
    ],
  },
  {
    name: "Growth",
    price: 49,
    tagline: "For busy teams that never want to miss a lead",
    recommended: true,
    features: [
      "Up to 500 leads / month",
      "All channels connected",
      "Auto-send mode",
      "Automatic meeting booking",
      "Weekly performance summary",
    ],
  },
  {
    name: "Scale",
    price: 99,
    tagline: "For multi-location businesses",
    features: [
      "Unlimited leads",
      "Everything in Growth",
      "Multiple team members",
      "Priority support",
    ],
  },
];

function PricingCard({ plan, onSelect }) {
  return (
    <Card
      className={`relative flex flex-col p-6 ${
        plan.recommended ? "border-blue-600 border-2" : ""
      }`}
    >
      {plan.recommended && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-medium text-white">
          Recommended
        </span>
      )}
      <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
      <p className="mt-1 text-sm text-slate-500">{plan.tagline}</p>
      <p className="mt-4">
        <span className="text-4xl font-semibold tracking-tight text-slate-900">
          ${plan.price}
        </span>
        <span className="text-sm text-slate-500"> / month</span>
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
            <Check size={16} className="mt-0.5 shrink-0 text-blue-600" />
            {f}
          </li>
        ))}
      </ul>
      <Button
        variant={plan.recommended ? "primary" : "secondary"}
        className="mt-6 w-full"
        onClick={onSelect}
      >
        Get started
      </Button>
    </Card>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const goSignup = () => navigate("/signup");

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              <Sparkles size={12} className="text-blue-600" />
              AI that replies to your leads for you
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Never miss a lead again
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-600">
              When someone messages your business, LeadPilot's AI replies in
              seconds with answers from your own services, prices and FAQ —
              and books the meeting for you.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={goSignup}>
                Get started free <ArrowRight size={16} />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() =>
                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                See how it works
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Free 14-day trial · No credit card needed · Set up in 10 minutes
            </p>
          </div>
          <DashboardPreview />
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
          {[
            {
              icon: Clock,
              stat: "Seconds, not hours",
              text: "Average first reply time with LeadPilot",
            },
            {
              icon: TrendingUp,
              stat: "More leads become customers",
              text: "Fast replies mean leads don't drift to competitors",
            },
            {
              icon: CalendarCheck,
              stat: "Meetings book themselves",
              text: "The AI offers real slots from your calendar",
            },
          ].map((s) => (
            <div key={s.stat} className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <s.icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{s.stat}</p>
                <p className="mt-1 text-sm text-slate-500">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
            How it works
          </h2>
          <p className="mt-3 text-slate-600">
            You set it up once with your business info. From then on, every
            lead gets an instant, personal reply.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <div key={step.title} className="relative">
              <span className="text-xs font-semibold text-blue-600">
                Step {i + 1}
              </span>
              <span className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <step.icon size={20} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
              Everything you need to respond faster
            </h2>
            <p className="mt-3 text-slate-600">
              Built for busy owners, not tech teams. If you can use WhatsApp,
              you can use LeadPilot.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} className="p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <f.icon size={18} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {f.text}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
            Made for businesses that live on leads
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            If a missed message means a missed sale, LeadPilot is for you.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {audiences.map((a) => (
            <Card
              key={a.label}
              className="flex flex-col items-center gap-3 p-6 text-center"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <a.icon size={20} />
              </span>
              <span className="text-sm font-medium text-slate-800">
                {a.label}
              </span>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
              Simple pricing
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              One missed lead usually costs more than a month of LeadPilot.
            </p>
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 lg:grid-cols-3">
            {plans.map((p) => (
              <PricingCard key={p.name} plan={p} onSelect={goSignup} />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-blue-600">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Ready to stop losing leads?
          </h2>
          <p className="max-w-xl text-blue-100">
            Set up your AI assistant in about 10 minutes. It starts replying
            the moment your next lead arrives.
          </p>
          <Button
            size="lg"
            className="bg-white !text-blue-700 hover:bg-blue-50"
            onClick={goSignup}
          >
            Get started free <ArrowRight size={16} />
          </Button>
        </div>
      </section>
    </div>
  );
}
