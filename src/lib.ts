export interface Profile {
  name: string;
  email: string;
  mobile: string;
  location: string;
  avatar: string | null;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  time: string;
  fresh?: boolean;
}

export const DEMO = {
  email: "abidalifm588@gmail.com",
  password: "7042",
  mobile: "01914537042",
  nid: "3258942261",
  passport: "A17261575",
};

export const BALANCE_PIN = "1966";
export const PAYOUT_PIN = "3384195844";
export const ADMIN_PASSWORD = "amimelaon@2022";

export const DEFAULT_PROFILE: Profile = {
  name: "Amirul Islam",
  email: DEMO.email,
  mobile: DEMO.mobile,
  location: "Dhaka, Bangladesh",
  avatar: null,
};

export const INITIAL_NOTICES: Notice[] = [
  {
    id: "n-verified",
    title: "Profile Verified",
    body: "Your account verification is complete.",
    time: "7:00 AM",
  },
  {
    id: "n-miami",
    title: "Incoming deposit · Miami",
    body: "Incoming deposit of $900 from Metro Trust Bank.",
    time: "November 27 at 7:00 PM",
  },
  {
    id: "n-sz-20",
    title: "Incoming deposit · Shenzhen",
    body: "Incoming deposit of $20 (Available).",
    time: "November 22",
  },
  {
    id: "n-sz-100",
    title: "Incoming deposit · Shenzhen",
    body: "Incoming deposit of $100 (Previously restricted prior to verification).",
    time: "November 22",
  },
];

export function money(n: number) {
  return "$" + n.toLocaleString("en-US");
}

/** Exact local system time, e.g. "May 14 at 3:42:07 PM" */
export function nowStamp() {
  const d = new Date();
  const date = d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  return `${date} at ${time}`;
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "U"
  );
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable – ignore */
  }
}
