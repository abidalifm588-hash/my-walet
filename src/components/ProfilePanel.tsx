import { useEffect, useRef, useState } from "react";
import {
  ADMIN_PASSWORD,
  BALANCE_PIN,
  PAYOUT_PIN,
  load,
  money,
  save,
  type Profile,
} from "../lib";
import { cn } from "../utils/cn";
import { Avatar } from "./Dashboard";
import { FOOTER_LINKS, INFO, type FooterLink } from "./infoContent";
import { CheckIcon, EyeOffIcon, FileIcon, LockIcon, UploadIcon, VerifiedBadge } from "./Icons";
import { Modal, PromptModal, SlideOver } from "./Modal";
import { Sandbox } from "./Sandbox";

interface Props {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  onSaveProfile: (p: Profile) => void;
  balance: number;
  setBalance: (n: number) => void;
  show120: boolean;
  onStartPayout: (channel: string, amount: 120 | 900) => void;
  pushNotice: (title: string, body: string) => void;
  restorePresets: () => void;
}

interface Lock {
  attempts: number;
  until: number | null;
}

const DAY = 24 * 60 * 60 * 1000;
const CHANNELS = ["Freelance Hub", "ProNetwork"];

function remaining(ms: number) {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.ceil((ms % 3_600_000) / 60_000);
  return m === 60 ? `${h + 1}h 0m` : `${h}h ${m}m`;
}

export function ProfilePanel(props: Props) {
  const { open, onClose, profile, onSaveProfile, balance, setBalance, show120, onStartPayout, pushNotice, restorePresets } = props;

  // ---- balance protection ----
  const [lock, setLock] = useState<Lock>(() => load<Lock>("mywallet.lock", { attempts: 0, until: null }));
  const [now, setNow] = useState(Date.now());
  const [showBalance, setShowBalance] = useState(false);
  const [prompt, setPrompt] = useState<null | "balance" | "admin">(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const lockedMs = lock.until ? lock.until - now : 0;
  const locked = lockedMs > 0;

  const updateLock = (l: Lock) => {
    setLock(l);
    save("mywallet.lock", l);
  };

  const submitBalancePin = (pin: string) => {
    setNow(Date.now());
    if (pin === BALANCE_PIN) {
      updateLock({ attempts: 0, until: null });
      setShowBalance(true);
      setPrompt(null);
      return null;
    }
    const attempts = (lock.until && lock.until <= Date.now() ? 0 : lock.attempts) + 1;
    if (attempts >= 3) {
      updateLock({ attempts, until: Date.now() + DAY });
      setPrompt(null);
      return null;
    }
    updateLock({ attempts, until: null });
    const left = 3 - attempts;
    return `Incorrect PIN. ${left} attempt${left === 1 ? "" : "s"} remaining.`;
  };

  // ---- payouts ----
  const [payoutUnlocked, setPayoutUnlocked] = useState(false);
  const [payoutPin, setPayoutPin] = useState("");
  const [payoutErr, setPayoutErr] = useState("");
  const [channel, setChannel] = useState<string | null>(null);

  // ---- profile editing ----
  const [draft, setDraft] = useState<Profile>(profile);
  const [saved, setSaved] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  const onPhoto = (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    const r = new FileReader();
    r.onload = () => setDraft((d) => ({ ...d, avatar: String(r.result) }));
    r.readAsDataURL(f);
  };

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  // ---- e-TIN ----
  const [etin, setEtin] = useState<{ name: string } | null>(() => load("mywallet.etin", null));
  const [etinErr, setEtinErr] = useState("");

  const onEtin = (f: File | undefined) => {
    if (!f) return;
    const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setEtinErr("Please choose a PDF file.");
      return;
    }
    setEtinErr("");
    const v = { name: f.name };
    setEtin(v);
    save("mywallet.etin", v);
  };

  // ---- footer / sandbox ----
  const [info, setInfo] = useState<FooterLink | null>(null);
  const [sandbox, setSandbox] = useState(false);

  return (
    <>
      <SlideOver open={open} onClose={onClose} title="Profile & account">
        <div className="space-y-4 p-4">
          {/* identity */}
          <section className="card flex items-center gap-4">
            <Avatar profile={profile} size="h-16 w-16" text="text-xl" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-lg font-semibold">
                <span className="truncate">{profile.name}</span>
                <VerifiedBadge className="h-5 w-5 shrink-0" />
              </p>
              <p className="truncate text-sm text-slate-500">{profile.email}</p>
              <p className="truncate text-sm text-slate-500">
                {profile.mobile} · {profile.location}
              </p>
            </div>
          </section>

          {/* balance */}
          <section className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
            <p className="text-sm text-slate-400">Total balance</p>
            {showBalance ? (
              <>
                <p className="mt-1 text-4xl font-semibold tracking-tight">{money(balance)}</p>
                <button
                  onClick={() => setShowBalance(false)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
                >
                  <EyeOffIcon className="h-4 w-4" /> Hide balance
                </button>
              </>
            ) : (
              <>
                <p className="mt-1 text-4xl font-semibold tracking-widest text-slate-600">••••••</p>
                <button
                  disabled={locked}
                  onClick={() => setPrompt("balance")}
                  className={cn(
                    "mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition",
                    locked
                      ? "cursor-not-allowed bg-slate-800 text-slate-500"
                      : "bg-white text-slate-900 hover:bg-slate-100",
                  )}
                >
                  <LockIcon className="h-4 w-4" />
                  {locked ? "Locked" : "Tap to see balance"}
                </button>
                {locked && (
                  <p className="mt-3 text-xs leading-relaxed text-amber-300">
                    Too many incorrect PIN attempts. Balance access is locked for 24 hours — try again
                    in {remaining(lockedMs)}.
                  </p>
                )}
              </>
            )}
          </section>

          {/* payouts */}
          <section className="card">
            <h3 className="font-semibold">Payouts</h3>
            {!payoutUnlocked ? (
              <form
                className="mt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (payoutPin.trim() === PAYOUT_PIN) {
                    setPayoutUnlocked(true);
                    setPayoutErr("");
                    setPayoutPin("");
                  } else {
                    setPayoutErr("Incorrect payout PIN.");
                    setPayoutPin("");
                  }
                }}
              >
                <p className="text-sm text-slate-500">Enter your payout PIN to see available channels.</p>
                <div className="mt-3 flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Payout PIN"
                    value={payoutPin}
                    onChange={(e) => {
                      setPayoutPin(e.target.value);
                      setPayoutErr("");
                    }}
                    className="input"
                  />
                  <button type="submit" disabled={!payoutPin} className="btn-primary">
                    Unlock
                  </button>
                </div>
                {payoutErr && <p className="mt-2 text-sm text-red-600">{payoutErr}</p>}
              </form>
            ) : (
              <div className="mt-3">
                <p className="text-sm text-slate-500">Choose a payout channel.</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CHANNELS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setChannel(channel === c ? null : c)}
                      className={cn(
                        "rounded-xl border px-3 py-3 text-sm font-medium transition",
                        channel === c
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50",
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                {channel && (
                  <div className="mt-4">
                    <p className="text-sm text-slate-500">Select an amount for {channel}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {show120 && (
                        <button
                          onClick={() => onStartPayout(channel, 120)}
                          className="rounded-xl border border-slate-200 py-3 text-lg font-semibold transition hover:border-emerald-500 hover:bg-emerald-50"
                        >
                          $120
                        </button>
                      )}
                      <button
                        onClick={() => onStartPayout(channel, 900)}
                        className="rounded-xl border border-slate-200 py-3 text-lg font-semibold transition hover:border-emerald-500 hover:bg-emerald-50"
                      >
                        $900
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* edit profile */}
          <section className="card">
            <h3 className="font-semibold">Edit profile</h3>
            <form
              className="mt-4 space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                onSaveProfile({ ...draft, name: draft.name.trim() || profile.name });
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2200);
              }}
            >
              <div className="flex items-center gap-4">
                <Avatar profile={draft} size="h-14 w-14" text="text-lg" />
                <div className="flex gap-2">
                  <button type="button" onClick={() => photoRef.current?.click()} className="btn-outline !py-2">
                    Change photo
                  </button>
                  {draft.avatar && (
                    <button type="button" onClick={() => setDraft({ ...draft, avatar: null })} className="btn-ghost !py-2">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    onPhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>

              {(
                [
                  ["name", "Full name", "text"],
                  ["email", "Email", "email"],
                  ["mobile", "Mobile number", "tel"],
                  ["location", "Location", "text"],
                ] as const
              ).map(([k, label, type]) => (
                <div key={k}>
                  <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
                  <input
                    type={type}
                    className="input"
                    value={draft[k]}
                    onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                  />
                </div>
              ))}

              <div className="flex items-center gap-3 pt-1">
                <button type="submit" disabled={!dirty} className="btn-primary">
                  Save changes
                </button>
                {saved && (
                  <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                    <CheckIcon className="h-4 w-4" /> Saved
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* e-TIN */}
          <section className="card">
            <h3 className="font-semibold">e-TIN certificate</h3>
            {etin ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-900">Your e-TIN is verified</p>
                  <p className="flex items-center gap-1 truncate text-xs text-emerald-700">
                    <FileIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{etin.name}</span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">Upload your e-TIN certificate as a PDF.</p>
            )}
            <label className="btn-outline mt-3 cursor-pointer gap-2">
              <UploadIcon className="h-4 w-4" />
              {etin ? "Replace certificate" : "Upload e-TIN Certificate"}
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  onEtin(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {etinErr && <p className="mt-2 text-sm text-red-600">{etinErr}</p>}
          </section>

          {/* footer links */}
          <footer className="px-1 pt-2">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {FOOTER_LINKS.map((l) => (
                <li key={l}>
                  <button onClick={() => setInfo(l)} className="text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline">
                    {l}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-400">© {new Date().getFullYear()} MyWallet</p>
            <div className="mt-6 flex justify-center pb-2">
              <button
                onClick={() => setPrompt("admin")}
                className="rounded px-2 py-1 text-[10px] font-semibold tracking-widest text-slate-300 transition hover:bg-slate-200 hover:text-slate-500"
              >
                HS
              </button>
            </div>
          </footer>
        </div>
      </SlideOver>

      {prompt === "balance" && (
        <PromptModal
          title="Enter your PIN"
          description="Enter your PIN to reveal your balance. After 3 incorrect attempts, access is locked for 24 hours."
          label="PIN"
          inputMode="numeric"
          submitLabel="Unlock"
          onSubmit={submitBalancePin}
          onClose={() => setPrompt(null)}
        />
      )}

      {prompt === "admin" && (
        <PromptModal
          title="Admin access"
          description="Enter the admin password to open the sandbox state editor."
          label="Password"
          submitLabel="Open"
          onSubmit={(v) => {
            if (v !== ADMIN_PASSWORD) return "Incorrect password.";
            setPrompt(null);
            setSandbox(true);
            return null;
          }}
          onClose={() => setPrompt(null)}
        />
      )}

      {sandbox && (
        <Sandbox
          balance={balance}
          setBalance={setBalance}
          pushNotice={pushNotice}
          restorePresets={restorePresets}
          clearLock={() => updateLock({ attempts: 0, until: null })}
          onClose={() => setSandbox(false)}
        />
      )}

      {info && (
        <Modal title={info} onClose={() => setInfo(null)} wide>
          <div className="space-y-3 text-sm leading-relaxed text-slate-600">
            {INFO[info].map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <button onClick={() => setInfo(null)} className="btn-primary">
              Got it
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
