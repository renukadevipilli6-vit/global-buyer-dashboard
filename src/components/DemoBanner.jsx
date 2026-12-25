import { Info } from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';

export default function DemoBanner({ message }) {
  const { settings } = useBuyers();
  if (!settings.showDemoBanner) return null;

  return (
    <div className="gb-demo-banner mb-3" role="note">
      <Info size={16} className="flex-shrink-0 text-primary" />
      <span>
        <strong>Demonstration Mode:</strong>{' '}
        {message ||
          'All preloaded buyers, contacts, and API import responses are clearly labelled sample data stored locally in your browser. They do not represent real companies or live external API results.'}
      </span>
    </div>
  );
}
