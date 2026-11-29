import { useState } from "react";
import { DEMO } from "../lib";
import { cn } from "../utils/cn";
import { CheckIcon, WalletMark } from "./Icons";

interface Field {
  name: keyof typeof DEMO;
  label: string;
  type: string;
  placeholder: string;
  inputMode?: "numeric" | "text" | "email" | "tel";
  error: string;
  normalize: (v: string) => string;
}

interface Step {
  label: string;
  title: string;
  desc: string;
  fields: Field[];
}

const plain = (v: string) => v.trim();

const STEPS: Step[] = [
  {
    label: "Account",
    title: "Sign in to your wallet",
    desc: "Enter the email and password linked to your account.",
    fields: [
      {
        name: "email",
        label: "Email address",
        type: "email",
        placeholder: "you@example.com",
        inputMode: "email",
        error: "We couldn't find an account with that email.",
        normalize: (v) => v.trim().toLowerCase(),
      },
      {
        name: "password",
        label: "Password",
        type: "password",
        placeholder: "Your password",
        error: "That password doesn't look right. Please try again.",
        normalize: plain,
      },
    ],
  },
  {
    label: "Mobile",
    title: "Confirm your mobile number",
    desc: "This should match the number registered with your account.",
    fields: [
      {
        name: "mobile",
        label: "Mobile number",
        type: "tel",
        placeholder: "01XXXXXXXXX",
        inputMode: "tel",
        error: "This mobile number doesn't match our records.",
        normalize: (v) => v.replace(/[\s-]/g, ""),
      },
    ],
  },
  {
    label: "NID",
    title: "National ID verification",
    desc: "Enter your National ID (NID) number.",
    fields: [
      {
        name: "nid",
        label: "NID number",
        type: "text",
        placeholder: "10-digit NID number",
        inputMode: "numeric",
        error: "NID number could not be verified.",
        normalize: (v) => v.replace(/\s/g, ""),
      },
    ],
  },
  {
    label: "Passport",
    title: "Passport verification",
    desc: "Enter the passport number exactly as printed in your passport.",
    fields: [
      {
        name: "passport",
        label: "Passport number",
        type: "text",
        placeholder: "e.g. A12345678",
        error: "Passport number could not be verified.",
        normalize: (v) => v.replace(/\s/g, "").toUpperCase(),
      },
    ],
  },
];

const PROFILE_ROWS: [string, string][] = [
  ["Name", "Amirul Islam"],
  ["Father's Name", "Abdul Majid Sarkar"],
  ["Mother's Name", "MST Rokeya Begum"],
  ["Mobile No", "01914537042"],
  ["Country Code", "BGD"],
];

export function Onboarding({ onProceed }: { onProceed: () => void }) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const done = step >= STEPS.length;
  const current = STEPS[step];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !current) return;
    const found: Record<string, string> = {};
    current.fields.forEach((f) => {
      if (f.normalize(values[f.name] ?? "") !== DEMO[f.name]) found[f.name] = f.error;
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setStep((s) => s + 1);
    }, 650);
  };

  const fillDemo = () => {
    if (!current) return;
    const next = { ...values };
    current.fields.forEach((f) => (next[f.name] = DEMO[f.name]));
    setValues(next);
    setErrors({});
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-8 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <WalletMark className="h-5 w-5" />
        </div>
        <span className="text-xl font-semibold tracking-tight">MyWallet</span>
      </div>

      <div className="w-full max-w-md">
        {/* stepper */}
        <ol className="mb-5 flex items-center justify-between px-1">
          {STEPS.map((s, i) => (
            <li key={s.label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition",
                    i < step || done
                      ? "bg-emerald-600 text-white"
                      : i === step
                        ? "bg-slate-900 text-white"
                        : "bg-slate-200 text-slate-500",
                  )}
                >
                  {i < step || done ? <CheckIcon className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="text-[11px] text-slate-500">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <span
                  className={cn(
                    "mx-2 mb-4 h-px flex-1 transition",
                    i < step || done ? "bg-emerald-500" : "bg-slate-200",
                  )}
                />
              )}
            </li>
          ))}
        </ol>

        {!done && current ? (
          <form onSubmit={submit} className="card" key={step} noValidate>
            <h1 className="text-xl font-semibold tracking-tight">{current.title}</h1>
            <p className="mt-1 text-sm text-slate-500">{current.desc}</p>

            <div className="mt-5 space-y-4">
              {current.fields.map((f, idx) => (
                <div key={f.name}>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {f.label}
                  </label>
                  <input
                    className={cn("input", errors[f.name] && "border-red-400 focus:border-red-500 focus:ring-red-100")}
                    type={f.type}
                    inputMode={f.inputMode}
                    placeholder={f.placeholder}
                    autoFocus={idx === 0}
                    autoComplete="off"
                    value={values[f.name] ?? ""}
                    onChange={(e) => {
                      setValues({ ...values, [f.name]: e.target.value });
                      setErrors({ ...errors, [f.name]: "" });
                    }}
                  />
                  {errors[f.name] && <p className="mt-1.5 text-sm text-red-600">{errors[f.name]}</p>}
                </div>
              ))}
            </div>

            <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
              {busy ? "Verifying…" : step === STEPS.length - 1 ? "Verify & finish" : "Continue"}
            </button>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
              >
                Demo mode — need the sample details?
              </button>
              {showHint && (
                <div className="mt-2 rounded-lg bg-slate-50 p-3 text-left text-xs text-slate-600">
                  {current.fields.map((f) => (
                    <p key={f.name}>
                      <span className="text-slate-400">{f.label}:</span>{" "}
                      <span className="font-mono">{DEMO[f.name]}</span>
                    </p>
                  ))}
                  <button type="button" onClick={fillDemo} className="mt-2 font-medium text-emerald-700 hover:underline">
                    Fill these in for me
                  </button>
                </div>
              )}
            </div>
          </form>
        ) : (
          <div className="card">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckIcon className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Identity verified</h1>
                <p className="text-sm text-slate-500">Here's the profile linked to your details.</p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {PROFILE_ROWS.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-right font-medium text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>

            <button onClick={onProceed} className="btn-primary mt-6 w-full">
              Proceed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
