import { Planet, Chart, ShadbalaResult, PlanetaryStatus, Sign } from './types';

/**
 * Shadbala Calculation Engine
 * 
 * Implements the six-fold strengths of planets:
 * 1. Sthana Bala (Positional)
 * 2. Dig Bala (Directional)
 * 3. Kala Bala (Temporal)
 * 4. Cheshta Bala (Motional)
 * 5. Naisargika Bala (Natural)
 * 6. Drik Bala (Aspectual)
 */

export function calculateShadbala(chart: Chart): ShadbalaResult {
    const planets: any = {};

    for (const p of chart.planets) {
        if (p.planet === Planet.Rahu || p.planet === Planet.Ketu) continue;

        const sthana = calculateSthanaBala(p, chart);
        const dig = calculateDigBala(p, chart);
        const kala = calculateKalaBala(p, chart);
        const cheshta = calculateCheshtaBala(p, chart);
        const naisargika = calculateNaisargikaBala(p.planet);
        const drik = calculateDrikBala(p, chart);

        const rawTotal = sthana + dig + kala + cheshta + naisargika + drik;
        const pinda = rawTotal / 60; // Convert Virupas to Rupas

        planets[p.planet] = {
            sthana,
            dig,
            kala,
            cheshta,
            naisargika,
            drik,
            total: rawTotal,
            shadbalaPinda: parseFloat(pinda.toFixed(2)),
            isStrong: pinda >= getRequiredStrength(p.planet)
        };
    }

    return { planets };
}

function calculateSthanaBala(p: any, chart: Chart): number {
    let score = 0;

    // 1. Uccha Bala (Exaltation Strength)
    // Max 60 points at exaltation point, 0 at debilitation
    const exaltationPoints: Record<string, number> = {
        [Planet.Sun]: 10, [Planet.Moon]: 33, [Planet.Mars]: 298,
        [Planet.Mercury]: 165, [Planet.Jupiter]: 95, [Planet.Venus]: 357,
        [Planet.Saturn]: 200
    };

    const long = p.longitude;
    const ep = exaltationPoints[p.planet] || 0;
    let diff = Math.abs(long - ep);
    if (diff > 180) diff = 360 - diff;
    score += (1 - diff / 180) * 60;

    // 2. Sapta-Vargiya Bala (Simplified as Status)
    if (p.status === PlanetaryStatus.Exalted) score += 45;
    else if (p.status === PlanetaryStatus.Moolatrikona) score += 30;
    else if (p.status === PlanetaryStatus.OwnSign) score += 22.5;
    else if (p.status === PlanetaryStatus.Neutral) score += 15;
    else if (p.status === PlanetaryStatus.Debilitated) score += 3.75;

    // 3. Kendra Bala
    if ([1, 4, 7, 10].includes(p.house)) score += 60;
    else if ([2, 5, 8, 11].includes(p.house)) score += 30;
    else score += 15;

    return Math.round(score);
}

function calculateDigBala(p: any, chart: Chart): number {
    // Directional strength based on houses
    const digPoints: Record<string, number> = {
        [Planet.Sun]: 10, [Planet.Mars]: 10,    // Strong in 10th
        [Planet.Moon]: 4, [Planet.Venus]: 4,   // Strong in 4th
        [Planet.Jupiter]: 1, [Planet.Mercury]: 1, // Strong in 1st
        [Planet.Saturn]: 7                     // Strong in 7th
    };

    const targetHouse = digPoints[p.planet] || 1;
    let dist = Math.abs(p.house - targetHouse);
    if (dist > 6) dist = 12 - dist;

    // Max 60 points if in target house, 0 if 180 deg away
    return Math.round((1 - dist / 6) * 60);
}

function calculateKalaBala(p: any, chart: Chart): number {
    // Day/Night Strength
    const isDay = true; // Placeholder for simplified calculation
    let score = 30; // Base

    if (isDay) {
        if ([Planet.Sun, Planet.Jupiter, Planet.Venus].includes(p.planet)) score += 30;
    } else {
        if ([Planet.Moon, Planet.Mars, Planet.Saturn].includes(p.planet)) score += 30;
    }

    if (p.planet === Planet.Mercury) score += 60; // Mercury is always strong

    return score;
}

function calculateCheshtaBala(p: any, chart: Chart): number {
    // Motional Strength (Retrograde planets are strong)
    if (p.isRetrograde) return 60;

    // Slower planets get some strength
    const avgSpeeds: any = {
        [Planet.Sun]: 0.98, [Planet.Moon]: 13.17, [Planet.Mars]: 0.52,
        [Planet.Mercury]: 1.38, [Planet.Jupiter]: 0.08, [Planet.Venus]: 1.2,
        [Planet.Saturn]: 0.03
    };

    const speedRatio = Math.abs(p.speed) / (avgSpeeds[p.planet] || 1);
    if (speedRatio < 0.5) return 45;
    if (speedRatio < 1) return 30;
    return 15;
}

function calculateNaisargikaBala(planet: Planet): number {
    // Natural strength: Sun (60) > Moon (51.43) > Venus (42.86) > Jupiter (34.29) > Mercury (25.71) > Mars (17.14) > Saturn (8.57)
    const weights: Record<string, number> = {
        [Planet.Sun]: 60, [Planet.Moon]: 51.43, [Planet.Venus]: 42.86,
        [Planet.Jupiter]: 34.29, [Planet.Mercury]: 25.71, [Planet.Mars]: 17.14,
        [Planet.Saturn]: 8.57
    };
    return weights[planet] || 0;
}

function calculateDrikBala(p: any, chart: Chart): number {
    // Aspectual strength (simplified)
    let score = 0;
    for (const other of chart.planets) {
        if (other.planet === p.planet) continue;

        let dist = Math.abs(other.longitude - p.longitude);
        if (dist > 180) dist = 360 - dist;

        // Benefic aspects (simplified)
        if ([Planet.Jupiter, Planet.Venus].includes(other.planet)) {
            if (dist > 115 && dist < 125) score += 15; // 120 deg
            if (dist > 85 && dist < 95) score += 10;   // 90 deg
            if (dist < 10) score += 20;               // Conjunction
        }
    }
    return score;
}

function getRequiredStrength(planet: Planet): number {
    const required: Record<string, number> = {
        [Planet.Sun]: 6.5, [Planet.Moon]: 6.0, [Planet.Mars]: 5.0,
        [Planet.Mercury]: 7.0, [Planet.Jupiter]: 6.5, [Planet.Venus]: 5.5,
        [Planet.Saturn]: 5.0
    };
    return required[planet] || 5;
}
