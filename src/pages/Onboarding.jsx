import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Calendar,
  Check,
  Globe,
  Instagram,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import {
  Button,
  Input,
  Textarea,
  Select,
  Label,
  Card,
} from "../components/ui.jsx";
import { Stepper } from "../components/Stepper.jsx";
import { useApp } from "../context/AppContext.jsx";

const stepTitles = ["Business basics", "Availability", "Connect channels"];

const tones = [
  { key: "friendly", label: "Friendly" },
  { key: "formal", label: "Formal" },
  { key: "direct", label: "Short & direct" },
];

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function TonePicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tones.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
            value === t.key
              ? "border-blue-600 bg-blue-50 text-blue-700"
              : "border-slate-300 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function StepBasics({ form, setForm }) {
  const setFaq = (i, key, value) =>
    setForm((f) => ({
      ...f,
      faqs: f.faqs.map((q, idx) => (idx === i ? { ...q, [key]: value } : q)),
    }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label>Business name</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Bayside Realty"
          />
        </div>
        <div>
          <Label>Business type</Label>
          <Select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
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
          value={form.services}
          onChange={(e) => setForm((f) => ({ ...f, services: e.target.value }))}
          placeholder={"e.g.\n- 2-bed apartments: $380k–$450k\n- Free valuation for sellers"}
        />
      </div>

      <div>
        <Label hint="The better your Q&A, the better the AI replies.">
          Frequently asked questions
        </Label>
        <div className="space-y-3">
          {form.faqs.map((faq, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-2">
                  <Input
                    value={faq.question}
                    onChange={(e) => setFaq(i, "question", e.target.value)}
                    placeholder="Question — e.g. Do you take walk-ins?"
                  />
                  <Textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => setFaq(i, "answer", e.target.value)}
                    placeholder="Answer the AI should give"
                  />
                </div>
                {form.faqs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        faqs: f.faqs.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                    aria-label="Remove Q&A"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-3"
          onClick={() =>
            setForm((f) => ({
              ...f,
              faqs: [...f.faqs, { question: "", answer: "" }],
            }))
          }
        >
          <Plus size={14} /> Add another Q&A
        </Button>
      </div>

      <div>
        <Label hint="How the AI should sound when it replies to leads.">
          Reply tone
        </Label>
        <TonePicker
          value={form.tone}
          onChange={(tone) => setForm((f) => ({ ...f, tone }))}
        />
      </div>

      <div>
        <Label hint="Boundaries for the AI — it will always follow these.">
          Reply rules (optional)
        </Label>
        <Textarea
          rows={3}
          value={form.rules}
          onChange={(e) => setForm((f) => ({ ...f, rules: e.target.value }))}
          placeholder={'e.g. "Never give an exact price, always give a range. Always offer to book a meeting."'}
        />
      </div>
    </div>
  );
}

function StepAvailability({ form, setForm }) {
  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Calendar size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900">
              Connect your calendar
            </p>
            <p className="text-xs text-slate-500">
              The AI only offers meeting times when you're actually free.
            </p>
          </div>
        </div>
        {form.calendarConnected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <Check size={12} /> Google calendar connected
          </span>
        ) : (
          <Button
            variant="secondary"
            onClick={() => setForm((f) => ({ ...f, calendarConnected: true }))}
          >
            Connect calendar
          </Button>
        )}
      </Card>

      <div>
        <Label hint="Leads can only book meetings on the days you select.">
          Working days
        </Label>
        <div className="flex flex-wrap gap-2">
          {weekdays.map((d) => {
            const on = form.workDays.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    workDays: on
                      ? f.workDays.filter((x) => x !== d)
                      : [...f.workDays, d],
                  }))
                }
                className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  on
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-300 text-slate-500 hover:bg-slate-50"
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <Label>Day starts</Label>
          <Select
            value={form.startTime}
            onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
          >
            {["8:00am", "9:00am", "10:00am"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Day ends</Label>
          <Select
            value={form.endTime}
            onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
          >
            {["4:00pm", "5:00pm", "6:00pm", "7:00pm"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label hint="How long each booked meeting lasts.">Meeting length</Label>
          <Select
            value={form.slotLength}
            onChange={(e) => setForm((f) => ({ ...f, slotLength: e.target.value }))}
          >
            {["15 minutes", "30 minutes", "45 minutes", "60 minutes"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}

const channelMeta = [
  {
    key: "website",
    name: "Website form",
    Icon: Globe,
    iconClass: "bg-slate-100 text-slate-600",
    text: "We give you a small snippet for your contact form — new submissions flow straight in.",
  },
  {
    key: "whatsapp",
    name: "WhatsApp",
    Icon: MessageCircle,
    iconClass: "bg-emerald-50 text-emerald-600",
    text: "Link your WhatsApp business number so the AI can reply to chats.",
  },
  {
    key: "instagram",
    name: "Instagram",
    Icon: Instagram,
    iconClass: "bg-pink-50 text-pink-600",
    text: "Connect your business account so DMs get instant answers.",
  },
];

function StepChannels({ form, setForm }) {
  const toggle = (key) =>
    setForm((f) => ({
      ...f,
      connected: f.connected.includes(key)
        ? f.connected.filter((k) => k !== key)
        : [...f.connected, key],
    }));

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Connect at least one channel — this is where your leads come from. You
        can add more anytime in settings.
      </p>
      {channelMeta.map((ch) => {
        const connected = form.connected.includes(ch.key);
        return (
          <Card
            key={ch.key}
            className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${ch.iconClass}`}
              >
                <ch.Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-900">{ch.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{ch.text}</p>
              </div>
            </div>
            {connected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <Check size={12} /> Connected
              </span>
            ) : (
              <Button variant="secondary" onClick={() => toggle(ch.key)}>
                Connect
              </Button>
            )}
          </Card>
        );
      })}
    </div>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { business, faqs } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    // Step 1 — pre-filled from mock so the wizard demos nicely
    name: business.name,
    type: business.type,
    services: business.services,
    faqs: faqs.map(({ question, answer }) => ({ question, answer })),
    tone: business.tone,
    rules: business.rules,
    // Step 2
    calendarConnected: false,
    workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    startTime: "9:00am",
    endTime: "6:00pm",
    slotLength: "30 minutes",
    // Step 3
    connected: [],
  });

  const next = () =>
    step < 2 ? setStep(step + 1) : navigate("/app");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Set up your AI assistant
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        This is what the AI reads before replying to your leads — the more you
        give it, the smarter it sounds.
      </p>

      <div className="mt-8">
        <Stepper steps={stepTitles} current={step} />
      </div>

      <Card className="mt-8 p-5 sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">
          {stepTitles[step]}
        </h2>
        <div className="mt-6">
          {step === 0 && <StepBasics form={form} setForm={setForm} />}
          {step === 1 && <StepAvailability form={form} setForm={setForm} />}
          {step === 2 && <StepChannels form={form} setForm={setForm} />}
        </div>
      </Card>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={15} /> Back
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate("/app")}>
            Save draft
          </Button>
          <Button onClick={next}>
            {step < 2 ? "Continue" : "Finish setup"} <ArrowRight size={15} />
          </Button>
        </div>
      </div>
    </div>
  );
}
