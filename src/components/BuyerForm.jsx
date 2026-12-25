import { useEffect, useRef, useState } from 'react';
import { Save, RotateCcw, AlertCircle } from 'lucide-react';
import {
  COMPANY_TYPES,
  COUNTRIES,
  INDUSTRIES,
  MANUAL_SOURCES,
  RECRUITMENT_TYPES,
  VERIFICATION_STATUSES,
} from '../data/constants';
import { validateBuyerForm } from '../utils/validation';

export function buildEmptyBuyerForm(defaultCountry = 'United States') {
  return {
    companyName: '',
    website: '',
    country: defaultCountry,
    contactPerson: '',
    email: '',
    phone: '',
    industry: INDUSTRIES[0],
    companyType: COMPANY_TYPES[1],
    recruitmentType: RECRUITMENT_TYPES[0],
    companyDescription: '',
    sourceDetail: MANUAL_SOURCES[0],
    verificationStatus: 'Pending Verification',
    isSampleData: false,
  };
}

export default function BuyerForm({
  initialValues,
  existingBuyers = [],
  editingId = null,
  preventDuplicates = true,
  defaultCountry = 'United States',
  submitLabel = 'Save Buyer',
  onSubmit,
  onCancel,
  onValidationError,
}) {
  const formRef = useRef(null);
  const [formData, setFormData] = useState(
    () => initialValues || buildEmptyBuyerForm(defaultCountry)
  );
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    setFormData(initialValues || buildEmptyBuyerForm(defaultCountry));
    setErrors({});
    setTouched({});
  }, [editingId, defaultCountry]);

  const handleChange = (field, value) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    if (errors[field] || errors.duplicate) {
      const nextErrors = validateBuyerForm(next, existingBuyers, editingId, preventDuplicates);
      setErrors(nextErrors);
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateBuyerForm(formData, existingBuyers, editingId, preventDuplicates);
    setErrors((prev) => ({
      ...prev,
      [field]: nextErrors[field],
      duplicate: nextErrors.duplicate,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateBuyerForm(
      formData,
      existingBuyers,
      editingId,
      preventDuplicates
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        companyName: true,
        website: true,
        country: true,
        contactPerson: true,
        email: true,
        phone: true,
        industry: true,
        sourceDetail: true,
        verificationStatus: true,
      });

      const message =
        validationErrors.duplicate ||
        'Please fix the highlighted fields before saving the buyer.';
      if (onValidationError) {
        onValidationError(message, validationErrors);
      }

      // Scroll/focus first visible error so the user immediately sees why save was blocked
      requestAnimationFrame(() => {
        const container = formRef.current;
        if (!container) return;
        const target = container.querySelector('.alert-warning, .is-invalid');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof target.focus === 'function' && target.classList.contains('is-invalid')) {
            target.focus({ preventScroll: true });
          }
        }
      });
      return;
    }

    const ok = onSubmit({
      ...formData,
      companyName: formData.companyName.trim(),
      email: formData.email.trim(),
      website: (formData.website || '').trim(),
      contactPerson: (formData.contactPerson || '').trim(),
      phone: (formData.phone || '').trim(),
      companyDescription: (formData.companyDescription || '').trim(),
      source: editingId ? formData.source || 'Manual' : 'Manual',
    });

    if (ok && !editingId) {
      setFormData(buildEmptyBuyerForm(defaultCountry));
      setErrors({});
      setTouched({});
    }
  };

  const fieldError = (name) => (touched[name] || errors[name] ? errors[name] : '');
  const visibleErrorKeys = Object.keys(errors).filter((k) => Boolean(errors[k]));

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {errors.duplicate && (
        <div
          className="alert alert-warning d-flex align-items-center gap-2 py-2 px-3 small mb-3"
          role="alert"
        >
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>{errors.duplicate}</span>
        </div>
      )}
      {!errors.duplicate && visibleErrorKeys.length > 0 && (
        <div
          className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 small mb-3"
          role="alert"
        >
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>
            Cannot save buyer yet. Please correct:{' '}
            {visibleErrorKeys.map((k) => errors[k]).join(' ')}
          </span>
        </div>
      )}

      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="buyer-companyName" className="form-label">
            Company Name <span className="text-danger">*</span>
          </label>
          <input
            id="buyer-companyName"
            name="companyName"
            type="text"
            className={`form-control ${fieldError('companyName') ? 'is-invalid' : ''}`}
            placeholder="e.g., HarborTech Demo Corp"
            value={formData.companyName}
            onChange={(e) => handleChange('companyName', e.target.value)}
            onBlur={() => handleBlur('companyName')}
          />
          {fieldError('companyName') && (
            <div className="invalid-feedback">{fieldError('companyName')}</div>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="buyer-website" className="form-label">
            Website
          </label>
          <input
            id="buyer-website"
            name="website"
            type="url"
            className={`form-control ${fieldError('website') ? 'is-invalid' : ''}`}
            placeholder="https://company-demo.example"
            value={formData.website}
            onChange={(e) => handleChange('website', e.target.value)}
            onBlur={() => handleBlur('website')}
          />
          {fieldError('website') && (
            <div className="invalid-feedback">{fieldError('website')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-country" className="form-label">
            Country <span className="text-danger">*</span>
          </label>
          <select
            id="buyer-country"
            name="country"
            className={`form-select ${fieldError('country') ? 'is-invalid' : ''}`}
            value={formData.country}
            onChange={(e) => handleChange('country', e.target.value)}
            onBlur={() => handleBlur('country')}
          >
            <option value="">Select country</option>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
            {formData.country && !COUNTRIES.includes(formData.country) && (
              <option value={formData.country}>{formData.country}</option>
            )}
          </select>
          {fieldError('country') && (
            <div className="invalid-feedback">{fieldError('country')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-industry" className="form-label">
            Industry <span className="text-danger">*</span>
          </label>
          <select
            id="buyer-industry"
            name="industry"
            className={`form-select ${fieldError('industry') ? 'is-invalid' : ''}`}
            value={formData.industry}
            onChange={(e) => handleChange('industry', e.target.value)}
            onBlur={() => handleBlur('industry')}
          >
            <option value="">Select industry</option>
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
            {formData.industry && !INDUSTRIES.includes(formData.industry) && (
              <option value={formData.industry}>{formData.industry}</option>
            )}
          </select>
          {fieldError('industry') && (
            <div className="invalid-feedback">{fieldError('industry')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-companyType" className="form-label">
            Company Type
          </label>
          <select
            id="buyer-companyType"
            name="companyType"
            className="form-select"
            value={formData.companyType || ''}
            onChange={(e) => handleChange('companyType', e.target.value)}
          >
            {COMPANY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
            {formData.companyType && !COMPANY_TYPES.includes(formData.companyType) && (
              <option value={formData.companyType}>{formData.companyType}</option>
            )}
          </select>
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-contactPerson" className="form-label">
            Contact Person <span className="text-danger">*</span>
          </label>
          <input
            id="buyer-contactPerson"
            name="contactPerson"
            type="text"
            className={`form-control ${fieldError('contactPerson') ? 'is-invalid' : ''}`}
            placeholder="e.g., Sam Taylor (Sample)"
            value={formData.contactPerson}
            onChange={(e) => handleChange('contactPerson', e.target.value)}
            onBlur={() => handleBlur('contactPerson')}
          />
          {fieldError('contactPerson') && (
            <div className="invalid-feedback">{fieldError('contactPerson')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-email" className="form-label">
            Business Email <span className="text-danger">*</span>
          </label>
          <input
            id="buyer-email"
            name="email"
            type="email"
            className={`form-control ${fieldError('email') ? 'is-invalid' : ''}`}
            placeholder="contact@company-demo.example"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
          />
          {fieldError('email') && (
            <div className="invalid-feedback">{fieldError('email')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-phone" className="form-label">
            Phone Number
          </label>
          <input
            id="buyer-phone"
            name="phone"
            type="tel"
            className={`form-control ${fieldError('phone') ? 'is-invalid' : ''}`}
            placeholder="+1-555-0199"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
          />
          {fieldError('phone') && (
            <div className="invalid-feedback">{fieldError('phone')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-sourceDetail" className="form-label">
            Source <span className="text-danger">*</span>
          </label>
          <select
            id="buyer-sourceDetail"
            name="sourceDetail"
            className={`form-select ${fieldError('sourceDetail') ? 'is-invalid' : ''}`}
            value={formData.sourceDetail}
            onChange={(e) => handleChange('sourceDetail', e.target.value)}
            onBlur={() => handleBlur('sourceDetail')}
          >
            {MANUAL_SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
            {formData.sourceDetail && !MANUAL_SOURCES.includes(formData.sourceDetail) && (
              <option value={formData.sourceDetail}>{formData.sourceDetail}</option>
            )}
          </select>
          {fieldError('sourceDetail') && (
            <div className="invalid-feedback">{fieldError('sourceDetail')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-verificationStatus" className="form-label">
            Verification Status <span className="text-danger">*</span>
          </label>
          <select
            id="buyer-verificationStatus"
            name="verificationStatus"
            className={`form-select ${fieldError('verificationStatus') ? 'is-invalid' : ''}`}
            value={formData.verificationStatus}
            onChange={(e) => handleChange('verificationStatus', e.target.value)}
            onBlur={() => handleBlur('verificationStatus')}
          >
            {VERIFICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
            {formData.verificationStatus &&
              !VERIFICATION_STATUSES.includes(formData.verificationStatus) && (
                <option value={formData.verificationStatus}>{formData.verificationStatus}</option>
              )}
          </select>
          {fieldError('verificationStatus') && (
            <div className="invalid-feedback">{fieldError('verificationStatus')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label htmlFor="buyer-recruitmentType" className="form-label">
            Recruitment Type
          </label>
          <select
            id="buyer-recruitmentType"
            name="recruitmentType"
            className="form-select"
            value={formData.recruitmentType || ''}
            onChange={(e) => handleChange('recruitmentType', e.target.value)}
          >
            {RECRUITMENT_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
            {formData.recruitmentType &&
              !RECRUITMENT_TYPES.includes(formData.recruitmentType) && (
                <option value={formData.recruitmentType}>{formData.recruitmentType}</option>
              )}
          </select>
        </div>

        <div className="col-12">
          <label htmlFor="buyer-companyDescription" className="form-label">
            Company Description
          </label>
          <textarea
            id="buyer-companyDescription"
            name="companyDescription"
            rows={3}
            className="form-control"
            placeholder="Summarize hiring needs, target regions, MSP/VMS notes, or research context..."
            value={formData.companyDescription}
            onChange={(e) => handleChange('companyDescription', e.target.value)}
          />
        </div>

        <div className="col-12">
          <div className="form-check">
            <input
              id="isSampleDataCheck"
              name="isSampleData"
              type="checkbox"
              className="form-check-input"
              checked={Boolean(formData.isSampleData)}
              onChange={(e) => handleChange('isSampleData', e.target.checked)}
            />
            <label htmlFor="isSampleDataCheck" className="form-check-label small text-muted">
              Mark this record as sample / demonstration data
            </label>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-4 pt-3 border-top">
        {onCancel && (
          <button
            type="button"
            className="btn btn-light border d-inline-flex align-items-center gap-1"
            onClick={onCancel}
          >
            <RotateCcw size={15} />
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary d-inline-flex align-items-center gap-2 px-4"
        >
          <Save size={16} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
