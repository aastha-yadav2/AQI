import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getAqiTone(aqi: number | null) {
  if (aqi === null) {
    return {
      badgeBg: 'bg-[#7D8781]/15 text-[#1E2522] border-[#7D8781]/30',
      accentBg: 'bg-white',
      dot: 'bg-[#7D8781]',
      isWarning: false,
    };
  }
  if (aqi <= 50) {
    return {
      badgeBg: 'bg-[#C9E7D7] text-[#163C35] border-[#163C35]/15',
      accentBg: 'bg-[#C9E7D7]/35',
      dot: 'bg-[#163C35]',
      isWarning: false,
    };
  }
  if (aqi <= 100) {
    return {
      badgeBg: 'bg-[#F2F4EC] text-[#163C35] border-[#163C35]/20',
      accentBg: 'bg-[#F2F4EC]',
      dot: 'bg-[#163C35]',
      isWarning: false,
    };
  }
  return {
    badgeBg: 'bg-[#F5D8B7] text-[#1E2522] border-[#1E2522]/15',
    accentBg: 'bg-[#F5D8B7]/45',
    dot: 'bg-[#8A4B16]',
    isWarning: true,
  };
}
