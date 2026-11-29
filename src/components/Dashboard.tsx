import { initials, type Profile } from "../lib";
import { BellIcon, VerifiedBadge, WalletMark } from "./Icons";

interface Props {
  profile: Profile;
  unread: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

export function Avatar({ profile, size = "h-9 w-9", text = "text-sm" }: { profile: Profile; size?: string; text?: string }) {
  return profile.avatar ? (
    <img src={profile.avatar} alt="" className={`${size} rounded-full object-cover`} />
  ) : (
    <span
      className={`${size} ${text} flex items-center justify-center rounded-full bg-slate-900 font-semibold text-white`}
    >
      {initials(profile.name)}
    </span>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function Dashboard({ profile, unread, onOpenNotifications, onOpenProfile }: Props) {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 pb-16 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <WalletMark className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">MyWallet</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            NFC Connected
          </span>

          <button
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative rounded-full p-2 text-slate-600 transition hover:bg-slate-200/70"
          >
            <BellIcon className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {unread}
              </span>
            )}
          </button>

          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-200/70 sm:pr-3"
          >
            <Avatar profile={profile} />
            <span className="hidden items-center gap-1 text-sm font-medium sm:flex">
              {profile.name}
              <VerifiedBadge className="h-4 w-4" />
            </span>
            <VerifiedBadge className="h-4 w-4 sm:hidden" />
          </button>
        </div>
      </header>

      <main className="mt-6 sm:mt-10">
        <p className="text-sm text-slate-500">Welcome back, {profile.name.split(" ")[0]}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          {greeting()}, VIP Member
        </h1>

        <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
          <div className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </span>
            <p className="text-[15px] leading-relaxed text-emerald-950">
              Your profile is verified. Please review all payout details carefully before submitting
              a withdrawal request. If multiple payout attempts fail validation, pending funds are
              automatically reverted to the originating source. You may coordinate with the sender
              to re-initiate the transfer if needed, so please double-check all details before
              confirming.
            </p>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600 sm:p-6">
          <p>
            Custom amount withdrawals are currently locked for new verified tiers. Complete 2
            standard tier withdrawals first to unlock custom payout amounts.
          </p>
          <p className="mt-3">Thank you for using our platform.</p>
          <p className="mt-3 font-medium text-slate-800">
            Arshcroft
            <br />
            <span className="font-normal text-slate-500">
              Compliance &amp; Operations
              <br />
              Toronto, Canada
            </span>
          </p>
        </section>
      </main>
    </div>
  );
}
