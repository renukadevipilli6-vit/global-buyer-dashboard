import { API_PROVIDERS } from '../data/constants';
import { SAMPLE_DISCOVERY_CATALOG } from '../data/mockCatalog';

/**
 * Provider Adapter Interface (Frontend-Only Simulation)
 *
 * This module defines the contract for plugging in an authorized external
 * buyer-data provider in the future (ideally via a secure backend proxy).
 *
 * IMPORTANT:
 * - No external API endpoints, credentials, or keys are invented here.
 * - All responses returned by this module are local, clearly labelled
 *   sample demonstration records.
 */

export function getAvailableProviders() {
  return API_PROVIDERS;
}

export function getProviderById(providerId) {
  return API_PROVIDERS.find((p) => p.id === providerId) || API_PROVIDERS[0];
}

export async function fetchBuyersFromProvider({
  providerId,
  country = 'All',
  industry = 'All',
  companyType = 'All',
  simulateError = false,
  delayMs = 850,
}) {
  const provider = getProviderById(providerId);

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  if (simulateError) {
    throw new Error(
      `Simulated adapter error: "${provider.name}" could not return sample records right now. Try running the query again.`
    );
  }

  const matched = SAMPLE_DISCOVERY_CATALOG.filter((record) => {
    const matchesProvider = !providerId || record.providerIds.includes(providerId);
    const matchesCountry = country === 'All' || record.country === country;
    const matchesIndustry = industry === 'All' || record.industry === industry;
    const matchesType = companyType === 'All' || record.companyType === companyType;
    return matchesProvider && matchesCountry && matchesIndustry && matchesType;
  });

  return {
    provider,
    isMockResponse: true,
    fetchedAt: new Date().toISOString(),
    total: matched.length,
    records: matched.map((item) => ({
      ...item,
      source: 'API',
      sourceDetail: provider.name,
      isSampleData: true,
    })),
    disclaimer:
      'Sample demonstration response generated locally. Connect an authorized external provider before production use.',
  };
}
