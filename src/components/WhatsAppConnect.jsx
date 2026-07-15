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
const twilioSteps = [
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

// Meta's own WhatsApp Cloud API — leads message the number directly,
// with no join code, which is what a real customer expects.
const metaSteps = [
  {
    title: "Create a Meta app",
    body: (
      <>
        Go to{" "}
        <a
          href="https://developers.facebook.com/apps"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:underline"
        >
          developers.facebook.com <ExternalLink size={11} />
        </a>
        , create an app of type <span className="font-medium">Business</span>,
        and add the <span className="font-medium">WhatsApp</span> use case.
      </>
    ),
  },
  {
    title: "Open WhatsApp → Step 1. Try it out",
    body: (
      <>
        Meta gives you a free test number — you don't need a SIM of your own
        while testing.
      </>
    ),
  },
  {
    title: "Generate an access token",
    body: (
      <>
        Click <span className="font-medium">Generate token</span> and copy it.
        The test token lasts 24 hours; a System User token lasts forever.
      </>
    ),
  },
  {
    title: "Add the numbers you'll test with",
    body: (
      <>
        Under <span className="font-medium">Recipient</span>, open{" "}
        <span className="font-medium">Manage phone number list</span> and verify
        your own WhatsApp number by OTP. Up to 5 numbers — no join code needed.
      </>
    ),
  },
  {
    title: "Paste the token and phone number ID below",
    body: (
      <>
        Both are on that same page. Then copy the webhook URL we show you into
        Meta's <span className="font-medium">Configuration → Webhook</span>.
      </>
    ),
  },
];

function SetupGuide({ provider }) {
  const [open, setOpen] = useState(false);
  const steps = provider === "meta" ? metaSteps : twilioSteps;

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left cursor-pointer"
      >
        <HelpCircle size={15} className="shrink-0 text-blue-600" />
        <span className="flex-1 text-sm font-medium text-slate-800">
          Where do I find these? ({steps.length} steps)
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
          {steps.map((step, i) => (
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
  const [provider, setProvider] = useState("meta");
  const [form, setForm] = useState({
    // Twilio
    account_sid: "",
    auth_token: "",
    sender_id: "+14155238886", // Twilio's WhatsApp sandbox number
    // Meta
    access_token: "",
    phone_number_id: "",
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["channels"] });

  const connect = useMutation({
    mutationFn: () =>
      channelsApi.connectWhatsApp(
        provider === "twilio"
          ? {
              provider: "twilio",
              account_sid: form.account_sid.trim(),
              auth_token: form.auth_token.trim(),
              sender_id: form.sender_id.trim(),
            }
          : {
              provider: "meta",
              access_token: form.access_token.trim(),
              phone_number_id: form.phone_number_id.trim(),
            }
      ),
    onSuccess: () => {
      setShowForm(false);
      setForm((f) => ({ ...f, auth_token: "", access_token: "" }));
      refresh();
    },
  });

  const canSubmit =
    provider === "twilio"
      ? form.account_sid.trim() && form.auth_token.trim()
      : form.access_token.trim() && form.phone_number_id.trim();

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
          {/* Which provider carries the messages */}
          <div>
            <Label hint="Meta is WhatsApp's own API — leads message you directly, with no join code.">
              How are you connecting?
            </Label>
            <div className="flex flex-wrap gap-2">
              {[
                { key: "meta", label: "Meta (WhatsApp Cloud API)" },
                { key: "twilio", label: "Twilio" },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setProvider(p.key)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                    provider === p.key
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <SetupGuide provider={provider} />

          {provider === "twilio" ? (
            <>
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
                  WhatsApp number (replies are sent from this)
                </Label>
                <Input
                  value={form.sender_id}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sender_id: e.target.value }))
                  }
                  placeholder="+14155238886"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <Label hint="Meta → WhatsApp → Step 1. Try it out → Generate token.">
                  Access token
                </Label>
                <Input
                  type="password"
                  value={form.access_token}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, access_token: e.target.value }))
                  }
                  placeholder="EAA••••••••••••••••••••••••"
                />
              </div>
              <div>
                <Label hint="On the same page, under your WhatsApp number. It's a long number, not the phone number itself.">
                  Phone number ID
                </Label>
                <Input
                  value={form.phone_number_id}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone_number_id: e.target.value }))
                  }
                  placeholder="1175542508980192"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={() => connect.mutate()}
              disabled={connect.isPending || !canSubmit}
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

      {/* Once connected, the owner needs to point the provider back at us */}
      {channel.connected && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-sm font-medium text-amber-900">
            One last step — tell{" "}
            {channel.provider === "meta" ? "Meta" : "Twilio"} where to send your
            leads
          </p>

          {channel.provider === "meta" ? (
            <ol className="mt-2 space-y-1.5 text-xs text-amber-800">
              <li className="flex gap-2">
                <span className="font-semibold">1.</span>
                <span>Copy the URL below.</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold">2.</span>
                <span>
                  In your Meta app, open{" "}
                  <span className="font-medium">
                    WhatsApp → Configuration → Webhook → Edit
                  </span>
                  .
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold">3.</span>
                <span>
                  Paste it as the <span className="font-medium">Callback URL</span>,
                  use{" "}
                  <code className="rounded bg-white px-1 py-0.5">
                    leadpilot-verify-token
                  </code>{" "}
                  as the <span className="font-medium">Verify token</span>, and
                  save.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold">4.</span>
                <span>
                  Still on that page, <span className="font-medium">Subscribe</span>{" "}
                  to the <span className="font-medium">messages</span> field.
                </span>
              </li>
            </ol>
          ) : (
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
          )}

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
