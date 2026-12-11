export type ArticleSection = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
};

export type Article = {
  slug: string;
  title: string;
  description: string;
  category: "Guide" | "Checklist" | "Blog";
  datePublished: string;
  dateModified: string;
  readTime: string;
  relatedServices: string[]; // service slugs
  sections: ArticleSection[];
  // Optional pointer to another resource (e.g. the live threat dashboard),
  // rendered as a callout at the end of the article.
  furtherReading?: { href: string; label: string; description: string };
};

export const articles: Article[] = [
  {
    slug: "questions-to-ask-before-signing-with-an-mssp",
    title: "12 questions to ask before signing with any MSSP",
    description:
      "The questions that separate a real security operation from a ticket-forwarding service — including the ones vendors hope you won't ask.",
    category: "Checklist",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "8 min read",
    relatedServices: ["managed-detection-response", "managed-siem"],
    sections: [
      {
        paragraphs: [
          "Most MSSP disappointment traces back to questions nobody asked before signing. The glossy deck looks the same from every provider; the operational reality does not. These twelve questions surface the difference — and any provider worth hiring will answer them without flinching.",
        ],
      },
      {
        heading: "Coverage and people",
        list: [
          "1. Who actually looks at my alerts at 3 a.m. — your employees, or a subcontracted SOC? Where are they?",
          "2. What is your analyst-to-client ratio, and how many alerts does one analyst triage per shift?",
          "3. Will a named person know my environment, or does every ticket start from zero?",
          "4. What happens to my coverage when your best analyst quits?",
        ],
      },
      {
        heading: "Response and authority",
        list: [
          "5. What actions will you take on my behalf without waking me up — and where is that agreed in writing?",
          "6. What is your actual median time from alert to human triage? Show me last quarter's numbers.",
          "7. Walk me through your last real incident (redacted). What did the first hour look like?",
          "8. If we part ways, what do I keep — detections, runbooks, historical data?",
        ],
      },
      {
        heading: "Operations and honesty",
        list: [
          "9. Which of my alerts will you NOT handle? Every provider has a scope boundary — find it now, not during an incident.",
          "10. How do you tune out noise, and how often do detections get reviewed or retired?",
          "11. Can I see the same dashboards your analysts see?",
          "12. Tell me about a miss. If a provider claims they've never missed anything, they're either new or not being straight with you.",
        ],
      },
      {
        heading: "What good answers sound like",
        paragraphs: [
          "Good providers answer with specifics: named people, real numbers, written playbooks, and at least one honest story about something that went wrong and what changed afterward. Evasive answers on questions 5, 6, and 12 are the strongest predictor of regret twelve months in.",
          "Ask every provider the same twelve questions and take notes. The comparison usually makes the decision for you.",
        ],
      },
    ],
  },
  {
    slug: "soc-2-readiness-first-90-days",
    title: "SOC 2 readiness: what the first 90 days actually look like",
    description:
      "A realistic sequencing of scoping, gap assessment, and evidence collection — and where teams most often lose a quarter.",
    category: "Guide",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "12 min read",
    relatedServices: ["compliance", "vciso"],
    sections: [
      {
        paragraphs: [
          "SOC 2 timelines slip for predictable reasons: scope creep, policies written before anyone knows what they should cover, and evidence collection left for the month before the audit. Here's the sequencing that actually works, based on taking real companies through it.",
        ],
      },
      {
        heading: "Days 1–30: scope before anything else",
        paragraphs: [
          "The single biggest cost driver in SOC 2 is scope. Before writing a single policy, decide: which product or platform is in scope, which Trust Services Criteria you're pursuing (start with Security alone unless customers demand more), and which systems actually touch customer data.",
        ],
        list: [
          "Inventory the systems in the audit boundary — production, CI/CD, identity, ticketing",
          "Choose Type I vs Type II deliberately: Type I proves design at a point in time; Type II proves operation over a window",
          "Run a gap assessment against the criteria — this becomes your entire roadmap",
          "Pick your audit firm now; good ones book out months ahead",
        ],
      },
      {
        heading: "Days 31–60: close the gaps that take calendar time",
        paragraphs: [
          "Some controls can be implemented in an afternoon; others need weeks of runway before an auditor can observe them operating. Start the slow ones first.",
        ],
        list: [
          "Access reviews: run the first one now — a Type II needs evidence of them happening on schedule",
          "Onboarding/offboarding checklists with evidence they're followed",
          "Vendor risk review process, applied to your critical vendors",
          "Monitoring and alerting with response records — auditors ask what fired and what you did",
          "Policies written to match reality, not templates describing a company you aren't",
        ],
      },
      {
        heading: "Days 61–90: make evidence automatic",
        paragraphs: [
          "Teams that suffer during audits are the ones collecting evidence by hand in the final month. Wire evidence into the tools you already use: tickets for access requests, PRs for change management, alert records for monitoring. If a control operates without leaving a trail, fix the trail now.",
          "By day 90 you should have: a signed audit engagement, every gap either closed or scheduled, and evidence accumulating automatically. That's what 'ready' means — not a binder, but an operation that produces proof as it runs.",
        ],
      },
      {
        heading: "Where the quarter gets lost",
        list: [
          "Writing policies before scoping (they'll all be rewritten)",
          "Buying a compliance platform and assuming it closes gaps by existing",
          "Letting engineering treat audit tickets as optional until the deadline panic",
          "Starting the Type II observation window before controls are actually operating",
        ],
      },
    ],
  },
  {
    slug: "edr-vs-mdr",
    title: "You bought EDR. You don't have MDR.",
    description:
      "Why deployed tooling without 24/7 eyes on glass leaves the riskiest hours of the week uncovered, and what closing that gap requires.",
    category: "Blog",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "6 min read",
    relatedServices: ["managed-detection-response", "managed-siem"],
    sections: [
      {
        paragraphs: [
          "EDR (endpoint detection and response) is software: an agent that watches endpoints and raises alerts. MDR (managed detection and response) is an operation: people who investigate those alerts, decide what's real, and act — at 3 a.m. on a holiday weekend, not just during business hours.",
          "The confusion matters because attackers know the difference. Ransomware crews deliberately detonate on Friday nights and holidays, precisely when a deployed-but-unwatched EDR console fills with alerts nobody reads until Monday.",
        ],
      },
      {
        heading: "What EDR alone gives you",
        list: [
          "Telemetry and detections on covered endpoints",
          "Alerts — often hundreds per week, most benign",
          "Response capability that sits unused unless someone drives it",
          "A false sense of coverage that shows up in incident post-mortems",
        ],
      },
      {
        heading: "What turns EDR into MDR",
        list: [
          "24/7 human triage of every credible alert, with real accountability for time-to-triage",
          "Pre-agreed response authority: isolate the host, disable the account, revoke the session — without a phone tree",
          "Tuning, so detections improve instead of drowning the console",
          "Coverage beyond the endpoint: identity, email, and cloud signals correlated together",
        ],
      },
      {
        heading: "The honest self-test",
        paragraphs: [
          "Ask one question: if a credible alert fired at 2 a.m. Saturday, who would look at it, and when? If the answer is 'Monday' or 'whoever checks the console first,' you have EDR — and an uncovered window that includes the hours attackers prefer most.",
          "Closing the gap means either staffing an around-the-clock rotation (typically five-plus analysts to cover 24/7/365 sustainably) or putting a managed operation on top of the tooling you already own. Either answer is respectable. Assuming the software covers the night shift is not.",
        ],
      },
    ],
  },
  {
    slug: "tabletop-exercise-guide",
    title: "Running a tabletop exercise your executives will thank you for",
    description:
      "How to design an incident scenario that surfaces real gaps in decision-making, communications, and authority — in under two hours.",
    category: "Guide",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "10 min read",
    relatedServices: ["incident-response", "vciso"],
    sections: [
      {
        paragraphs: [
          "A good tabletop exercise finds the gaps in your incident response on a calm Tuesday afternoon instead of during a breach. A bad one is a compliance checkbox that teaches everyone tabletops are a waste of time. The difference is design.",
        ],
      },
      {
        heading: "Design principles",
        list: [
          "Two hours maximum — decision fatigue kills the second half of longer sessions",
          "One scenario, drip-fed in stages ('injects'), not revealed all at once",
          "Decisions, not technology: the exercise tests who decides, who communicates, and who has authority — the technical details are scenery",
          "Include the people who'd really be in the room: an executive, legal or counsel's proxy, communications, IT lead — not just the security team",
        ],
      },
      {
        heading: "A scenario structure that works",
        paragraphs: [
          "Start ambiguous, escalate concretely. A strong four-inject arc: (1) the help desk reports a handful of users locked out and an odd email from a vendor; (2) file shares are found encrypted and a ransom note appears; (3) the attacker claims to have exfiltrated data and posts a proof sample; (4) a reporter emails asking for comment.",
          "Each inject gets 15–20 minutes of discussion driven by the same questions: What do we do right now? Who decides? Who needs to know? What are we NOT going to do?",
        ],
      },
      {
        heading: "The questions that expose real gaps",
        list: [
          "Who can authorize taking a production system offline — and are they reachable on a Saturday?",
          "At what point do we call insurance, counsel, law enforcement? Who makes that call?",
          "Do we pay? Who is even allowed to have that conversation?",
          "What do we tell employees, and when — before or after they read about it online?",
          "Where is the incident channel, and does it work if email and Teams are compromised?",
        ],
      },
      {
        heading: "Capturing value",
        paragraphs: [
          "Assign a scribe who records every 'we'd have to figure that out' moment — each one is a finding. End with fifteen minutes of honest debrief, then publish three to five action items with owners and dates. Re-run the exercise annually with a new scenario; if the same gaps show up twice, the problem isn't awareness anymore.",
        ],
      },
    ],
  },
  {
    slug: "cloud-misconfigurations-security-teams-miss",
    title: "The cloud misconfigurations we find in almost every assessment",
    description:
      "Public buckets are the least of it. The identity and network-path findings that show up in nearly every first-time cloud review.",
    category: "Blog",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "7 min read",
    relatedServices: ["cloud-security", "vulnerability-management"],
    sections: [
      {
        paragraphs: [
          "Everyone checks for public storage buckets now. The findings that actually worry us in first-time cloud assessments are quieter — identity and network-path issues that turn one small compromise into full-environment access.",
        ],
      },
      {
        heading: "Identity findings (the ones that matter most)",
        list: [
          "Long-lived access keys for human users, years old, often for people who left",
          "Service accounts and roles with wildcard permissions 'temporarily' granted during an incident or migration — never revoked",
          "No MFA on cloud console access outside the core engineering team",
          "Cross-account trust relationships nobody can explain, inherited from a contractor or acquisition",
          "CI/CD pipelines holding production-admin credentials that any developer commit can exercise",
        ],
      },
      {
        heading: "Network and exposure findings",
        list: [
          "Security groups open to 0.0.0.0/0 on management ports — usually SSH or RDP 'just for troubleshooting'",
          "Databases and caches reachable from the whole VPC when one application needs them",
          "Forgotten dev/staging environments running production data with none of production's controls",
          "Snapshots and machine images shared more broadly than the resources they came from",
        ],
      },
      {
        heading: "Logging findings",
        list: [
          "Control-plane audit logging (CloudTrail and equivalents) enabled in one region, silent in the rest",
          "Logs collected but nothing watching them — indistinguishable from no logs during an incident",
          "No alerting on the events that matter most: new admin principals, disabled logging, auth failures from new geographies",
        ],
      },
      {
        heading: "Why these persist",
        paragraphs: [
          "None of these misconfigurations breaks anything. The application runs fine with a wildcard role and an open security group — until credentials leak, and then the blast radius is everything that trust could reach. That's why point-in-time cleanups don't hold: the next migration recreates the same shortcuts. Continuous posture monitoring exists to catch the drift, not just the snapshot.",
        ],
      },
    ],
  },
  {
    slug: "cyber-insurance-security-requirements",
    title: "Meeting cyber insurance requirements without overbuying",
    description:
      "Mapping common underwriter requirements — MFA, EDR, monitoring, IR planning — to a pragmatic order of operations.",
    category: "Checklist",
    datePublished: "2026-07-19",
    dateModified: "2026-07-19",
    readTime: "9 min read",
    relatedServices: ["managed-detection-response", "incident-response", "vciso"],
    sections: [
      {
        paragraphs: [
          "Cyber insurance applications have quietly become the most common reason mid-market companies improve their security. The requirements are real, but the panic-buying they trigger often isn't. Here's what underwriters actually ask for, in the order it makes sense to build it.",
        ],
      },
      {
        heading: "The near-universal requirements",
        list: [
          "MFA — on email, remote access, and privileged accounts; the single most common declination reason",
          "EDR on endpoints and servers, with something answering 'who monitors it?'",
          "Tested, offline-capable backups the ransomware can't encrypt alongside production",
          "An incident response plan that names people, not just phases",
          "Email security beyond defaults, and security awareness training",
          "Patching cadence you can describe with a straight face",
        ],
      },
      {
        heading: "A pragmatic order of operations",
        paragraphs: [
          "If you're starting from gaps, sequence by risk reduction per dollar rather than by questionnaire order:",
        ],
        list: [
          "1. MFA everywhere that matters — days of work, biggest single premium and risk impact",
          "2. Backups verified restorable and isolated — the difference between an incident and an extinction event",
          "3. EDR deployed with monitoring answered honestly (see: EDR vs MDR)",
          "4. IR plan written and contact sheet current — hours of work, heavily weighted by underwriters",
          "5. Email hardening and awareness training",
          "6. Vulnerability management as an ongoing program, not an annual scan",
        ],
      },
      {
        heading: "Where companies overbuy",
        paragraphs: [
          "The questionnaire says 'monitoring' and companies buy a SIEM they'll never staff. It says 'testing' and they buy an annual pentest before fixing the findings from the last one. Match the spend to the control's intent: underwriters want detection with response behind it, backups that restore, and a plan someone has rehearsed — not shelfware.",
          "One honest caution: answer applications accurately. Misstating controls on a cyber application has voided coverage exactly when companies needed it most. If you can't check a box yet, fix the control — don't finesse the answer.",
        ],
      },
    ],
  },
  {
    slug: "canvas-breach-saas-vendor-risk",
    title: "The Canvas breach: when your SaaS vendor is the soft target",
    description:
      "ShinyHunters breached Instructure's Canvas in 2026 — the second time in roughly eight months. What a SaaS-vendor compromise means for everyone downstream, and the monitoring that actually catches it.",
    category: "Blog",
    datePublished: "2026-12-11",
    dateModified: "2026-12-11",
    readTime: "7 min read",
    furtherReading: {
      href: "/resources/threat-intel",
      label: "Live Threat Intelligence Dashboard",
      description:
        "See the vulnerabilities and malware infrastructure attackers are exploiting right now — updated hourly from CISA and abuse.ch.",
    },
    relatedServices: ["managed-detection-response", "incident-response", "vciso"],
    sections: [
      {
        paragraphs: [
          "This is the first in a series breaking down the major breaches of 2026 — not to pile on the victims, but to answer the only question that matters for everyone else: what would have changed the outcome?",
          "In late April 2026, the education-software company Instructure detected unauthorized activity in Canvas, the learning platform used by thousands of schools and universities. It confirmed the breach publicly on May 1. The group behind it, ShinyHunters, is the same crew tied to a string of extortion-driven data thefts — and it was the second time in roughly eight months that Instructure had been hit by activity linked to the group.",
        ],
      },
      {
        heading: "What's actually confirmed — and what isn't",
        paragraphs: [
          "Breach coverage moves fast and attacker claims get repeated as fact. Here's the careful version.",
        ],
        list: [
          "Confirmed by Instructure: exposed data includes names, email addresses, user IDs, and user communications.",
          "Claimed by the attacker (not confirmed): data on roughly 275 million users across nearly 9,000 institutions. Treat large attacker-stated figures as marketing until the victim verifies them.",
          "Confirmed: Instructure said it reached an agreement with the threat actor in mid-May; it has not disclosed the terms.",
          "Reported pattern: organizations logging into Canvas with usernames and passwords were more exposed than those using single sign-on (SSO).",
        ],
      },
      {
        heading: "Why this keeps happening",
        paragraphs: [
          "Your sensitive data no longer lives only on servers you control. It lives in your SaaS vendors — the LMS, the CRM, the HR platform, the help desk. Each one is a concentration of data and a target, and when one is breached, the blast radius is everyone who trusted it.",
          "Groups like ShinyHunters have industrialized this. They don't need a zero-day in your network; they go after the platforms thousands of organizations share, often through stolen credentials, exposed tokens, or social engineering. The fact that Instructure was hit twice in eight months isn't bad luck — it's what sustained targeting looks like. One-time cleanup doesn't answer sustained targeting.",
        ],
      },
      {
        heading: "Where an MSSP changes the outcome",
        paragraphs: [
          "You can't patch a vendor's platform for them, and you can't outsource accountability for your data. But the compromise of a SaaS vendor is rarely silent on your side — it shows up as anomalous logins, mass data pulls, and odd API activity on the accounts your people use. That signal is exactly what a managed security operation is built to see.",
        ],
        list: [
          "Identity and SaaS monitoring: feed authentication and audit logs from your critical SaaS into a monitored SIEM, so impossible-travel logins, bulk exports, and anomalous API calls get triaged by a human — not discovered in a vendor's breach email weeks later.",
          "Enforce what the breach rewarded: SSO and phishing-resistant MFA everywhere, so a credential leaked on the vendor side doesn't become an account takeover on yours. The Canvas victims on SSO fared better for a reason.",
          "Know your exposure before the headline: a vendor inventory and data map — the kind of work a vCISO drives — means when a vendor discloses a breach, you already know whether your data was there and what to rotate.",
          "A rehearsed third-party incident response: who's notified, which sessions and keys get revoked, what customers and regulators are told, and on what clock.",
        ],
      },
      {
        heading: "The honest self-test",
        paragraphs: [
          "When a SaaS vendor you depend on discloses a breach on a Friday afternoon, what happens next in your organization? If the answer is 'we read the email and hope our data wasn't in the set,' that's the gap.",
          "The outcome you want isn't a vendor that never gets breached — that vendor doesn't exist. It's an operation that sees the misuse of your accounts early, limits what a stolen credential can do, and already knows where your data lives. That's the difference between reading about a breach and being blindsided by one.",
        ],
      },
    ],
  },
  {
    slug: "novo-nordisk-breach-dwell-time",
    title: "They were inside Novo Nordisk for two months. That's the story.",
    description:
      "Attackers say they spent over two months exfiltrating data from the drugmaker before its June 2026 disclosure. Why dwell time — not the breach itself — is where defenders win or lose.",
    category: "Blog",
    datePublished: "2026-12-11",
    dateModified: "2026-12-11",
    readTime: "6 min read",
    relatedServices: ["managed-detection-response", "managed-siem", "incident-response"],
    sections: [
      {
        paragraphs: [
          "Part of our series on 2026's major breaches, read through one question: what would have changed the outcome?",
          "In June 2026, the pharmaceutical giant Novo Nordisk disclosed that data — including patient data from some clinical trials — had been copied from its internal systems without authorization. The company said the exposed trial data was pseudonymized and not directly tied to individuals by name, and that core operations were unaffected. An extortion group, FulcrumSec, claimed responsibility, said it had spent more than two months inside the networks, demanded roughly $25 million, and began leaking files when Novo refused to pay.",
        ],
      },
      {
        heading: "Confirmed vs. claimed",
        list: [
          "Confirmed by Novo Nordisk: unauthorized external copying of data from internal IT systems, including pseudonymized patient data from some clinical trials; no impact on core operations.",
          "Claimed by the attacker (not fully verified): a 1.3TB haul spanning drug research, trial data, source code, and internal data; two-plus months of access; a $25M demand that was refused.",
          "Unconfirmed: a separate actor reportedly demanded $50M. Novo's disclosure relates to the confirmed intrusion, not the second claim.",
        ],
      },
      {
        heading: "The number that matters: two months",
        paragraphs: [
          "Strip away the ransom theater and the headline figure is the dwell time. If the attacker's account is even roughly right, someone moved through a sophisticated company's network for weeks, found the data worth stealing, and pulled terabytes out — and the first the world heard of it was a disclosure and a leak.",
          "This is data-theft extortion, not file-encrypting ransomware, and the distinction is the whole game. There is no 'restore from backup' for data that is already gone. Once it's exfiltrated, every option is bad. The only place to win is earlier — in the weeks between the first foothold and the bulk download.",
        ],
      },
      {
        heading: "Where an MSSP changes the outcome",
        paragraphs: [
          "Long dwell time is a detection failure, and detection is what a managed security operation exists to provide. The activity that precedes a big exfiltration is noisy if someone is watching for it: unusual lateral movement, credential reuse, access to data stores a user never touches, and large outbound transfers.",
        ],
        list: [
          "24/7 monitoring that correlates endpoint, identity, and network signals — so weeks of quiet lateral movement surface as something a human investigates, not log entries nobody reads.",
          "Alerting on data egress: large or unusual outbound transfers to new destinations are one of the clearest 'you are being robbed right now' signals, and one of the most commonly unmonitored.",
          "A response operation with the authority to isolate hosts and revoke access fast, compressing dwell time from weeks to hours.",
          "Refusing to pay is a defensible stance — but it only protects you if detection and response kept the attacker from taking the crown jewels in the first place.",
        ],
      },
      {
        heading: "The honest self-test",
        paragraphs: [
          "Ask the uncomfortable version of the question: how long could someone move through your environment before anyone noticed? If you can't answer with a number backed by monitoring, the honest answer is 'long enough.'",
          "You can't guarantee no one gets in. You can make sure they don't get to spend two months looking around.",
        ],
      },
    ],
    furtherReading: {
      href: "/resources/threat-intel",
      label: "Live Threat Intelligence Dashboard",
      description:
        "See the vulnerabilities and malware infrastructure attackers are exploiting right now — updated hourly from CISA and abuse.ch.",
    },
  },
  {
    slug: "dentaquest-breach-healthcare-data",
    title: "15 million records, about three days: the DentaQuest breach",
    description:
      "The largest U.S. healthcare breach reported in 2026 played out over roughly three days in May. What a dental-benefits breach says about protecting concentrated health data — and detecting theft fast.",
    category: "Blog",
    datePublished: "2026-12-11",
    dateModified: "2026-12-11",
    readTime: "6 min read",
    relatedServices: ["managed-detection-response", "compliance", "incident-response"],
    sections: [
      {
        paragraphs: [
          "Part of our series on 2026's major breaches and what would have changed the outcome.",
          "In May 2026, the dental-benefits administrator DentaQuest discovered an intrusion. By the company's own account, the attacker's access ran for roughly three days before it was shut down — but in that window, data on about 15 million people was taken, the largest U.S. healthcare breach reported to federal regulators so far in 2026. Some reporting puts the potential total higher still. The ShinyHunters extortion group claimed responsibility; its specific claims remain unverified.",
        ],
      },
      {
        heading: "What was exposed",
        list: [
          "Reported: personal identification data together with dental and vision health information; some notices and reporting also cite Social Security numbers and billing or treatment details.",
          "Reported to regulators: approximately 15 million individuals, a figure that may rise as the investigation continues.",
          "Claimed by the attacker (unverified): a partial data set and record counts that DentaQuest has not confirmed.",
        ],
      },
      {
        heading: "Three days is not 'fast enough'",
        paragraphs: [
          "The instinct is to read a three-day intrusion as a near-miss. It wasn't. Fifteen million records left the building in that window. When the data is this concentrated — a benefits administrator holds health information for millions across many employers and plans — the time-to-detect has to be measured in hours, not days, because the volume an attacker can take per hour is enormous.",
          "Health data also doesn't lose value the way a stolen card number does. It can't be reissued. That permanence is exactly why healthcare is targeted, and why detection speed is the whole ballgame.",
        ],
      },
      {
        heading: "It's a compliance problem too",
        paragraphs: [
          "A breach of this data isn't only an operational event; it's a regulatory one. HIPAA breach-notification timelines, state attorneys general, and class-action exposure all start running the moment it's discovered. Organizations that have rehearsed who-does-what — notification, regulator contact, affected-party monitoring — absorb that far better than those improvising under a legal clock.",
        ],
      },
      {
        heading: "Where an MSSP changes the outcome",
        list: [
          "Monitoring tuned to bulk data access and export, so one account pulling millions of records trips an alert in near-real time instead of being found in a post-incident review.",
          "A response operation that can cut access in minutes, turning a three-day theft into a contained incident.",
          "Breach-readiness built in advance: incident response plus the compliance scaffolding (notification workflows, evidence, regulator-ready records) so the legal clock doesn't catch you flat-footed.",
          "For healthcare and benefits organizations specifically, controls mapped to HIPAA — not as paperwork, but as the detection-and-response the regulation assumes you have.",
        ],
      },
    ],
    furtherReading: {
      href: "/resources/threat-intel",
      label: "Live Threat Intelligence Dashboard",
      description:
        "See the vulnerabilities and malware infrastructure attackers are exploiting right now — updated hourly from CISA and abuse.ch.",
    },
  },
  {
    slug: "european-commission-ivanti-patch-velocity",
    title: "Patched Thursday, breached Friday: the Ivanti lesson",
    description:
      "The European Commission was breached via Ivanti zero-days about a day after patches shipped — and contained it in nine hours. A rare breach story with a good ending, and what made the difference.",
    category: "Blog",
    datePublished: "2026-12-11",
    dateModified: "2026-12-11",
    readTime: "6 min read",
    relatedServices: ["vulnerability-management", "managed-detection-response", "incident-response"],
    sections: [
      {
        paragraphs: [
          "The last in our series on 2026's major breaches — and the one with a good ending.",
          "In early 2026, attackers exploited zero-day vulnerabilities in Ivanti's Endpoint Manager Mobile (EPMM), the platform many large organizations use to manage mobile devices. Ivanti shipped patches on January 29. The European Commission detected signs of intrusion into its mobile infrastructure the very next day — and, according to EU incident responders, contained it within about nine hours. Dutch and Finnish government systems were reported hit in the same wave. Names and phone numbers may have been accessed; no compromise of individual devices was reported.",
        ],
      },
      {
        heading: "The timeline is the lesson",
        paragraphs: [
          "Patch released January 29. Intrusion detected January 30. That gap — roughly a day — is the modern reality for internet-facing and edge appliances: VPNs, gateways, and device-management servers. The moment a vendor publishes a fix, the vulnerability details are effectively public, and attackers race to exploit everyone who hasn't patched yet. The window to act is now measured in hours to days, not weeks.",
          "Edge and management appliances are a favorite target precisely because they sit at the perimeter, hold privileged access, and are often patched on a slower cycle than laptops and servers. They deserve the opposite: the fastest cycle you have.",
        ],
      },
      {
        heading: "The good ending wasn't luck",
        paragraphs: [
          "A nine-hour containment doesn't happen by accident. It happens because someone was watching the right systems, recognized the intrusion quickly, and had a response plan ready to execute. The breach still occurred — but detection and rehearsed response turned what could have been a months-long compromise of a major government body into a contained, same-day incident.",
          "That's the realistic goal. You will not prevent every intrusion, especially via zero-days. You can decide whether it becomes a nine-hour story or a nine-month one.",
        ],
      },
      {
        heading: "Where an MSSP changes the outcome",
        list: [
          "Vulnerability management that treats edge and management appliances as priority one: know every internet-facing device, and patch it against actively-exploited flaws on an hours-to-days clock, not the monthly cycle.",
          "Monitoring of the appliances themselves — the perimeter devices attackers hit first are often the least watched.",
          "A response operation standing by to contain, so detection turns into action in hours instead of after a weekend.",
          "Exploitation-aware prioritization: when a flaw is being used in the wild, it jumps the queue ahead of higher-scored but unexploited CVEs.",
        ],
      },
    ],
    furtherReading: {
      href: "/resources/threat-intel#patch-priority",
      label: "Live Patch Priority queue",
      description:
        "Exactly the prioritization this post describes, running live: the actively-exploited vulnerabilities to act on first, ranked hourly.",
    },
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}
