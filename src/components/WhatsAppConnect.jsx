import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MessageCircle,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { Button, Card, Input, Label } from "./ui.jsx";
import { InlineError, Spinner } from "./states.jsx";
import { channelsApi, apiErrorMessage } from "../lib/api.js";

// Walks a non-technical owner through Twilio, since that's where the
// Account SID and Auth Token below come from.
const setupSteps = [
  {
    title: "Create a free Twilio account",
    body: (
      <>
        Sign up at{" "}
        <a
          href="https://www.twilio.com/try-twilio"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:underline"
        >
          twilio.com/try-twilio <ExternalLink size={11} />
        </a>
        . No card needed — you get free trial credit.
      </>
    ),
  },
  {
    title: "Open the WhatsApp sandbox",
    body: (
      <>
        In the Twilio console, go to{" "}
        <span className="font-medium text-slate-700">
          Messaging → Try it out → Send a WhatsApp message
        </span>
        .
      </>
    ),
  },
  {
    title: "Join the sandbox from your phone",
    body: (
      <>
        Twilio shows a message like{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
          join two-words
        </code>
        . Send exactly that from your WhatsApp to the number Twilio shows
        (usually +1 415 523 8886).
      </>
    ),
  },
  {
    title: "Copy your Account SID and Auth token",
    body: (
      <>
        On the Twilio console home page, scroll to{" "}
        <span className="font-medium text-slate-700">Account info</span>. The
        Account SID starts with{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">AC</code>
        ; click <span className="font-medium text-slate-700">Show</span> to
        reveal the Auth token. Paste both below.
      </>
    ),
  },
  {
    title: "Point Twilio back at LeadPilot",
    body: (
      <>
        After you connect, we show you a webhook URL. Paste it into Twilio's{" "}
        <span className="font-medium text-slate-700">
          “When a message comes in”
        </span>{" "}
        box (in the sandbox settings) so your leads' messages reach us.
      </>
    ),
  },
];

function SetupGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left cursor-pointer"
      >
        <HelpCircle size={15} className="shrink-0 text-blue-600" />
        <span className="flex-1 text-sm font-medium text-slate-800">
          Where do I find these? (5 steps)
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ol className="space-y-3 border-t border-slate-100 px-3 py-3">
          {setupSteps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-semibold text-blue-700">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800">
                  {step.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/**
 * Lets a business connect its own WhatsApp number. The credentials are
 * verified with the provider before they're stored, and the webhook URL
 * shown here is what the owner pastes into their Twilio console so
 * inbound messages find their way back to *their* business.
 */
export function WhatsAppConnect({ channel }) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    account_sid: "",
    auth_token: "",
    sender_id: "+14155238886", // Twilio's WhatsApp sandbox number
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["channels"] });

  const connect = useMutation({
    mutationFn: () =>
      channelsApi.connectWhatsApp({
        provider: "twilio",
        account_sid: form.account_sid.trim(),
        auth_token: form.auth_token.trim(),
        sender_id: form.sender_id.trim(),
      }),
    onSuccess: () => {
      setShowForm(false);
      setForm((f) => ({ ...f, auth_token: "" }));
      refresh();
    },
  });

  const test = useMutation({ mutationFn: channelsApi.testWhatsApp, onSuccess: refresh });
  const disconnect = useMutation({
    mutationFn: channelsApi.disconnectWhatsApp,
    onSuccess: refresh,
  });

  const copyWebhook = () => {
    navigator.clipboard.writeText(channel.webhook_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const error = connect.error || test.error || disconnect.error;

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900">WhatsApp</p>
            <p className="text-xs text-slate-500">
              {channel.connected
                ? `Replying from ${channel.sender_id}`
                : "Reply to WhatsApp messages automatically."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {channel.connected && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Connected
            </span>
          )}
          {channel.connected ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => test.mutate()}
                disabled={test.isPending}
              >
                {test.isPending ? <Spinner size={13} /> : <ShieldCheck size={14} />}
                Test
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => disconnect.mutate()}
                disabled={disconnect.isPending}
              >
                Disconnect
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowForm((s) => !s)}
            >
              Connect
            </Button>
          )}
        </div>
      </div>

      {test.isSuccess && !test.isPending && (
        <p className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-600">
          <Check size={14} /> WhatsApp is working
        </p>
      )}
      {error && (
        <div className="mt-3">
          <InlineError>{apiErrorMessage(error)}</InlineError>
        </div>
      )}

      {/* Connect form — the owner's own Twilio details */}
      {showForm && !channel.connected && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <p className="text-xs text-slate-600">
            Connect WhatsApp through{" "}
            <a
              href="https://console.twilio.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:underline"
            >
              Twilio <ExternalLink size={11} />
            </a>
            . We check your details before saving them, and store them
            encrypted.
          </p>

          <SetupGuide />

          <div>
            <Label hint="Twilio console → Account info. It starts with AC.">
              Account SID
            </Label>
            <Input
              value={form.account_sid}
              onChange={(e) =>
                setForm((f) => ({ ...f, account_sid: e.target.value }))
              }
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            />
          </div>
          <div>
            <Label hint="Right next to the Account SID — click 'Show' to reveal it.">
              Auth token
            </Label>
            <Input
              type="password"
              value={form.auth_token}
              onChange={(e) =>
                setForm((f) => ({ ...f, auth_token: e.target.value }))
              }
              placeholder="••••••••••••••••••••••••••••••••"
            />
          </div>
          <div>
            <Label hint="While testing, use Twilio's sandbox number: +14155238886. Later, this becomes your own business number.">
              WhatsApp number (the one replies are sent from)
            </Label>
            <Input
              value={form.sender_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, sender_id: e.target.value }))
              }
              placeholder="+14155238886"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => connect.mutate()}
              disabled={
                connect.isPending ||
                !form.account_sid.trim() ||
                !form.auth_token.trim()
              }
            >
              {connect.isPending && <Spinner size={14} />}
              Connect WhatsApp
            </Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Once connected, the owner needs to point Twilio back at us */}
      {channel.connected && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-sm font-medium text-amber-900">
            One last step — tell Twilio where to send your leads
          </p>
          <ol className="mt-2 space-y-1.5 text-xs text-amber-800">
            <li className="flex gap-2">
              <span className="font-semibold">1.</span>
              <span>Copy the URL below.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">2.</span>
              <span>
                In Twilio, open{" "}
                <span className="font-medium">
                  Messaging → Try it out → Send a WhatsApp message → Sandbox
                  settings
                </span>
                .
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">3.</span>
              <span>
                Paste it into{" "}
                <span className="font-medium">“When a message comes in”</span>,
                keep the method as <span className="font-medium">POST</span>,
                and save.
              </span>
            </li>
          </ol>
          <div className="mt-3 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded border border-amber-200 bg-white px-2.5 py-1.5 text-xs text-slate-700">
              {channel.webhook_url}
            </code>
            <Button variant="secondary" size="sm" onClick={copyWebhook}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="mt-2 text-xs text-amber-700">
            Without this, leads can still be replied to — but their messages
            won't reach LeadPilot.
          </p>
        </div>
      )}
    </Card>
  );
}
