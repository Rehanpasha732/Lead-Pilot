import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  Calendar,
  Check,
  Instagram,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  LogOut,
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
import { InlineError, Spinner } from "../components/states.jsx";
import { Logo } from "../components/Logo.jsx";
import { DocumentUpload } from "../components/DocumentUpload.jsx";
import {
  businessApi,
  availabilityApi,
  calendarApi,
  documentsApi,
  apiErrorMessage,
} from "../lib/api.js";
import { TONES } from "../lib/mappers.js";
import { useAuth } from "../context/AuthContext.jsx";

const stepTitles = ["Business basics", "Availability", "Connect channels"];

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// UI labels ↔ the 24h values the backend stores.
const TIME_VALUES = {
  "8:00am": "08:00",
  "9:00am": "09:00",
  "10:00am": "10:00",
  "4:00pm": "16:00",
  "5:00pm": "17:00",
  "6:00pm": "18:00",
  "7:00pm": "19:00",
};

function TonePicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {TONES.map((t) => (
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

  // Files are held here and uploaded once the business exists (on save).
  const docItems = form.documents.map((file, i) => ({
    key: `${file.name}-${i}`,
    name: file.name,
    size: file.size,
    file,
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

      <DocumentUpload
        items={docItems}
        onAdd={(file) =>
          setForm((f) => ({ ...f, documents: [...f.documents, file] }))
        }
        onRemove={(doc) =>
          setForm((f) => ({
            ...f,
            documents: f.documents.filter((file) => file !== doc.file),
          }))
        }
      />

      <div>
        <Label hint="How the AI should sound when it replies to leads.">
          Reply tone
        </Label>
        <TonePicker
          value={form.reply_tone}
          onChange={(reply_tone) => setForm((f) => ({ ...f, reply_tone }))}
        />
      </div>

      <div>
        <Label hint="Boundaries for the AI — it will always follow these.">
          Reply rules (optional)
        </Label>
        <Textarea
          rows={3}
          value={form.reply_rules}
          onChange={(e) =>
            setForm((f) => ({ ...f, reply_rules: e.target.value }))
          }
          placeholder={'e.g. "Never give an exact price, always give a range. Always offer to book a meeting."'}
        />
      </div>
    </div>
  );
}

function StepAvailability({ form, setForm, onConnectCalendar, connecting }) {
  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Calendar size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900">
              Connect your Google calendar
            </p>
            <p className="text-xs text-slate-500">
              Slots skip times you're busy, and booked meetings appear on
              your calendar automatically.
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
            onClick={onConnectCalendar}
            disabled={connecting}
          >
            {connecting && <Spinner size={14} />}
            Connect Google calendar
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

// Channels are connected from Settings (they need the business to exist
// first, since the credentials attach to it) — onboarding just explains.
function StepChannels() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        This is where your leads come from. Finish setup, then connect your
        channels in settings — it takes a minute.
      </p>
      {channelMeta.map((ch) => (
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
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">
            {ch.key === "whatsapp" ? "Connect in settings" : "Coming soon"}
          </span>
        </Card>
      ))}
    </div>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    // Step 1 — becomes the business knowledge via POST /api/businesses
    name: "",
    type: "real_estate",
    services: "",
    faqs: [{ question: "", answer: "" }],
    documents: [], // File objects, uploaded once the business is created
    reply_tone: "friendly",
    reply_rules: "",
    // Step 2 (UI-only for now)
    calendarConnected: false,
    workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    startTime: "9:00am",
    endTime: "6:00pm",
    slotLength: "30 minutes",
    // Step 3 (UI-only for now)
    connected: [],
  });

  // Returning from the Google OAuth redirect: restore the wizard state
  // saved before leaving, mark the calendar connected, resume step 2.
  useEffect(() => {
    const status = searchParams.get("calendar");
    if (!status) return;

    const draft = localStorage.getItem("onboarding_draft");
    if (draft) {
      try {
        // documents holds File objects, which don't survive JSON — any
        // PDFs picked before the redirect were already uploaded.
        setForm((f) => ({ ...f, ...JSON.parse(draft), documents: [] }));
      } catch {
        /* corrupted draft — keep defaults */
      }
      localStorage.removeItem("onboarding_draft");
    }
    if (status === "connected") {
      setForm((f) => ({ ...f, calendarConnected: true }));
      setStep(1);
    } else {
      setStep(1);
      setError("Google calendar couldn't connect — please try again.");
    }
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real Google OAuth. The business must exist first (tokens attach to
  // it), so a draft of step 1 is saved before leaving the page.
  const connectCalendar = async () => {
    if (!form.name.trim()) {
      setStep(0);
      setError("Please give your business a name first.");
      return;
    }
    setConnecting(true);
    setError("");
    try {
      await businessApi.upsert({
        name: form.name.trim(),
        type: form.type,
        services: form.services,
        reply_tone: form.reply_tone,
        reply_rules: form.reply_rules,
      });
      // Upload now — File objects can't be stashed across the redirect.
      for (const file of form.documents) {
        await documentsApi.upload(file).catch(() => undefined);
      }
      const { documents, ...serializable } = form;
      localStorage.setItem("onboarding_draft", JSON.stringify(serializable));
      const { url } = await calendarApi.googleAuthUrl("/onboarding");
      window.location.assign(url);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't start the Google connection."));
      setConnecting(false);
    }
  };

  const saveBusiness = async () => {
    if (!form.name.trim()) {
      setStep(0);
      setError("Please give your business a name first.");
      return false;
    }
    setSaving(true);
    setError("");
    try {
      await businessApi.upsert({
        name: form.name.trim(),
        type: form.type,
        services: form.services,
        reply_tone: form.reply_tone,
        reply_rules: form.reply_rules,
      });
      for (const faq of form.faqs) {
        if (faq.question.trim() && faq.answer.trim()) {
          await businessApi.addFaq({
            question: faq.question.trim(),
            answer: faq.answer.trim(),
          });
        }
      }
      // The business exists now, so the picked PDFs can be attached to it.
      const failed = [];
      for (const file of form.documents) {
        try {
          await documentsApi.upload(file);
        } catch {
          failed.push(file.name);
        }
      }
      // Persist availability so meeting slots come from these settings.
      await availabilityApi.update({
        calendar_connected: form.calendarConnected,
        work_days: form.workDays,
        day_start: TIME_VALUES[form.startTime] ?? "09:00",
        day_end: TIME_VALUES[form.endTime] ?? "18:00",
        slot_minutes: parseInt(form.slotLength, 10) || 30,
      });
      // Drop the cached "no business yet" result entirely so AppLayout
      // fetches fresh on mount (it isn't mounted here, so a plain
      // invalidate wouldn't refetch it).
      queryClient.removeQueries({ queryKey: ["business"] });
      queryClient.invalidateQueries({ queryKey: ["documents"] });

      // Everything else saved — a bad PDF shouldn't block finishing setup.
      if (failed.length > 0) {
        setSaving(false);
        setStep(0);
        setError(
          `Your business was saved, but these files couldn't be read: ${failed.join(", ")}. Remove them and continue, or add them later in settings.`
        );
        setForm((f) => ({
          ...f,
          documents: f.documents.filter((file) => failed.includes(file.name)),
        }));
        return false;
      }
      return true;
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't save your business."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const next = async () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    if (await saveBusiness()) navigate("/app");
  };

  const saveDraft = async () => {
    if (await saveBusiness()) navigate("/app");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Minimal header — no app sidebar until setup is complete */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo size="sm" />
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <LogOut size={15} /> Log out
          </button>
        </div>
      </header>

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
          {step === 1 && (
            <StepAvailability
              form={form}
              setForm={setForm}
              onConnectCalendar={connectCalendar}
              connecting={connecting}
            />
          )}
          {step === 2 && <StepChannels />}
        </div>
      </Card>

      {error && (
        <div className="mt-4">
          <InlineError>{error}</InlineError>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={saving}>
              <ArrowLeft size={15} /> Back
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={saveDraft} disabled={saving}>
            Save draft
          </Button>
          <Button onClick={next} disabled={saving}>
            {saving && <Spinner size={14} />}
            {step < 2 ? "Continue" : "Finish setup"} <ArrowRight size={15} />
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}
