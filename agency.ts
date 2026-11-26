import type { AdminGrowthPlan, PublicGrowthPlan } from '../types/agency';

export interface EnquiryPayload {
  customerName: string;
  businessName: string;
  mobileNumber: string;
  requiredService: string;
  message: string;
}

export interface EnquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof EnquiryPayload, string>>;
  sanitized: EnquiryPayload;
}

export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function validateEnquiryInput(input: Partial<EnquiryPayload>): EnquiryValidationResult {
  const customerName = String(input.customerName ?? '').trim();
  const businessName = String(input.businessName ?? '').trim();
  const mobileNumber = String(input.mobileNumber ?? '').trim();
  const requiredService = String(input.requiredService ?? '').trim();
  const message = String(input.message ?? '').trim();

  const errors: Partial<Record<keyof EnquiryPayload, string>> = {};

  if (customerName.length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).';
  }
  if (businessName.length < 2) {
    errors.businessName = 'Please enter your business or brand name.';
  }

  const digits = normalizeDigits(mobileNumber);
  if (digits.length < 10 || digits.length > 15) {
    errors.mobileNumber = 'Enter a valid 10-digit mobile or WhatsApp number.';
  }

  if (!requiredService) {
    errors.requiredService = 'Please select the service you need.';
  }

  if (message.length < 5) {
    errors.message = 'Please share a brief note about your business goals.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      customerName,
      businessName,
      mobileNumber,
      requiredService,
      message,
    },
  };
}

export function buildWhatsAppUrl(phoneNumber: string, text?: string): string {
  const digits = normalizeDigits(phoneNumber) || '918793326031';
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const base = `https://wa.me/${normalized}`;
  if (!text || !text.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(text.trim())}`;
}

export function sanitizeExternalUrl(url: string, fallback = '#'): string {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) {
    return fallback;
  }
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? fallback : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function stripPrivatePlanFields(plans: AdminGrowthPlan[]): PublicGrowthPlan[] {
  return plans.map((plan) => ({
    id: plan.id,
    name: plan.name,
    audience: plan.audience,
    summary: plan.summary,
    quoteLabel: 'Customized Solutions – Get a Personalised Quote.',
    highlights: Array.isArray(plan.highlights) ? plan.highlights : [],
    recommended: Boolean(plan.recommended),
  }));
}

export function filterByCategory<T extends { category: string }>(items: T[], category: string): T[] {
  if (!category || category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}
