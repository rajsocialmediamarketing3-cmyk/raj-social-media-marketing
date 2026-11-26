import { useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, Send, Star, ArrowUpRight } from 'lucide-react';
import type { ServiceItem, SiteSettings } from '../types/agency';
import { buildWhatsAppUrl, sanitizeExternalUrl, validateEnquiryInput } from '../utils/agency';
import { FacebookIcon, GoogleIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './SocialIcons';

interface ContactSectionProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

export function ContactSection({ settings, services }: ContactSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [requiredService, setRequiredService] = useState(services[0]?.title || 'Social Media Management');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSubmitSuccess(false);

    const validation = validateEnquiryInput({
      customerName,
      businessName,
      mobileNumber,
      requiredService,
      message,
    });

    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.sanitized),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setServerError(data.error || 'Could not submit enquiry. Please try again.');
        }
        return;
      }

      setSubmitSuccess(true);
      setCustomerName('');
      setBusinessName('');
      setMobileNumber('');
      setMessage('');
    } catch {
      setServerError('Network error while submitting. You can also reach us instantly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/10 bg-[#09090d] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Business Details, Maps & Official Social Links */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-sky-400 uppercase">
              Start a Conversation
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              {settings.contactHeadline}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Speak directly with {settings.founderName} and the {settings.businessName} team in Nashik. Fill out the enquiry form or message us on WhatsApp for a custom quote.
            </p>

            <div className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-[#101116] p-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Studio Address
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
                  {settings.address}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  WhatsApp Direct
                </p>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    'Hello RAJ Social Media Marketing, I would like to enquire about your services.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-2 font-mono text-sm font-medium text-emerald-400 hover:text-emerald-300"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{settings.whatsappNumber}</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={sanitizeExternalUrl(settings.googleMapsUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-sky-400 hover:bg-sky-500/15"
                >
                  <MapPin className="h-4 w-4 text-sky-400" />
                  <span>Google Maps Directions</span>
                </a>

                <a
                  href={sanitizeExternalUrl(settings.googleBusinessUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-violet-400 hover:bg-violet-500/15"
                >
                  <Star className="h-4 w-4 text-amber-400" />
                  <span>Google Business Profile</span>
                </a>
              </div>

              {/* Social Links */}
              <div className="border-t border-white/10 pt-5">
                <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Official Social Channels
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a
                    href={sanitizeExternalUrl(settings.instagramUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="RAJ Social Media Marketing Instagram"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-pink-400 hover:text-pink-400"
                  >
                    <InstagramIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={sanitizeExternalUrl(settings.facebookUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="RAJ Social Media Marketing Facebook"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-blue-400 hover:text-blue-400"
                  >
                    <FacebookIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={sanitizeExternalUrl(settings.linkedinUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Kshitij Handge LinkedIn"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-sky-400 hover:text-sky-400"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={buildWhatsAppUrl(settings.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="RAJ Social Media Marketing WhatsApp"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-emerald-400 hover:text-emerald-400"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={sanitizeExternalUrl(settings.googleBusinessUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="RAJ Social Media Marketing Google Business Profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200 transition-colors hover:border-amber-400 hover:text-amber-400"
                  >
                    <GoogleIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Enquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-white/10 bg-[#101116] p-6 sm:p-8"
            >
              <h3 className="font-display text-xl font-semibold text-white">
                Send Business Enquiry
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                All fields are verified and delivered directly to our Nashik agency portal.
              </p>

              {submitSuccess && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold">Enquiry received successfully.</p>
                    <p className="mt-0.5 text-xs text-emerald-300/90">
                      Thank you for contacting RAJ Social Media Marketing. Our team will reach out shortly.
                    </p>
                  </div>
                </div>
              )}

              {serverError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200"
                >
                  {serverError}
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="enquiry-customer-name" className="block text-xs font-medium text-zinc-300">
                    Customer Name
                  </label>
                  <input
                    id="enquiry-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enquiry-business-name" className="block text-xs font-medium text-zinc-300">
                    Business Name
                  </label>
                  <input
                    id="enquiry-business-name"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Company or brand name"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                  {errors.businessName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enquiry-mobile" className="block text-xs font-medium text-zinc-300">
                    Mobile Number
                  </label>
                  <input
                    id="enquiry-mobile"
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.mobileNumber}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="enquiry-service" className="block text-xs font-medium text-zinc-300">
                    Required Service
                  </label>
                  <select
                    id="enquiry-service"
                    value={requiredService}
                    onChange={(e) => setRequiredService(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Full Digital Growth Retainer">Full Digital Growth Retainer</option>
                  </select>
                  {errors.requiredService && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.requiredService}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="enquiry-message" className="block text-xs font-medium text-zinc-300">
                  Message
                </label>
                <textarea
                  id="enquiry-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your business, goals, and timeline..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Hello RAJ Social Media Marketing, my name is ${customerName || 'a prospective client'} (${businessName || 'my business'}) and I am enquiring about ${requiredService}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp Enquiry</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
