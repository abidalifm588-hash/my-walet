import { useEffect, useRef, useState } from "react";
import { money } from "../lib";
import { Modal } from "./Modal";
import { CheckIcon, InfoIcon } from "./Icons";

type Step = "confirm" | "account" | "processing" | "success" | "limit";

interface Props {
  channel: string;
  amount: 120 | 900;
  onClose: () => void;
  /** called once the $120 transfer timer completes */
  onComplete120: (channel: string) => void;
  /** called the first time a $900 account number is submitted */
  onLimit900: () => void;
}

const PROCESS_MS = 20_000;

export function PayoutFlow({ channel, amount, onClose, onComplete120, onLimit900 }: Props) {
  const [step, setStep] = useState<Step>(amount === 900 ? "confirm" : "account");
  const [agreed, setAgreed] = useState(false);
  const [account, setAccount] = useState("");
  const [progress, setProgress] = useState(0);
  const limitFired = useRef(false);
  const doneRef = useRef(onComplete120);
  doneRef.current = onComplete120;

  const valid = /^\d{16}$/.test(account);

  // 20 second transfer progress for the $120 payout
  useEffect(() => {
    if (step !== "processing") return;
    const start = Date.now();
    const id = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / PROCESS_MS);
      setProgress(p);
      if (p >= 1) {
        window.clearInterval(id);
        doneRef.current(channel);
        setStep("success");
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [step, channel]);

  const submitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    if (amount === 120) {
      setProgress(0);
      setStep("processing");
    } else {
      if (!limitFired.current) {
        limitFired.current = true;
        onLimit900();
      }
      setStep("limit");
    }
  };

  if (step === "confirm") {
    return (
      <Modal title="Confirm your details" onClose={onClose}>
        <p className="text-sm leading-relaxed text-slate-500">
          You're about to request a {money(amount)} payout through {channel}.
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 text-sm text-slate-700 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-emerald-600"
          />
          <span>I confirm that all of my details are accurate and I'd like to continue.</span>
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button disabled={!agreed} onClick={() => setStep("account")} className="btn-primary">
            Continue
          </button>
        </div>
      </Modal>
    );
  }

  if (step === "account") {
    return (
      <Modal title="Bank account details" onClose={onClose}>
        <form onSubmit={submitAccount}>
          <p className="text-sm text-slate-500">
            {money(amount)} via {channel}. Enter the 16-digit bank account number to receive funds.
          </p>
          <label className="mt-4 block text-sm font-medium text-slate-700">Bank account number</label>
          <input
            autoFocus
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000000000000000"
            value={account}
            onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 16))}
            className="input mt-1.5 font-mono tracking-wider"
          />
          <p className="mt-1.5 text-xs text-slate-400">{account.length}/16 digits</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={!valid} className="btn-primary">
              Submit
            </button>
          </div>
        </form>
      </Modal>
    );
  }

  if (step === "processing") {
    const pct = Math.round(progress * 100);
    const secs = Math.max(0, Math.ceil((1 - progress) * (PROCESS_MS / 1000)));
    return (
      <Modal title="Processing transfer">
        <p className="text-sm text-slate-500">
          Sending {money(amount)} to account ending in {account.slice(-4)}. Please keep this window
          open.
        </p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{pct}%</span>
          <span>about {secs}s remaining</span>
        </div>
      </Modal>
    );
  }

  if (step === "success") {
    return (
      <Modal onClose={onClose}>
        <div className="py-2 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Transfer complete</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            The specified amount has been transferred to your bank account.
          </p>
          <button onClick={onClose} className="btn-primary mt-6 w-full">
            Done
          </button>
        </div>
      </Modal>
    );
  }

  // limit notice (amount === 900)
  return (
    <Modal onClose={onClose}>
      <div className="py-2 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <InfoIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Withdrawal limit reached</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Your passport endorsement limit does not cover a $900 single withdrawal.
        </p>
        <div className="mt-6 flex gap-2">
          <button onClick={onClose} className="btn-outline flex-1">
            Close
          </button>
          <button
            onClick={() => {
              setAccount("");
              setStep("account");
            }}
            className="btn-primary flex-1"
          >
            Try Again
          </button>
        </div>
      </div>
    </Modal>
  );
}
