import { Planet } from "./types";
import { DateTime } from 'luxon';

export interface DashaPeriod {
    planet: Planet;
    startDate: Date;
    endDate: Date;
    subPeriods?: DashaPeriod[]; // Antardasha
}

// Total Vimshottari cycle is 120 years
export const DASHA_YEARS: Record<Planet, number> = {
    [Planet.Sun]: 6,
    [Planet.Moon]: 10,
    [Planet.Mars]: 7,
    [Planet.Rahu]: 18,
    [Planet.Jupiter]: 16,
    [Planet.Saturn]: 19,
    [Planet.Mercury]: 17,
    [Planet.Ketu]: 7,
    [Planet.Venus]: 20,
};

// Order of planets in Vimshottari cyclic system (based on Nakshatra lords)
export const VIMSHOTTARI_ORDER = [
    Planet.Ketu,
    Planet.Venus,
    Planet.Sun,
    Planet.Moon,
    Planet.Mars,
    Planet.Rahu,
    Planet.Jupiter,
    Planet.Saturn,
    Planet.Mercury,
];

// 27 Nakshatras -> 9 lords repeating 3 times
// Ashwini (1) is Ketu, Bharani (2) is Venus...
export const NAKSHATRA_LORDS = [
    Planet.Ketu, Planet.Venus, Planet.Sun, Planet.Moon, Planet.Mars, Planet.Rahu, Planet.Jupiter, Planet.Saturn, Planet.Mercury,
    Planet.Ketu, Planet.Venus, Planet.Sun, Planet.Moon, Planet.Mars, Planet.Rahu, Planet.Jupiter, Planet.Saturn, Planet.Mercury,
    Planet.Ketu, Planet.Venus, Planet.Sun, Planet.Moon, Planet.Mars, Planet.Rahu, Planet.Jupiter, Planet.Saturn, Planet.Mercury,
];

/**
 * Calculate Vimshottari Dasha periods for a lifetime (120 years)
 * @param moonLongitude Sidereal longitude of the Moon in degrees (0 - 360)
 * @param birthDate Date of Birth (JS Date)
 * @returns Array of Mahadashas (each containing Antardashas)
 */
export function calculateVimshottariDasha(moonLongitude: number, birthDate: Date): DashaPeriod[] {
    // 1 Nakshatra = 13° 20' = 13.333333... degrees
    const NAKSHATRA_LENGTH = 360 / 27;

    // Find exact position
    const nakshatraIndex = Math.floor(moonLongitude / NAKSHATRA_LENGTH);
    const nakshatraLord = NAKSHATRA_LORDS[nakshatraIndex];

    // Find where in the Nakshatra the moon is (0 to 1) 
    const degreesTraveledInNak = moonLongitude % NAKSHATRA_LENGTH;
    const fractionTraveled = degreesTraveledInNak / NAKSHATRA_LENGTH;

    // Which Mahadasha are we starting at?
    const startIndex = VIMSHOTTARI_ORDER.indexOf(nakshatraLord);
    const totalYearsOfFirstDasha = DASHA_YEARS[nakshatraLord];

    // How much of the first dasha is left?
    // If we traveled 50% through the Nakshatra, 50% of the Dasha has elapsed before birth
    const yearsRemaining = totalYearsOfFirstDasha * (1 - fractionTraveled);

    let currentStartTime = DateTime.fromJSDate(birthDate);

    const mahadashas: DashaPeriod[] = [];

    // Generate 120 years of Mahadashas (looping through all 9)
    for (let i = 0; i < 9; i++) {
        const pIndex = (startIndex + i) % 9;
        const planet = VIMSHOTTARI_ORDER[pIndex];

        // First dasha is partial, rest are full
        const yearsToAdd = i === 0 ? yearsRemaining : DASHA_YEARS[planet];
        const durationDays = yearsToAdd * 365.2422; // Solar year length precision

        const mahadashaEndDate = currentStartTime.plus({ days: durationDays });

        // Calculate Antardashas (Sub-periods)
        const antardashas: DashaPeriod[] = [];
        let adStartTime = currentStartTime;

        // First Ad is the same planet as the Md (e.g. Venus-Venus)
        const adStartIndex = VIMSHOTTARI_ORDER.indexOf(planet);

        for (let j = 0; j < 9; j++) {
            const adPlanetIndex = (adStartIndex + j) % 9;
            const adPlanet = VIMSHOTTARI_ORDER[adPlanetIndex];

            // Formula for AD length = (MD Years * AD Years) / 120
            let adYearsFull = (DASHA_YEARS[planet] * DASHA_YEARS[adPlanet]) / 120;

            // If this is the very first partial Mahadasha, the Antardashas that already passed before birth are skipped
            // To keep it simple for MVP, we'll just divide the *remaining* MD span proportionally.
            if (i === 0) {
                adYearsFull = (yearsRemaining * DASHA_YEARS[adPlanet]) / 120;
            }

            const adDays = adYearsFull * 365.2422;
            const adEndDate = adStartTime.plus({ days: adDays });

            antardashas.push({
                planet: adPlanet,
                startDate: adStartTime.toJSDate(),
                endDate: adEndDate.toJSDate()
            });

            adStartTime = adEndDate;
        }

        mahadashas.push({
            planet: planet,
            startDate: currentStartTime.toJSDate(),
            endDate: mahadashaEndDate.toJSDate(),
            subPeriods: antardashas
        });

        currentStartTime = mahadashaEndDate;
    }

    return mahadashas;
}
