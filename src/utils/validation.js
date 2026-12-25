import { isDuplicateBuyer } from './formatters';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,24}(?:\s*(?:ext\.?|x)\s*\d{1,6})?$/i;

export function validateBuyerForm(formData, existingBuyers = [], editingId = null, preventDuplicates = true) {
  const errors = {};

  if (!formData.companyName?.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (formData.companyName.trim().length < 2) {
    errors.companyName = 'Company name must be at least 2 characters.';
  }

  if (formData.website?.trim()) {
    try {
      const candidate = /^https?:\/\//i.test(formData.website.trim())
        ? formData.website.trim()
        : `https://${formData.website.trim()}`;
      const parsed = new URL(candidate);
      if (!parsed.hostname.includes('.') || parsed.hostname.endsWith('.')) {
        errors.website = 'Enter a valid website domain (e.g., https://company-demo.example).';
      }
    } catch {
      errors.website = 'Enter a valid website URL.';
    }
  }

  if (!formData.country?.trim()) {
    errors.country = 'Please select a country.';
  }

  if (!formData.contactPerson?.trim()) {
    errors.contactPerson = 'Contact person is required.';
  }

  if (!formData.email?.trim()) {
    errors.email = 'Business email is required.';
  } else if (!EMAIL_REGEX.test(formData.email.trim())) {
    errors.email = 'Enter a valid email address (e.g., name@company.com).';
  }

  if (formData.phone?.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
    errors.phone = 'Enter a valid phone number (7–24 digits/symbols, optional ext).';
  }

  if (!formData.industry?.trim()) {
    errors.industry = 'Please select an industry.';
  }

  if (!formData.sourceDetail?.trim()) {
    errors.sourceDetail = 'Please specify a research source.';
  }

  if (!formData.verificationStatus?.trim()) {
    errors.verificationStatus = 'Please select a verification status.';
  }

  if (
    preventDuplicates &&
    !errors.companyName &&
    !errors.email &&
    !errors.country &&
    isDuplicateBuyer(formData, existingBuyers, editingId)
  ) {
    errors.duplicate =
      'A matching buyer record already exists with the same email or company name & country.';
  }

  return errors;
}
