import { BirthData, Chart, Planet, PlanetPosition, HouseData, Sign, PlanetaryStatus } from './types';
import { calculateChart } from './chart-calculator';
import { calculateDrishti } from './drishti';

/**
 * Divisional Chart (Varga) Calculator
 * 
 * Computes divisional chart positions by dividing each sign into
 * equal parts and mapping to a new sign based on classical rules.
 */

export type DivisionalType = 'D1' | 'D2' | 'D3' | 'D4' | 'D7' | 'D9' | 'D10' | 'D12' | 'D60';

export const DIVISIONAL_INFO: Record<DivisionalType, { name: string; description: string }> = {
    'D1': { name: 'Rasi', description: 'Birth chart — core personality and life themes' },
    'D2': { name: 'Hora', description: 'Wealth and financial prospects' },
    'D3': { name: 'Drekkana', description: 'Siblings, courage, and vitality' },
    'D4': { name: 'Chaturthamsha', description: 'Fortune, property, and fixed assets' },
    'D7': { name: 'Saptamsha', description: 'Children and progeny' },
    'D9': { name: 'Navamsa', description: 'Marriage, dharma, and inner self' },
    'D10': { name: 'Dashamsha', description: 'Career, profession, and public life' },
    'D12': { name: 'Dwadashamsha', description: 'Parents and ancestral lineage' },
    'D60': { name: 'Shashtiamsha', description: 'Past life karma and deeper patterns' },
};

/**
 * Compute the divisional sign for a given sidereal longitude.
 * Each division scheme divides a 30° sign into N equal parts
 * and maps each part to a specific sign.
 */
function getDivisionalSign(longitude: number, division: number): number {
    const signIndex = Math.floor(longitude / 30); // 0-based sign index
    const degreeInSign = longitude % 30;

    switch (division) {
        case 1: // D1 — Rasi (identity)
            return signIndex + 1;

        case 2: { // D2 — Hora (2 parts of 15°)
            const part = Math.floor(degreeInSign / 15); // 0 or 1
            // Odd signs: part 0 = Sun (Leo=5), part 1 = Moon (Cancer=4)
            // Even signs: part 0 = Moon (Cancer=4), part 1 = Sun (Leo=5)
            const isOddSign = (signIndex % 2 === 0); // 0-based: 0=Aries(odd)
            if (isOddSign) return part === 0 ? 5 : 4;
            else return part === 0 ? 4 : 5;
        }

        case 3: { // D3 — Drekkana (3 parts of 10°)
            const part = Math.floor(degreeInSign / 10); // 0, 1, 2
            // 1st decanate = same sign, 2nd = 5th from it, 3rd = 9th from it
            const offsets = [0, 4, 8];
            return ((signIndex + offsets[part]) % 12) + 1;
        }

        case 4: { // D4 — Chaturthamsha (4 parts of 7.5°)
            const part = Math.floor(degreeInSign / 7.5); // 0, 1, 2, 3
            // Each part maps to sign, 4th, 7th, 10th from the sign
            const offsets = [0, 3, 6, 9];
            return ((signIndex + offsets[part]) % 12) + 1;
        }

        case 7: { // D7 — Saptamsha (7 parts of 30/7°)
            const partSize = 30 / 7;
            const part = Math.floor(degreeInSign / partSize); // 0-6
            // Odd signs start from itself, even signs from 7th
            const isOddSign = (signIndex % 2 === 0);
            const startSign = isOddSign ? signIndex : (signIndex + 6) % 12;
            return ((startSign + part) % 12) + 1;
        }

        case 9: { // D9 — Navamsa (9 parts of 3.333°)
            const partSize = 30 / 9;
            const part = Math.floor(degreeInSign / partSize); // 0-8
            // Fire signs (Ari/Leo/Sag) start from Aries
            // Earth signs (Tau/Vir/Cap) start from Capricorn
            // Air signs (Gem/Lib/Aqu) start from Libra
            // Water signs (Can/Sco/Pis) start from Cancer
            const element = signIndex % 4; // 0=fire, 1=earth, 2=air, 3=water
            const startSigns = [0, 9, 6, 3]; // Aries=0, Cap=9, Lib=6, Can=3
            return ((startSigns[element] + part) % 12) + 1;
        }

        case 10: { // D10 — Dashamsha (10 parts of 3°)
            const partSize = 30 / 10;
            const part = Math.floor(degreeInSign / partSize); // 0-9
            // Odd signs start from itself, even signs from 9th
            const isOddSign = (signIndex % 2 === 0);
            const startSign = isOddSign ? signIndex : (signIndex + 8) % 12;
            return ((startSign + part) % 12) + 1;
        }

        case 12: { // D12 — Dwadashamsha (12 parts of 2.5°)
            const partSize = 30 / 12;
            const part = Math.floor(degreeInSign / partSize); // 0-11
            // Always starts from the sign itself
            return ((signIndex + part) % 12) + 1;
        }

        case 16: { // D16 — Shodashamsa (16 parts)
            const partSize = 30 / 16;
            const part = Math.floor(degreeInSign / partSize);
            const isMovable = signIndex % 3 === 0;
            const isFixed = signIndex % 3 === 1;
            const startSign = isMovable ? 0 : (isFixed ? 4 : 8); // Aries=0, Leo=4, Sagittarius=8
            return ((startSign + part) % 12) + 1;
        }

        case 20: { // D20 — Vimshamsha (20 parts)
            const partSize = 30 / 20;
            const part = Math.floor(degreeInSign / partSize);
            const isMovable = signIndex % 3 === 0;
            const isFixed = signIndex % 3 === 1;
            const startSign = isMovable ? 0 : (isFixed ? 8 : 4); // Aries=0, Sag=8, Leo=4
            return ((startSign + part) % 12) + 1;
        }

        case 24: { // D24 — Chaturvimshamsha (24 parts)
            const partSize = 30 / 24;
            const part = Math.floor(degreeInSign / partSize);
            const isOddSign = (signIndex % 2 === 0);
            const startSign = isOddSign ? 4 : 3; // Leo=4, Cancer=3
            return ((startSign + part) % 12) + 1;
        }

        case 27: { // D27 — Saptavimshamsha / Bhamsha (27 parts)
            const partSize = 30 / 27;
            const part = Math.floor(degreeInSign / partSize);
            const element = signIndex % 4; // 0=fire, 1=earth, 2=air, 3=water
            const startSigns = [0, 3, 6, 9]; // Aries, Cancer, Libra, Capricorn
            return ((startSigns[element] + part) % 12) + 1;
        }

        case 30: { // D30 — Trimshamsha (Unequal parts)
            const isOddSign = (signIndex % 2 === 0);
            if (isOddSign) {
                if (degreeInSign < 5) return 1; // Aries
                if (degreeInSign < 10) return 11; // Aquarius
                if (degreeInSign < 18) return 9; // Sagittarius
                if (degreeInSign < 25) return 3; // Gemini
                return 7; // Libra
            } else {
                if (degreeInSign < 5) return 2; // Taurus
                if (degreeInSign < 12) return 6; // Virgo
                if (degreeInSign < 20) return 12; // Pisces
                if (degreeInSign < 25) return 10; // Capricorn
                return 8; // Scorpio
            }
        }

        case 40: { // D40 — Khavedamsa (40 parts)
            const partSize = 30 / 40;
            const part = Math.floor(degreeInSign / partSize);
            const isOddSign = (signIndex % 2 === 0);
            const startSign = isOddSign ? 0 : 6; // Aries=0, Libra=6
            return ((startSign + part) % 12) + 1;
        }

        case 45: { // D45 — Akshavedamsa (45 parts)
            const partSize = 30 / 45;
            const part = Math.floor(degreeInSign / partSize);
            const isMovable = signIndex % 3 === 0;
            const isFixed = signIndex % 3 === 1;
            const startSign = isMovable ? 0 : (isFixed ? 4 : 8); // Aries=0, Leo=4, Sagittarius=8
            return ((startSign + part) % 12) + 1;
        }

        case 60: { // D60 — Shashtiamsha (60 parts of 0.5°)
            const partSize = 30 / 60;
            const part = Math.floor(degreeInSign / partSize); // 0-59
            // Cycles through all 12 signs, 5 times
            return ((signIndex + part) % 12) + 1;
        }

        default:
            return signIndex + 1;
    }
}

/**
 * Calculate a divisional chart from birth data.
 * Reuses the D1 calculation for longitudes, then remaps signs.
 */
export function calculateDivisionalChart(birthData: BirthData, division: number): Chart {
    // Get the base D1 chart
    const d1Chart = calculateChart(birthData);

    if (division === 1) return d1Chart;

    // Remap planet signs based on divisional rules
    const lagnaLongitude = (d1Chart.lagnaSign - 1) * 30 + d1Chart.lagnaDegree;
    const divisionalLagnaSign = getDivisionalSign(lagnaLongitude, division);

    const planets: PlanetPosition[] = d1Chart.planets.map(p => {
        const newSign = getDivisionalSign(p.longitude, division);
        let house = newSign - divisionalLagnaSign + 1;
        if (house <= 0) house += 12;

        return {
            ...p,
            sign: newSign,
            house,
            // Degree/minute stay the same within the divisional part
            degree: p.degree,
            minute: p.minute,
            // Dignity is recalculated for the new sign
            status: PlanetaryStatus.Neutral, // simplified for divisionals
        };
    });

    // Build houses for divisional chart
    const houses: HouseData[] = [];
    for (let i = 1; i <= 12; i++) {
        let sign = divisionalLagnaSign + i - 1;
        if (sign > 12) sign -= 12;
        houses.push({
            house: i,
            sign,
            occupants: planets.filter(p => p.house === i).map(p => p.planet)
        });
    }

    const chart: Chart = {
        birthData,
        lagnaSign: divisionalLagnaSign,
        lagnaDegree: d1Chart.lagnaDegree,
        planets,
        houses,
        ayanamsa: d1Chart.ayanamsa,
        ayanamsaValue: d1Chart.ayanamsaValue,
    };

    chart.drishti = calculateDrishti(chart);

    return chart;
}
