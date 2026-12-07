interface ResourceBadgeProps {
  label: string;
  url?: string;
}

export default function ResourceBadge({ label, url }: ResourceBadgeProps) {
  if (url) {
    return (
      <a className="res-pill mono" href={url} download target="_blank" rel="noreferrer">
        ↓ {label}
      </a>
    );
  }
  return (
    <span className="res-pill res-soon mono" aria-disabled="true">
      {label} · COMING SOON
    </span>
  );
}
