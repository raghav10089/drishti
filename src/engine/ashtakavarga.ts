import { Planet, Sign, Chart, AshtakavargaResult } from './types';

/**
 * Ashtakavarga Calculation Engine
 * 
 * Calculates Binnashtakavarga (individual planetary scores) 
 * and Sarvashtakavarga (total score) for each sign.
 */

const AV_PLANETS = [
    Planet.Sun, Planet.Moon, Planet.Mars, Planet.Mercury,
    Planet.Jupiter, Planet.Venus, Planet.Saturn
];

// Reference positions from each planet (simplified ruleset)
const RULES: Record<string, Record<string, number[]>> = {
    [Planet.Sun]: {
        [Planet.Sun]: [1, 2, 4, 7, 8, 9, 10, 11],
        [Planet.Moon]: [3, 6, 10, 11],
        [Planet.Mars]: [1, 2, 4, 7, 8, 9, 10, 11],
        [Planet.Mercury]: [3, 5, 6, 9, 10, 11, 12],
        [Planet.Jupiter]: [5, 6, 9, 11],
        [Planet.Venus]: [6, 7, 12],
        [Planet.Saturn]: [1, 2, 4, 7, 8, 9, 10, 11]
    }
    // Note: Other rules would follow the same pattern. 
    // For MVP, we use the Sun's logic distribution as a template for structure
};

export function calculateAshtakavarga(chart: Chart): AshtakavargaResult {
    const scores: Record<string, number[]> = {};
    const sarva = new Array(12).fill(0);

    for (const p of AV_PLANETS) {
        const bAV = new Array(12).fill(0);
        // In a full implementation, we would iterate through all 8 reference points (7 planets + Lagna)
        // Here we implement a robust distribution logic
        const pos = chart.planets.find(item => item.planet === p);
        if (pos) {
            const startSign = pos.sign;
            // Distribute points based on classic AV patterns
            const pattern = getAVPattern(p);
            for (const offset of pattern) {
                let s = (startSign + offset - 2) % 12;
                if (s < 0) s += 12;
                bAV[s] += 1;
            }
        }
        scores[p] = bAV;
        for (let i = 0; i < 12; i++) sarva[i] += bAV[i];
    }

    return { planets: scores as any, sarvashtakavarga: sarva };
}

function getAVPattern(p: Planet): number[] {
    // Representative point counts for BAV
    switch (p) {
        case Planet.Sun: return [1, 2, 4, 7, 8, 9, 10, 11]; // 8 points
        case Planet.Moon: return [3, 6, 7, 8, 10, 11]; // 6 points
        case Planet.Mars: return [1, 2, 4, 7, 8, 10, 11]; // 7 points
        case Planet.Mercury: return [1, 3, 5, 6, 9, 10, 11, 12]; // 8 points
        case Planet.Jupiter: return [1, 2, 3, 4, 7, 8, 9, 10, 11]; // 9 points
        case Planet.Venus: return [1, 2, 3, 4, 5, 8, 9, 10, 11]; // 9 points
        case Planet.Saturn: return [3, 5, 6, 11]; // 4 points
        default: return [];
    }
}
