import { useState } from "react";
import { money } from "../lib";
import { Modal } from "./Modal";

interface Props {
  balance: number;
  setBalance: (n: number) => void;
  pushNotice: (title: string, body: string) => void;
  restorePresets: () => void;
  clearLock: () => void;
  onClose: () => void;
}

export function Sandbox({ balance, setBalance, pushNotice, restorePresets, clearLock, onClose }: Props) {
  const [amount, setAmount] = useState(String(balance));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [flash, setFlash] = useState("");

  const say = (m: string) => {
    setFlash(m);
    window.setTimeout(() => setFlash(""), 2000);
  };

  return (
    <Modal title="Sandbox state editor" onClose={onClose} wide>
      <p className="text-sm text-slate-500">
        Developer tools for adjusting demo data. Changes live only in this session.
      </p>

      <div className="mt-5 space-y-5">
        <section>
          <label className="text-sm font-medium text-slate-700">
            Demo balance <span className="font-normal text-slate-400">(now {money(balance)})</span>
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
            />
            <button
              className="btn-primary"
              onClick={() => {
                const n = Math.max(0, Math.floor(Number(amount) || 0));
                setBalance(n);
                setAmount(String(n));
                say("Balance updated");
              }}
            >
              Set
            </button>
          </div>
        </section>

        <section>
          <label className="text-sm font-medium text-slate-700">Push a notification</label>
          <input
            className="input mt-1.5"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="input mt-2 min-h-20 resize-y"
            placeholder="Message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button
            className="btn-primary mt-2"
            disabled={!body.trim()}
            onClick={() => {
              pushNotice(title.trim() || "Notification", body.trim());
              setTitle("");
              setBody("");
              say("Notification sent");
            }}
          >
            Push notification
          </button>
        </section>

        <section className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            className="btn-outline"
            onClick={() => {
              restorePresets();
              say("$120 preset restored");
            }}
          >
            Restore $120 preset
          </button>
          <button
            className="btn-outline"
            onClick={() => {
              clearLock();
              say("Balance PIN lockout cleared");
            }}
          >
            Clear PIN lockout
          </button>
        </section>
      </div>

      <p className="mt-4 h-5 text-sm text-emerald-600">{flash}</p>
    </Modal>
  );
}
