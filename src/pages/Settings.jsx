import { useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  Globe,
  Instagram,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import {
  Button,
  Card,
  Input,
  Textarea,
  Select,
  Label,
} from "../components/ui.jsx";
import { useApp } from "../context/AppContext.jsx";

const tones = [
  { key: "friendly", label: "Friendly" },
  { key: "formal", label: "Formal" },
  { key: "direct", label: "Short & direct" },
];

function SectionCard({ title, description, children }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function KnowledgeSection() {
  const { business, setBusiness, faqs, setFaqs } = useApp();
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SectionCard
      title="Business knowledge"
      description="This is what the AI reads before every reply. Keep it up to date and the replies stay sharp."
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Business name</Label>
            <Input
              value={business.name}
              onChange={(e) =>
                setBusiness((b) => ({ ...b, name: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>Business type</Label>
            <Select
              value={business.type}
              onChange={(e) =>
                setBusiness((b) => ({ ...b, type: e.target.value }))
              }
            >
              <option value="real_estate">Real estate</option>
              <option value="clinic">Clinic</option>
              <option value="gym">Gym</option>
              <option value="salon">Salon</option>
              <option value="other">Other</option>
            </Select>
          </div>
        </div>

        <div>
          <Label hint="The AI uses this to answer pricing questions.">
            Services & prices
          </Label>
          <Textarea
            rows={5}
            value={business.services}
            onChange={(e) =>
              setBusiness((b) => ({ ...b, services: e.target.value }))
            }
          />
        </div>

        <div>
          <Label hint="The better your Q&A, the better the AI replies.">
            Frequently asked questions
          </Label>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-4"
              >
                <div className="flex-1 space-y-2">
                  <Input
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs((fs) =>
                        fs.map((f) =>
                          f.id === faq.id
                            ? { ...f, question: e.target.value }
                            : f
                        )
                      )
                    }
                    placeholder="Question"
                  />
                  <Textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((fs) =>
                        fs.map((f) =>
                          f.id === faq.id ? { ...f, answer: e.target.value } : f
                        )
                      )
                    }
                    placeholder="Answer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFaqs((fs) => fs.filter((f) => f.id !== faq.id))
                  }
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                  aria-label="Remove Q&A"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() =>
              setFaqs((fs) => [
                ...fs,
                { id: `faq_${Date.now()}`, businessId: "biz_01", question: "", answer: "" },
              ])
            }
          >
            <Plus size={14} /> Add another Q&A
          </Button>
        </div>

        <div>
          <Label hint="How the AI should sound when it replies.">Reply tone</Label>
          <div className="flex flex-wrap gap-2">
            {tones.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setBusiness((b) => ({ ...b, tone: t.key }))}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  business.tone === t.key
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label hint="Boundaries the AI will always follow.">Reply rules</Label>
          <Textarea
            rows={3}
            value={business.rules}
            onChange={(e) =>
              setBusiness((b) => ({ ...b, rules: e.target.value }))
            }
          />
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={save}>Save changes</Button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
              <Check size={15} /> Saved
            </span>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function ReplyModeSection() {
  const { business, setAutoSend } = useApp();
  const modes = [
    {
      on: false,
      icon: ShieldCheck,
      title: "Approve before send",
      text: "The AI drafts every reply, but nothing goes out until you tap approve. Best while you're building trust.",
    },
    {
      on: true,
      icon: Sparkles,
      title: "Auto-send",
      text: "AI replies send instantly, day or night. Fastest response times — flip back anytime.",
    },
  ];
  return (
    <SectionCard
      title="Reply mode"
      description="Choose how much control you want over each AI reply."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {modes.map((m) => {
          const active = business.autoSend === m.on;
          return (
            <button
              key={m.title}
              onClick={() => setAutoSend(m.on)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                    active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <m.icon size={17} />
                </span>
                {active && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white">
                    <Check size={11} /> Active
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {m.title}
              </p>
              <p className="mt-1 text-sm text-slate-500">{m.text}</p>
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}

const channelIcons = {
  website: { Icon: Globe, className: "bg-slate-100 text-slate-600" },
  whatsapp: { Icon: MessageCircle, className: "bg-emerald-50 text-emerald-600" },
  instagram: { Icon: Instagram, className: "bg-pink-50 text-pink-600" },
};

function ChannelsSection() {
  const { channels, toggleChannel } = useApp();
  return (
    <SectionCard
      title="Channels"
      description="Where LeadPilot listens for new leads."
    >
      <div className="space-y-3">
        {channels.map((ch) => {
          const { Icon, className } = channelIcons[ch.key];
          return (
            <div
              key={ch.id}
              className="flex flex-col items-start gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${className}`}
                >
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">{ch.name}</p>
                  <p className="text-xs text-slate-500">{ch.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {ch.connected && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Connected
                  </span>
                )}
                <Button
                  variant={ch.connected ? "danger" : "secondary"}
                  size="sm"
                  onClick={() => toggleChannel(ch.key)}
                >
                  {ch.connected ? "Disconnect" : "Connect"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function BillingSection() {
  const { business } = useApp();
  const { plan } = business;
  const pct = Math.round((plan.leadsUsed / plan.leadsIncluded) * 100);
  return (
    <SectionCard
      title="Billing"
      description="Your plan and usage this month."
    >
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <CreditCard size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900">
              {plan.name} plan — ${plan.price}/month
            </p>
            <p className="text-xs text-slate-500">
              Renews on{" "}
              {new Date(plan.renewsOn).toLocaleDateString([], {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <Button variant="secondary">Upgrade plan</Button>
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Leads handled this month</span>
          <span className="font-medium text-slate-900">
            {plan.leadsUsed} of {plan.leadsIncluded}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          {pct}% of your monthly allowance used.
        </p>
      </div>
    </SectionCard>
  );
}

export default function Settings() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Settings
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Manage what the AI knows, how it replies, and your account.
      </p>
      <div className="mt-6 space-y-6">
        <ReplyModeSection />
        <KnowledgeSection />
        <ChannelsSection />
        <BillingSection />
      </div>
    </div>
  );
}
