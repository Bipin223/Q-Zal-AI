import { Moon, Sun } from 'lucide-react';
import { toggleMode, useAppearance } from '../lib/appearance';
export function ThemeToggle() {
  const { mode, transitioning } = useAppearance();
  const dark = mode === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return <button type="button" className="theme-toggle theme-toggle-shared" aria-pressed={dark} onClick={event => toggleMode(event.currentTarget)} disabled={transitioning} aria-label={label} title={label}>{dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}</button>;
}
