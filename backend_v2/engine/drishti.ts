import { Planet, Chart } from './types';

/**
 * Graha Drishti Calculation Engine
 * 
 * Calculates planetary aspects based on Vedic rules:
 * - All planets aspect the 7th house.
 * - Special aspects:
 *   - Mars: 4th, 8th
 *   - Jupiter: 5th, 9th
 *   - Saturn: 3rd, 10th
 *   - Rahu/Ketu: 5th, 9th
 */

export interface DrishtiResult {
    aspects: {
        from: Planet;
        toHouse: number;
        toSign: number;
        occupants: Planet[];
    }[];
}

export function calculateDrishti(chart: Chart): DrishtiResult {
    const aspects: any[] = [];

    for (const p of chart.planets) {
        const sourceHouse = p.house;
        const targetOffsets = [7]; // All aspect 7

        if (p.planet === Planet.Mars) targetOffsets.push(4, 8);
        if (p.planet === Planet.Jupiter) targetOffsets.push(5, 9);
        if (p.planet === Planet.Saturn) targetOffsets.push(3, 10);
        if (p.planet === Planet.Rahu || p.planet === Planet.Ketu) targetOffsets.push(5, 9);

        for (const offset of targetOffsets) {
            let targetHouse = (sourceHouse + offset - 1) % 12;
            if (targetHouse === 0) targetHouse = 12;

            const houseData = chart.houses.find(h => h.house === targetHouse);
            if (houseData) {
                aspects.push({
                    from: p.planet,
                    toHouse: targetHouse,
                    toSign: houseData.sign,
                    occupants: houseData.occupants
                });
            }
        }
    }

    return { aspects };
}
