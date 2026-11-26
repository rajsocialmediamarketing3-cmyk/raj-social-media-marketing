import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterByCategory,
  sanitizeExternalUrl,
  stripPrivatePlanFields,
  validateEnquiryInput,
} from './agency';
import type { AdminGrowthPlan } from '../types/agency';

test('validateEnquiryInput rejects empty or invalid inputs without silent fallback', () => {
  const result = validateEnquiryInput({
    customerName: 'A',
    businessName: '',
    mobileNumber: '1234',
    requiredService: '',
    message: 'hi',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.customerName);
  assert.ok(result.errors.businessName);
  assert.ok(result.errors.mobileNumber);
  assert.ok(result.errors.requiredService);
  assert.ok(result.errors.message);
});

test('validateEnquiryInput accepts valid Nashik business enquiry', () => {
  const result = validateEnquiryInput({
    customerName: 'Aarav Kulkarni',
    businessName: 'Nashik Jewels Studio',
    mobileNumber: '+91 87933 26031',
    requiredService: 'Instagram Marketing',
    message: 'Looking for monthly Reels and festive ad campaigns.',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.sanitized.customerName, 'Aarav Kulkarni');
});

test('buildWhatsAppUrl formats Indian 10-digit and prefixed numbers with encoded text', () => {
  assert.equal(
    buildWhatsAppUrl('8793326031', 'Hello RAJ Team'),
    'https://wa.me/918793326031?text=Hello%20RAJ%20Team'
  );
  assert.equal(buildWhatsAppUrl('+91 8793326031'), 'https://wa.me/918793326031');
});

test('sanitizeExternalUrl blocks dangerous schemes and keeps safe links', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(sanitizeExternalUrl('//evil.example/path'), '#');
  assert.equal(
    sanitizeExternalUrl('https://www.instagram.com/raj_socialmediamarketingnashik'),
    'https://www.instagram.com/raj_socialmediamarketingnashik'
  );
  assert.equal(sanitizeExternalUrl('/assets/aistudio/logo.jpg'), '/assets/aistudio/logo.jpg');
});

test('stripPrivatePlanFields removes internal pricing notes and enforces custom quote copy', () => {
  const adminPlans: AdminGrowthPlan[] = [
    {
      id: 'basic',
      name: 'Basic Growth Plan',
      audience: 'Local Brands',
      summary: 'Foundational social presence.',
      quoteLabel: '₹7,999/month',
      highlights: ['Content Calendar', 'Monthly Reporting'],
      internalPricingNote: 'Internal baseline retainer note',
    },
  ];

  const publicPlans = stripPrivatePlanFields(adminPlans);
  assert.equal(publicPlans.length, 1);
  assert.equal('internalPricingNote' in publicPlans[0], false);
  assert.equal(publicPlans[0].quoteLabel, 'Customized Solutions – Get a Personalised Quote.');
});

test('filterByCategory filters creative items accurately', () => {
  const items = [
    { id: '1', category: 'Instagram Post Designs' },
    { id: '2', category: 'Jewellery & Luxury Brand Creatives' },
    { id: '3', category: 'Instagram Post Designs' },
  ];

  assert.equal(filterByCategory(items, 'All').length, 3);
  assert.equal(filterByCategory(items, 'Instagram Post Designs').length, 2);
  assert.equal(filterByCategory(items, 'Real Estate & Property Creatives').length, 0);
});
