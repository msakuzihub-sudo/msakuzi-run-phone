import {
  Calculator,
  Camera,
  CloudSun,
  Code2,
  Gamepad2,
  Globe,
  Music2,
  NotebookPen,
  Settings,
  Wallet,
  Clock,
} from 'lucide-react';

export function AppGlyph({ name, className = 'w-6 h-6' }: { name: string; className?: string }) {
  switch (name) {
    case 'Calculator':
      return <Calculator className={className} />;
    case 'NotebookPen':
      return <NotebookPen className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'CloudSun':
      return <CloudSun className={className} />;
    case 'Wallet':
      return <Wallet className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'Music2':
      return <Music2 className={className} />;
    case 'Camera':
      return <Camera className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Settings':
      return <Settings className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    default:
      return <Globe className={className} />;
  }
}
