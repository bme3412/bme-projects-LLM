/** Renders a comma-separated "built with" string as a dot-separated list. */
export function TechList({ text, className }: { text: string; className?: string }) {
  const items = text.split(/,\s*/).filter(Boolean);
  return (
    <ul className={className} aria-label="Built with">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
