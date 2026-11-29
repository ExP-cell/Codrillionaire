export interface UserSettings {
  geminiApiKey: string;
  timerEnabled: boolean;
  timerDuration: number; // in seconds
  soundEnabled: boolean;
}

const SETTINGS_KEY = 'codrillion_user_settings';

export const DEFAULT_SETTINGS: UserSettings = {
  geminiApiKey: '',
  timerEnabled: true,
  timerDuration: 90,
  soundEnabled: true,
};

export function getSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to parse settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}
