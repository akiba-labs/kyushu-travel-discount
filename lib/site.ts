export const SITE_NAME = "Kyushu Travel Discount Calculator";

export const SITE_TAGLINE =
  "Kyushu Fukko Ouenwari (九州ふっこう応援割) 2026: 50% off Kyushu stays (60% in Kumamoto and Kagoshima), capped at ¥20,000–¥35,000 per person. See your discount, what you pay, whether your dates and booking channel qualify, and when sales open.";

export const DISCLAIMER_SHORT = "Educational estimate, not an official calculator. Budgets can run out without notice; the price at checkout is final.";

export const HONESTY =
  "Rules as of 2026-10-13 from the Japan Tourism Agency (観光庁) and the seven prefecture campaign sites. Not affiliated with any government body, travel agency or booking site.";

/** Live on GitHub Pages under the repo name. Not linked while the Vercel account returns 402. */
function pagesTool(name: string, label: string): { href: string; label: string } {
  return { href: `https://akiba-labs.github.io/${name}/`, label };
}

export const SIBLING_TOOLS = [
  pagesTool("japan-trip-brain", "Japan Trip Brain"),
  pagesTool("hotel-ota-calculator", "Hotel OTA Calculator"),
  pagesTool("house-rules-check", "House Rules Check"),
  pagesTool("japan-mynumber-card-check", "Japan My Number Card Check"),
  pagesTool("japan-hsp-points", "Japan HSP Points Calculator"),
  pagesTool("japan-pet-quarantine", "Japan Pet Quarantine Check"),
  pagesTool("japan-leaving-tax", "Japan Leaving Tax Check"),
  pagesTool("japan-disaster-prep", "Japan Disaster Prep Check"),
  pagesTool("japan-lost-item", "Japan Lost Item Check"),
  pagesTool("japan-medical-cost-cap", "Japan High-Cost Medical Expense Check"),
  pagesTool("japan-job-loss", "Japan Job Loss Check"),
  pagesTool("japan-visa-renewal", "Japan Visa Renewal Window Check"),
  pagesTool("japan-jlpt-check", "Japan JLPT Level Check"),
  pagesTool("japan-graduate-visa", "Japan Graduate Visa Check"),
  pagesTool("japan-tax-free-refund", "Japan Tax-Free Refund"),
  pagesTool("japan-luggage", "Japan Luggage Check"),
  pagesTool("japan-visa-fee", "Japan Visa Fee Calculator"),
  pagesTool("japan-customs-allowance", "Japan Customs Allowance"),
  pagesTool("japan-tb-screening", "Japan TB Screening (JPETS)"),
  pagesTool("japan-dual-pricing", "Japan Dual Pricing"),
  pagesTool("japan-alert-decoder", "Japan Alert Decoder"),
  pagesTool("japan-pr-check", "Japan PR Guideline Check"),
  pagesTool("japan-intl-postage", "Japan International Postage 2027"),
  pagesTool("japan-reentry-check", "Japan Re-entry Deadline Check"),
  pagesTool("japan-overseas-dependents", "Japan Overseas Dependents Check"),
  pagesTool("japan-parttime-check", "Japan Part-time Work Check"),
  pagesTool("japan-driving-check", "Japan Driving Check"),
  pagesTool("pitch-roast", "Pitch Roast"),
  pagesTool("saas-bill-cutter", "SaaS Bill Cutter"),
];

/** free-agent-tools has no GitHub Pages site. Render as text, never as a link. */
export const AGENT_API_NOTE = "Agent API: coming back soon";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/^https?:\/\//, "")}`;
  return "https://kyushu-travel-discount.vercel.app";
}
