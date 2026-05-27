import { CircleHelp } from 'lucide-react';

export function HelpTip({ text }: { text: string }) {
  return (
    <span className="lookdev-help" tabIndex={0} title={text} aria-label={text}>
      <CircleHelp size={13} />
    </span>
  );
}
