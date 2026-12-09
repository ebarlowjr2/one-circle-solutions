import type { IconName } from "@/components/ui/icons";

// "One Circle for Startups" — a gated, subsidized security program aimed at
// early-stage, cash-conscious startups. Public landing page sells it; the
// application at /startups/apply is the qualification gate.

export const startupProgram = {
  slug: "startups",
  programName: "One Circle for Startups",
  planName: "Founders Plan",
  price: 199,
  priceLabel: "$199",
  priceUnit: "per month",
  endpoints: 5,
  endpointLabel: "Up to 5 endpoints",

  hero: {
    eyebrow: "One Circle for Startups",
    headline: "Enterprise-grade security for startups — $199/month",
    subhead:
      "A full managed security operation — AI endpoint protection, a 24/7 SOC, patching, and monitoring — for up to 5 PCs or servers. Built for early-stage teams that need to look secure to customers and investors, without a security hire or an enterprise budget.",
    note: "No setup fee. No long-term contract. Apply to see if your startup qualifies.",
  },

  // The "extraordinary bundle" — real MSSP capabilities, startup-priced.
  includes: [
    {
      icon: "shield" as IconName,
      title: "SentinelOne Advanced EDR",
      description:
        "AI-powered endpoint protection that stops ransomware, malware, and zero-day threats in real time — with one-click rollback if something slips through.",
    },
    {
      icon: "radar" as IconName,
      title: "24/7 Security Operations Center (SOC)",
      description:
        "Real analysts watching your environment around the clock — investigating alerts and responding so you're covered nights, weekends, and holidays.",
    },
    {
      icon: "eye" as IconName,
      title: "Managed detection & response",
      description:
        "Threats detected across endpoints and identities, triaged by humans, and contained on pre-agreed authority — not left in a console nobody reads.",
    },
    {
      icon: "bolt" as IconName,
      title: "Automated patch management",
      description:
        "Operating system and third-party updates deployed and verified automatically, so the vulnerabilities attackers love stay closed.",
    },
    {
      icon: "chart" as IconName,
      title: "SIEM & log monitoring",
      description:
        "Centralized logging and correlation across your systems, so suspicious activity gets caught and you have the audit trail customers ask for.",
    },
    {
      icon: "scan" as IconName,
      title: "Vulnerability scanning",
      description:
        "Continuous scanning with a prioritized, plain-English fix list — so you spend effort on the exposures that actually matter.",
    },
    {
      icon: "layers" as IconName,
      title: "Hardening & secure baselines",
      description:
        "DISA STIG-aligned OS hardening, MFA and secure-login setup, and sane defaults applied from day one — the stuff every security review checks for.",
    },
    {
      icon: "compass" as IconName,
      title: "Compliance foundation + a real team",
      description:
        "Configuration aligned to SOC 2 and HIPAA controls to unblock enterprise deals, plus a named contact on our team who actually knows your environment.",
    },
  ],

  outcomes: [
    "Pass the security questionnaire that's blocking your next enterprise deal",
    "Answer \"what's your security posture?\" from investors with confidence",
    "Real 24/7 coverage without a $150k security hire",
    "Setup, deployment, and a monthly report — all included",
  ],

  qualify: {
    heading: "Who qualifies",
    intro:
      "The Founders Plan is subsidized for genuinely early-stage startups. You're a strong fit if most of these are true:",
    criteria: [
      "Founded within the last 5 years",
      "Fewer than 25 employees",
      "Pre-seed through Series A (or bootstrapped and growing)",
      "Around 5 endpoints to protect to start (we scale with you)",
      "A U.S.-based company",
    ],
    note: "Not sure if you qualify? Apply anyway — we review every application and will tell you honestly, and point you to the right plan if the Founders Plan isn't the fit.",
  },

  steps: [
    {
      title: "Apply",
      description:
        "Tell us about your startup in a two-minute form. We review every application to confirm fit.",
    },
    {
      title: "Qualify",
      description:
        "If you're approved, we lock in the $199/month Founders rate and schedule a short onboarding call.",
    },
    {
      title: "Onboard",
      description:
        "We deploy endpoint protection, stand up monitoring, and harden your systems — typically within days, done with you.",
    },
    {
      title: "Relax",
      description:
        "Your SOC is live. You get a named contact, a monthly report, and a security story you can take to customers and investors.",
    },
  ],

  faqs: [
    {
      q: "Is this really a full security operation at $199/month?",
      a: "Yes — it's the same stack and 24/7 SOC we run for larger clients, subsidized for early-stage startups and capped at 5 endpoints. It's a deliberate loss-leader: we'd rather grow with you from day one than meet you after an incident. As you scale past 5 endpoints, pricing scales with you.",
    },
    {
      q: "Why do I have to apply instead of just signing up?",
      a: "The Founders rate is reserved for genuinely early-stage startups, so we confirm fit before enrolling you. It's a quick review, not a gauntlet — and if you don't qualify, we'll point you to the right plan rather than leave you hanging.",
    },
    {
      q: "What counts as an \"endpoint\"?",
      a: "Any PC, laptop, or server we protect and monitor. The Founders Plan covers up to five. Need more? Apply anyway and we'll quote the right size.",
    },
    {
      q: "Do we have to replace our existing tools?",
      a: "No. Where it makes sense we operate alongside what you already have, and everything we deploy and configure stays yours. No lock-in.",
    },
    {
      q: "Will this help with SOC 2 or a customer security questionnaire?",
      a: "It's a strong foundation — EDR, monitoring, patching, logging, and hardening are exactly what questionnaires and SOC 2 ask about. When you're ready to formalize an audit, our compliance team takes it from there.",
    },
    {
      q: "How fast can we be protected?",
      a: "Most startups are onboarded within days of approval — endpoint protection and monitoring go live first, with hardening and the rest following right behind.",
    },
  ],
} as const;
