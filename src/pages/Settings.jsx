import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  Check,
  Instagram,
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
import {
  PageLoader,
  ErrorState,
  InlineError,
  Spinner,
} from "../components/states.jsx";
import { DocumentUpload } from "../components/DocumentUpload.jsx";
import { DocumentPreview } from "../components/DocumentPreview.jsx";
import { WhatsAppConnect } from "../components/WhatsAppConnect.jsx";
import {
  useBusiness,
  useDocuments,
  useChannels,
  useUsage,
} from "../lib/queries.js";
import { businessApi, documentsApi, apiErrorMessage } from "../lib/api.js";
import { PLAN_META, TONES } from "../lib/mappers.js";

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

function KnowledgeSection({ business }) {
  const queryClient = useQueryClient();
  const serverFaqs = business.faqs ?? [];

  const [form, setForm] = useState({
    name: business.name ?? "",
    type: business.type ?? "other",
    services: business.services ?? "",
    reply_tone: business.reply_tone ?? "friendly",
    reply_rules: business.reply_rules ?? "",
  });
  // FAQ edits stay local until "Save changes" syncs them with the API.
  const [faqs, setFaqs] = useState(
    serverFaqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))
  );
  const [saved, setSaved] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      await businessApi.upsert(form);

      // The API has add/delete for FAQs (no update), so sync by diff:
      // removed → delete; edited → delete + re-add; new → add.
      for (const original of serverFaqs) {
        const current = faqs.find((f) => f.id === original.id);
        const edited =
          current &&
          (current.question !== original.question ||
            current.answer !== original.answer);
        if (!current || edited) await businessApi.deleteFaq(original.id);
        if (edited && current.question.trim() && current.answer.trim()) {
          await businessApi.addFaq({
            question: current.question,
            answer: current.answer,
          });
        }
      }
      for (const added of faqs.filter((f) => !f.id)) {
        if (added.question.trim() && added.answer.trim()) {
          await businessApi.addFaq({
            question: added.question,
            answer: added.answer,
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const setFaq = (index, key, value) =>
    setFaqs((fs) =>
      fs.map((f, i) => (i === index ? { ...f, [key]: value } : f))
    );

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
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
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
            onChange={(e) =>
              setForm((f) => ({ ...f, services: e.target.value }))
            }
          />
        </div>

        <div>
          <Label hint="The better your Q&A, the better the AI replies.">
            Frequently asked questions
          </Label>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={faq.id ?? `new-${i}`}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-4"
              >
                <div className="flex-1 space-y-2">
                  <Input
                    value={faq.question}
                    onChange={(e) => setFaq(i, "question", e.target.value)}
                    placeholder="Question"
                  />
                  <Textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => setFaq(i, "answer", e.target.value)}
                    placeholder="Answer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFaqs((fs) => fs.filter((_, idx) => idx !== i))}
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
              setFaqs((fs) => [...fs, { question: "", answer: "" }])
            }
          >
            <Plus size={14} /> Add another Q&A
          </Button>
        </div>

        <div>
          <Label hint="How the AI should sound when it replies.">Reply tone</Label>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setForm((f) => ({ ...f, reply_tone: t.key }))}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  form.reply_tone === t.key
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
            value={form.reply_rules}
            onChange={(e) =>
              setForm((f) => ({ ...f, reply_rules: e.target.value }))
            }
          />
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending && <Spinner size={14} />}
            Save changes
          </Button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
              <Check size={15} /> Saved
            </span>
          )}
          {save.isError && <InlineError>{apiErrorMessage(save.error)}</InlineError>}
        </div>
      </div>
    </SectionCard>
  );
}

// Saved documents: uploads and removals hit the API immediately.
function DocumentsSection() {
  const queryClient = useQueryClient();
  const { data: documents = [], isLoading, isError, error } = useDocuments();
  const [pending, setPending] = useState([]);
  const [replacingId, setReplacingId] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [failure, setFailure] = useState("");

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["documents"] });

  const add = async (file) => {
    setFailure("");
    setPending((p) => [...p, file]);
    try {
      await documentsApi.upload(file);
      refresh();
    } catch (err) {
      setFailure(apiErrorMessage(err, `Couldn't read "${file.name}".`));
    } finally {
      setPending((p) => p.filter((f) => f !== file));
    }
  };

  const remove = async (doc) => {
    if (!doc.id) {
      setPending((p) => p.filter((f) => f !== doc.file));
      return;
    }
    setFailure("");
    try {
      await documentsApi.remove(doc.id);
      refresh();
    } catch (err) {
      setFailure(apiErrorMessage(err, "Couldn't delete that document."));
    }
  };

  // Preview pulls the stored text (the AI's view of the document).
  const preview = async (doc) => {
    setFailure("");
    setPreviewing({ loading: true, doc: null, error: "" });
    try {
      const full = await documentsApi.get(doc.id);
      setPreviewing({ loading: false, doc: full, error: "" });
    } catch (err) {
      setPreviewing({
        loading: false,
        doc: null,
        error: apiErrorMessage(err, "Couldn't open that document."),
      });
    }
  };

  const replace = async (doc, file) => {
    setFailure("");
    setReplacingId(doc.id);
    try {
      await documentsApi.replace(doc.id, file);
      refresh();
    } catch (err) {
      setFailure(apiErrorMessage(err, `Couldn't read "${file.name}".`));
    } finally {
      setReplacingId(null);
    }
  };

  const items = [
    ...pending.map((file, i) => ({
      key: `pending-${file.name}-${i}`,
      name: file.name,
      size: file.size,
      uploading: true,
      file,
    })),
    ...documents.map((d) => ({
      key: d.id,
      id: d.id,
      name: d.filename,
      size: d.size_bytes,
      pages: d.page_count,
      saved: true,
      uploading: replacingId === d.id,
    })),
  ];

  return (
    <SectionCard
      title="Documents"
      description="PDFs the AI can quote from — brochures, price lists, policies."
    >
      {isLoading ? (
        <PageLoader label="Loading documents…" />
      ) : isError ? (
        <ErrorState
          message={apiErrorMessage(error, "Couldn't load your documents.")}
          onRetry={refresh}
        />
      ) : (
        <>
          <DocumentUpload
            items={items}
            onAdd={add}
            onRemove={remove}
            onView={preview}
            onReplace={replace}
          />
          {failure && (
            <div className="mt-2">
              <InlineError>{failure}</InlineError>
            </div>
          )}
          {previewing && (
            <DocumentPreview
              document={previewing.doc}
              loading={previewing.loading}
              error={previewing.error}
              onClose={() => setPreviewing(null)}
            />
          )}
        </>
      )}
    </SectionCard>
  );
}

function ReplyModeSection({ business }) {
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: businessApi.setAutoSend,
    onSuccess: (updated) => {
      queryClient.setQueryData(["business"], (old) =>
        old ? { ...old, auto_send: updated.auto_send } : updated
      );
    },
  });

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
          const active = Boolean(business.auto_send) === m.on;
          return (
            <button
              key={m.title}
              onClick={() => toggle.mutate(m.on)}
              disabled={toggle.isPending}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer disabled:opacity-60 ${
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
      {toggle.isError && (
        <div className="mt-3">
          <InlineError>{apiErrorMessage(toggle.error)}</InlineError>
        </div>
      )}
    </SectionCard>
  );
}

function ChannelsSection() {
  const { data, isLoading, isError, error, refetch } = useChannels();

  return (
    <SectionCard
      title="Channels"
      description="Where LeadPilot listens for new leads — and replies from."
    >
      {isLoading ? (
        <PageLoader label="Loading channels…" />
      ) : isError ? (
        <ErrorState
          message={apiErrorMessage(error, "Couldn't load your channels.")}
          onRetry={refetch}
        />
      ) : (
        <div className="space-y-3">
          <WhatsAppConnect channel={data.whatsapp} />

          {/* Instagram isn't wired to a provider yet */}
          <Card className="flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-pink-50 text-pink-600">
                <Instagram size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-900">Instagram</p>
                <p className="text-xs text-slate-500">
                  Handle Instagram DMs from your business account.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500">
              Coming soon
            </span>
          </Card>
        </div>
      )}
    </SectionCard>
  );
}

// One usage bar: used / limit, turning amber then red as it fills.
function UsageBar({ label, used, limit, note }) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const bar =
    pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-blue-600";

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span
          className={`font-medium ${
            pct >= 100 ? "text-red-600" : "text-slate-900"
          }`}
        >
          {used} of {limit}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      {note && <p className="mt-1.5 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

function BillingSection({ business }) {
  const { data: usage, isLoading } = useUsage();
  const plan = PLAN_META[business.plan] ?? PLAN_META.growth;

  // Mock renewal: first day of next month (no payments backend yet).
  const renews = new Date();
  renews.setMonth(renews.getMonth() + 1, 1);

  return (
    <SectionCard
      title="Plan & usage"
      description="AI replies are what your plan buys — here's what you've used."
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
              {renews.toLocaleDateString([], {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <Button variant="secondary">Upgrade plan</Button>
      </div>

      {isLoading ? (
        <PageLoader label="Loading usage…" />
      ) : usage ? (
        <div className="mt-5 space-y-5">
          {!usage.allowed && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-medium text-amber-900">
                  AI replies are paused
                </p>
                <p className="mt-0.5 text-xs text-amber-700">
                  {usage.reason} New leads are still captured — you can write
                  and send those replies yourself from the conversation.
                </p>
              </div>
            </div>
          )}

          <UsageBar
            label="AI replies this month"
            used={usage.month.used}
            limit={usage.month.limit}
            note="Resets on the 1st of each month."
          />
          <UsageBar
            label="AI replies today"
            used={usage.day.used}
            limit={usage.day.limit}
            note="A daily safety cap, so a busy day can't use up your month."
          />
        </div>
      ) : null}
    </SectionCard>
  );
}

export default function Settings() {
  const businessQuery = useBusiness();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Settings
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Manage what the AI knows, how it replies, and your account.
      </p>

      {businessQuery.isLoading ? (
        <PageLoader label="Loading your settings…" />
      ) : businessQuery.isError ? (
        <div className="mt-6">
          <Card>
            <ErrorState
              message={apiErrorMessage(
                businessQuery.error,
                "Couldn't load your business — have you finished onboarding?"
              )}
              onRetry={() => businessQuery.refetch()}
            />
          </Card>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <ReplyModeSection business={businessQuery.data} />
          <KnowledgeSection
            key={businessQuery.data.updated_at}
            business={businessQuery.data}
          />
          <DocumentsSection />
          <ChannelsSection />
          <BillingSection business={businessQuery.data} />
        </div>
      )}
    </div>
  );
}
