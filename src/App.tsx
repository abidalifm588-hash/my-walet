import { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { Notifications } from "./components/Notifications";
import { Onboarding } from "./components/Onboarding";
import { PayoutFlow } from "./components/PayoutFlow";
import { ProfilePanel } from "./components/ProfilePanel";
import {
  DEFAULT_PROFILE,
  INITIAL_NOTICES,
  load,
  nowStamp,
  save,
  type Notice,
  type Profile,
} from "./lib";

let counter = 0;

export default function App() {
  const [stage, setStage] = useState<"onboarding" | "dashboard">("onboarding");
  const [profile, setProfile] = useState<Profile>(() => load("mywallet.profile", DEFAULT_PROFILE));
  const [balance, setBalance] = useState(1020); // $120 previous + $900 recent deposit
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [unread, setUnread] = useState(0);
  const [show120, setShow120] = useState(true);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [payout, setPayout] = useState<{ channel: string; amount: 120 | 900 } | null>(null);

  const pushNotice = (title: string, body: string) => {
    const n: Notice = { id: `dyn-${Date.now()}-${counter++}`, title, body, time: nowStamp(), fresh: true };
    setNotices((prev) => [n, ...prev]);
    setUnread((u) => u + 1);
  };

  const deduct = (amt: number) => setBalance((b) => Math.max(0, b - amt));

  const saveProfile = (p: Profile) => {
    setProfile(p);
    save("mywallet.profile", p);
  };

  if (stage === "onboarding") {
    return <Onboarding onProceed={() => setStage("dashboard")} />;
  }

  return (
    <>
      <Dashboard
        profile={profile}
        unread={unread}
        onOpenNotifications={() => {
          setNotifOpen(true);
          setUnread(0);
        }}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <Notifications open={notifOpen} onClose={() => setNotifOpen(false)} notices={notices} />

      <ProfilePanel
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        onSaveProfile={saveProfile}
        balance={balance}
        setBalance={setBalance}
        show120={show120}
        onStartPayout={(channel, amount) => setPayout({ channel, amount })}
        pushNotice={pushNotice}
        restorePresets={() => setShow120(true)}
      />

      {payout && (
        <PayoutFlow
          key={`${payout.channel}-${payout.amount}`}
          channel={payout.channel}
          amount={payout.amount}
          onClose={() => setPayout(null)}
          onComplete120={() => {
            deduct(120);
            setShow120(false);
            pushNotice("Withdrawal", "$120 has been withdrawn.");
          }}
          onLimit900={() => {
            deduct(900);
            pushNotice(
              "Withdrawal returned",
              "Your passport does not have the withdrawal limit for $900, so the funds have been returned to the sender's account. Please update your passport dollar endorsement limit.",
            );
          }}
        />
      )}
    </>
  );
}
