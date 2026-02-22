import { create } from 'zustand';
import { Chart, BirthData } from '../engine/types';
import { fetchChart } from '../engine/api-client';

interface ChartState {
    currentChart: Chart | null;
    savedCharts: Chart[];
    isLoading: boolean;
    error: string | null;
    generateChart: (data: BirthData) => Promise<void>;
    saveCurrentChart: () => void;
    loadChart: (index: number) => void;
    clearCurrentChart: () => void;
}

export const useChartStore = create<ChartState>((set, get) => ({
    currentChart: null,
    savedCharts: [],
    isLoading: false,
    error: null,
    generateChart: async (data: BirthData) => {
        try {
            set({ isLoading: true, error: null });
            const chart = await fetchChart(data);
            set({ currentChart: chart, isLoading: false });
        } catch (err: any) {
            set({ error: err.message || 'Failed to generate chart', isLoading: false });
        }
    },
    saveCurrentChart: () => {
        const { currentChart, savedCharts } = get();
        if (currentChart) {
            set({ savedCharts: [...savedCharts, currentChart] });
            // TODO: Persist to AsyncStorage if needed later
        }
    },
    loadChart: (index: number) => {
        const { savedCharts } = get();
        if (savedCharts[index]) {
            set({ currentChart: savedCharts[index] });
        }
    },
    clearCurrentChart: () => set({ currentChart: null })
}));
