import useAppStore from '../store/useAppStore';

const LightTheme = {
  background: '#F8F9FC',          // Soft cool off-white
  surface: '#FFFFFF',             // Pure White
  surfaceLight: '#F1F3F9',        // Slate Tint White
  primary: '#4F46E5',             // Premium Apple-style Indigo
  primaryLight: '#EEF2FF',        // Soft Indigo backdrop
  primaryDark: '#3730A3',         // Deep Indigo
  accent: '#06B6D4',              // Cyan / Teal
  accentLight: '#ECFEFF',         // Soft Teal backdrop
  income: '#10B981',              // Success Mint/Emerald
  incomeBg: '#E6F4EA',            // Soft green backdrop
  expense: '#EF4444',             // Coral Red
  expenseBg: '#FCE8E6',           // Soft red backdrop
  textPrimary: '#0F172A',         // Slate-900 (High contrast dark grey)
  textSecondary: '#475569',       // Slate-600 (Secondary text)
  textMuted: '#94A3B8',           // Slate-400 (Muted text)
  border: '#E2E8F0',              // Slate-200 (Clean subtle borders)
  borderLight: '#F1F5F9',         // Slate-100 (Extra light borders)
  glass: 'rgba(255, 255, 255, 0.75)', // Glassmorphic card fill
  glassLight: 'rgba(255, 255, 255, 0.9)',
  overlay: 'rgba(15, 23, 42, 0.4)', // Soft overlay
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  gradientStart: '#F8F9FC',       // Top background gradient start
  gradientEnd: '#E2E8F0',         // Bottom background gradient end
  cardGradientStart: 'rgba(79, 70, 229, 0.04)', // subtle indigo card tint
  cardGradientEnd: 'rgba(10, 185, 129, 0.02)',
};

const DarkTheme = {
  background: '#0B0F19',          // Deep Navy Obsidian Slate
  surface: '#151E2E',             // Slate-800 Card Base
  surfaceLight: '#1E293B',        // Slate-700 Elevated Surface
  primary: '#6366F1',             // Indigo accent
  primaryLight: '#1E1B4B',        // Indigo-950 backdrop
  primaryDark: '#4338CA',         // Indigo-700
  accent: '#06B6D4',              // Teal
  accentLight: '#083344',         // Teal-950 backdrop
  income: '#10B981',              // Emerald
  incomeBg: 'rgba(16, 185, 129, 0.12)',
  expense: '#F43F5E',             // Rose
  expenseBg: 'rgba(244, 63, 94, 0.12)',
  textPrimary: '#F8FAFC',         // Off-white
  textSecondary: '#94A3B8',       // Slate-400
  textMuted: '#64748B',           // Slate-500
  border: 'rgba(99, 102, 241, 0.15)', // Indigo border tint
  borderLight: 'rgba(255, 255, 255, 0.08)',
  glass: 'rgba(21, 30, 46, 0.7)',
  glassLight: 'rgba(30, 41, 59, 0.85)',
  overlay: 'rgba(15, 23, 42, 0.85)',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#F43F5E',
  gradientStart: '#0B0F19',
  gradientEnd: '#1E1B4B',
  cardGradientStart: 'rgba(99, 102, 241, 0.12)',
  cardGradientEnd: 'rgba(16, 185, 129, 0.04)',
};

// Create a Proxy that dynamically reads from the active theme state
export const Colors = new Proxy({}, {
  get(target, prop) {
    const theme = useAppStore.getState().theme || 'light';
    const activePalette = theme === 'dark' ? DarkTheme : LightTheme;
    return activePalette[prop];
  }
});
