import { CheckCircle2, Clock3, AlertCircle, CloudDownload, FilePenLine, Sparkles } from 'lucide-react';

export function VerificationBadge({ status }) {
  if (status === 'Verified (Demo)') {
    return (
      <span className="gb-pill gb-pill-success">
        <CheckCircle2 size={12} />
        Verified (Demo)
      </span>
    );
  }
  if (status === 'Pending Verification') {
    return (
      <span className="gb-pill gb-pill-warning">
        <Clock3 size={12} />
        Pending Verification
      </span>
    );
  }
  return (
    <span className="gb-pill gb-pill-neutral">
      <AlertCircle size={12} />
      {status || 'Unverified'}
    </span>
  );
}

export function SourceBadge({ source }) {
  if (source === 'API') {
    return (
      <span className="gb-pill gb-pill-primary">
        <CloudDownload size={12} />
        API
      </span>
    );
  }
  return (
    <span className="gb-pill gb-pill-info">
      <FilePenLine size={12} />
      Manual
    </span>
  );
}

export function SampleDataTag({ label = 'Sample Data' }) {
  return (
    <span className="gb-pill gb-pill-neutral" title="Synthetic demonstration record">
      <Sparkles size={11} />
      {label}
    </span>
  );
}
