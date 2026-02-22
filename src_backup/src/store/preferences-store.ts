// Example of a minimal Zustand store for preferences
import { create } from 'zustand';

interface PreferencesState {
    language: 'en' | 'hi';
    chartStyle: 'north' | 'south';
    showDegrees: boolean;
    setLanguage: (lang: 'en' | 'hi') => void;
    setChartStyle: (style: 'north' | 'south') => void;
    setShowDegrees: (show: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
    language: 'en',
    chartStyle: 'north',
    showDegrees: false,
    setLanguage: (language) => set({ language }),
    setChartStyle: (chartStyle) => set({ chartStyle }),
    setShowDegrees: (showDegrees) => set({ showDegrees }),
}));
