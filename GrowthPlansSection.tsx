import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { PublicGrowthPlan } from '../types/agency';
import { buildWhatsAppUrl } from '../utils/agency';
import { WhatsAppIcon } from './SocialIcons';

interface GrowthPlansSectionProps {
  plans: PublicGrowthPlan[];
  whatsappNumber: string;
}

export function GrowthPlansSection({ plans, whatsappNumber }: GrowthPlansSectionProps) {
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);

  return (
    <section
      id="packages"
      className="relative border-t border-white/10 bg-[#070709] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-violet-400 uppercase">
            Tailored Retainers
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            OUR GROWTH PLANS
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            Every business has distinct goals, audiences, and creative demands. Choose the engagement tier that fits your growth stage and request a custom quotation.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const isExpanded = expandedPlanId === plan.id;
            return (
              <article
                key={plan.id}
                className={`flex flex-col rounded-2xl border p-7 transition-all duration-200 ${
                  plan.recommended
                    ? 'border-violet-500/60 bg-gradient-to-b from-violet-950/30 via-[#101116] to-[#101116] shadow-[0_0_40px_rgba(139,92,246,0.16)]'
                    : 'border-white/10 bg-[#101116] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {plan.recommended && (
                      <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] text-sky-400 uppercase">
                        Most Requested Tier
                      </p>
                    )}
                    <h3 className="font-display text-2xl font-bold text-white">
                      {plan.name}
                    </h3>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {plan.audience}
                </p>

                <div className="my-6 border-y border-white/10 py-4">
                  <p className="font-display text-sm font-semibold text-violet-300">
                    Customized Solutions – Get a Personalised Quote.
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-zinc-300">
                  {plan.summary}
                </p>

                {/* View Details Collapsible Highlights */}
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 transition-colors hover:text-sky-300"
                  >
                    <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
                      {plan.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-xs text-zinc-300">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-auto pt-7">
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      `Hello RAJ Social Media Marketing, I would like a personalised quote for the ${plan.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
                      plan.recommended
                        ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] hover:brightness-110'
                        : 'border border-white/20 bg-white/5 text-white hover:border-violet-400 hover:bg-violet-600/20'
                    }`}
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>GET A QUOTE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
