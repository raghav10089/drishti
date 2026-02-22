import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface UserProfile {
    id: string;
    name: string;
    email: string;
}

export interface SavedChart {
    id: string;
    name: string;
    date: string;
    time: string;
    place: {
        name: string;
        latitude: number;
        longitude: number;
        timezone: string;
    };
    notes?: string;
    createdAt: number;
}

interface AuthState {
    user: UserProfile | null;
    savedCharts: SavedChart[];
    login: (name: string, email: string) => void;
    logout: () => void;
    saveChart: (chart: Omit<SavedChart, 'id' | 'createdAt'>) => void;
    deleteChart: (id: string) => void;
}

// Safer storage picker for Web vs Native
const storage = Platform.OS === 'web'
    ? {
        getItem: (name: string) => localStorage.getItem(name),
        setItem: (name: string, value: string) => localStorage.setItem(name, value),
        removeItem: (name: string) => localStorage.removeItem(name),
    }
    : AsyncStorage;

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            savedCharts: [],

            login: (name, email) => set({
                user: { id: Date.now().toString(), name, email }
            }),

            logout: () => set({ user: null, savedCharts: [] }),

            saveChart: (chartData) => set((state) => ({
                savedCharts: [
                    {
                        ...chartData,
                        id: Date.now().toString(),
                        createdAt: Date.now()
                    },
                    ...state.savedCharts
                ]
            })),

            deleteChart: (id) => set((state) => ({
                savedCharts: state.savedCharts.filter(chart => chart.id !== id)
            }))
        }),
        {
            name: 'drishti-auth-storage',
            storage: createJSONStorage(() => storage as any),
        }
    )
);
