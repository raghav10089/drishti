import Constants from 'expo-constants';
import { BirthData, Chart } from './types';

function getBaseUrl() {
    // Determine context dynamically later if needed. For now point straight to render.
    return 'https://drishti-ndfe.onrender.com';
}

export async function fetchChart(data: BirthData): Promise<Chart> {
    const res = await fetch(`${getBaseUrl()}/api/chart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate chart');
    }

    return res.json();
}

export async function fetchPanchang(date: Date, lat: number, lon: number, timezone: string): Promise<any> {
    const res = await fetch(`${getBaseUrl()}/api/panchang`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            date: date.toISOString(),
            lat,
            lon,
            timezone
        })
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate panchang');
    }

    const data = await res.json();
    data.date = new Date(data.date);
    return data;
}

export async function fetchDasha(moonLongitude: number, birthDate: string): Promise<any[]> {
    const res = await fetch(`${getBaseUrl()}/api/dasha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moonLongitude, birthDate })
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate dasha timeline');
    }

    return res.json();
}

export async function fetchMatch(person1: BirthData, person2: BirthData): Promise<any> {
    const res = await fetch(`${getBaseUrl()}/api/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ person1, person2 })
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate match');
    }

    return res.json();
}

export async function fetchDivisionalChart(data: BirthData, division: number): Promise<Chart> {
    const res = await fetch(`${getBaseUrl()}/api/divisional`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthData: data, division })
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to calculate divisional chart');
    }

    return res.json();
}

