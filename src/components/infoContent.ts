export const FOOTER_LINKS = [
  "Privacy Policy",
  "Terms of Service",
  "About",
  "Press",
  "Copyright",
  "Contact Us",
  "Creators",
  "Advertise",
  "Developers",
  "Policy & Safety",
] as const;

export type FooterLink = (typeof FOOTER_LINKS)[number];

export const INFO: Record<FooterLink, string[]> = {
  "Privacy Policy": [
    "MyWallet collects only the information needed to verify your identity and process your transfers, such as your name, contact details and government-issued ID numbers.",
    "We never sell personal data. Information is shared with banking partners and regulators only where required to complete a payout or meet legal obligations. You can request a copy of your data or ask us to delete it at any time.",
    "This is sample documentation provided for demonstration purposes.",
  ],
  "Terms of Service": [
    "By using MyWallet you agree to provide accurate information, keep your PINs and passwords private, and use the service only for lawful purposes.",
    "Withdrawals are subject to verification, tier limits and partner bank availability. Transfers that fail validation may be reverted to the originating source.",
    "This is sample documentation provided for demonstration purposes.",
  ],
  About: [
    "MyWallet is a simple, secure wallet for receiving and withdrawing international payments. We built it for freelancers and independent professionals who are tired of slow, confusing payout tools.",
    "Our compliance and operations desk is based in Toronto, Canada.",
  ],
  Press: [
    "For media enquiries, interview requests and brand assets, please contact our communications team.",
    "Press kit (logos, product screenshots and fact sheet) is available on request. Sample contact: press@mywallet.example",
  ],
  Copyright: [
    "© 2025 MyWallet. All rights reserved. The MyWallet name, logo and interface design are protected by copyright and trademark law.",
    "If you believe content on our platform infringes your rights, please send a notice with a description of the work and a link to the material in question.",
  ],
  "Contact Us": [
    "Our support team is available Monday to Friday, 9:00 AM – 6:00 PM (Eastern Time).",
    "Email: support@mywallet.example\nPhone: +1 (416) 555-0148\nCompliance & Operations, Toronto, Canada",
  ],
  Creators: [
    "Creator accounts let writers, designers and developers receive payments from clients around the world with transparent fees and clear payout timelines.",
    "Tools for invoicing and tax documents are on the roadmap. This is sample documentation.",
  ],
  Advertise: [
    "Reach a global audience of freelancers and small businesses. We offer sponsored placements and newsletter slots with clear, privacy-respecting measurement.",
    "To request a media kit and rate card, write to ads@mywallet.example.",
  ],
  Developers: [
    "The MyWallet developer platform offers a REST API for balances, payouts and webhooks. Sandbox keys are available for testing without moving real money.",
    "Documentation, SDK samples and a status page are available in the developer portal. This is sample documentation.",
  ],
  "Policy & Safety": [
    "We use PIN protection, device checks and transaction monitoring to keep your funds safe. Never share your PIN with anyone, including people who claim to work for MyWallet.",
    "If you notice suspicious activity, contact support right away so we can secure your account. Repeated failed PIN entries will temporarily lock access to your balance.",
  ],
};
