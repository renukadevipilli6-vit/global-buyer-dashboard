export const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'Australia',
  'Singapore',
  'United Arab Emirates',
  'Netherlands',
  'Ireland',
  'India',
  'France',
  'Japan',
];

export const INDUSTRIES = [
  'Information Technology',
  'Healthcare & Life Sciences',
  'Staffing & Recruitment',
  'Logistics & Supply Chain',
  'Financial Services',
  'Manufacturing & Engineering',
  'Construction & Infrastructure',
  'Hospitality & Retail',
  'Energy & Renewables',
];

export const RECRUITMENT_TYPES = [
  'Direct Hire',
  'Contract Staffing',
  'IT Staff Augmentation',
  'Executive Search',
  'RPO (Recruitment Process Outsourcing)',
  'Volume Hiring',
  'Temporary Workforce',
];

export const COMPANY_TYPES = [
  'Enterprise',
  'Mid-Market',
  'Staffing Agency',
  'MSP / VMS Buyer',
  'High-Growth Startup',
];

export const VERIFICATION_STATUSES = [
  'Verified (Demo)',
  'Pending Verification',
  'Unverified',
];

export const MANUAL_SOURCES = [
  'Manual Web Research',
  'LinkedIn Research (Sample)',
  'Company Career Page',
  'Trade Event / Referral',
  'Industry Directory',
  'Inbound Inquiry',
];

export const API_PROVIDERS = [
  {
    id: 'mock_b2b_directory',
    name: 'Sample B2B Company Directory Adapter',
    tier: 'Offline Demo Simulator',
    description:
      'Simulates importing international employer & buyer records from an authorized B2B company intelligence adapter.',
    configuredEndpoint: null,
    requiresAuthorization: true,
    note: 'No external endpoint or credentials configured. Returns clearly labelled local sample records.',
  },
  {
    id: 'mock_staffing_index',
    name: 'Sample Global Staffing Buyers Adapter',
    tier: 'Offline Demo Simulator',
    description:
      'Simulates querying staffing agencies, MSPs, and VMS programs seeking international recruitment partners.',
    configuredEndpoint: null,
    requiresAuthorization: true,
    note: 'No external endpoint or credentials configured. Ready to swap with an authorized provider in the future.',
  },
  {
    id: 'mock_jobs_signal',
    name: 'Sample Hiring-Signals Adapter',
    tier: 'Offline Demo Simulator',
    description:
      'Simulates identifying companies with high open-role volume across IT, healthcare, engineering, and logistics.',
    configuredEndpoint: null,
    requiresAuthorization: true,
    note: 'Uses local mock dataset only. Does not call live websites or invent API keys.',
  },
];

export const DEFAULT_SETTINGS = {
  profileName: 'Alex Morgan',
  profileRole: 'Senior BDM · International Staffing',
  agencyName: 'GlobalTalent Partners (Demo Workspace)',
  workspaceEmail: 'bdm@globaltalent-demo.example',
  defaultCountry: 'United States',
  pageSize: 10,
  showDemoBanner: true,
  preventDuplicates: true,
  preferredAdapterId: 'mock_b2b_directory',
};
