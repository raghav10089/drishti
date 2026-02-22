import swisseph from 'swisseph';
import { Planet } from './types';

// Initialize swisseph data path if needed (though the npm package might bundle it)
// swisseph.swe_set_ephe_path(__dirname + '/../../../ephe');

const PLANET_MAPPING: Record<Planet, number> = {
    [Planet.Sun]: swisseph.SE_SUN,
    [Planet.Moon]: swisseph.SE_MOON,
    [Planet.Mars]: swisseph.SE_MARS,
    [Planet.Mercury]: swisseph.SE_MERCURY,
    [Planet.Jupiter]: swisseph.SE_JUPITER,
    [Planet.Venus]: swisseph.SE_VENUS,
    [Planet.Saturn]: swisseph.SE_SATURN,
    [Planet.Rahu]: swisseph.SE_TRUE_NODE,
    // Ketu is 180 degrees from Rahu
    [Planet.Ketu]: -1,
};

/**
 * Convert a JS Date to Julian Day (UTC)
 */
export function getJulianDay(date: Date): number {
    const jd = swisseph.swe_julday(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1, // swisseph uses 1-12
        date.getUTCDate(),
        date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600,
        swisseph.SE_GREG_CAL
    );
    return jd;
}

/**
 * Get Ayanamsa (Lahiri) for a given Julian Day
 */
export function getAyanamsa(julianDay: number): number {
    swisseph.swe_set_sid_mode(swisseph.SE_SIDM_LAHIRI, 0, 0);
    return swisseph.swe_get_ayanamsa_ut(julianDay);
}

/**
 * Get sidereal longitude of a planet
 */
export function getPlanetLongitude(julianDay: number, planet: Planet, ayanamsa: number): { longitude: number; isRetrograde: boolean; speed: number } {
    if (planet === Planet.Ketu) {
        const rahu = getPlanetLongitude(julianDay, Planet.Rahu, ayanamsa);
        return {
            longitude: (rahu.longitude + 180) % 360,
            isRetrograde: rahu.isRetrograde,
            speed: rahu.speed
        };
    }

    const result = swisseph.swe_calc_ut(
        julianDay,
        PLANET_MAPPING[planet],
        swisseph.SEFLG_SWIEPH | swisseph.SEFLG_SPEED // get position and speed
    );

    // Convert tropical to sidereal by subtracting ayanamsa
    let siderealObj = (result as any).longitude - ayanamsa;
    if (siderealObj < 0) siderealObj += 360;

    return {
        longitude: siderealObj,
        isRetrograde: (result as any).longitudeSpeed < 0,
        speed: (result as any).longitudeSpeed
    };
}

/**
 * Get ascendant (Lagna) sidereal longitude
 */
export function getAscendant(julianDay: number, lat: number, lon: number, ayanamsa: number): number {
    const result = swisseph.swe_houses(
        julianDay,
        lat,
        lon,
        'W' // Whole sign house system, but we only really need ARMC/Ascendant here
    );

    // result.ascendant is tropical, subtract ayanamsa
    let siderealAsc = (result as any).ascendant - ayanamsa;
    if (siderealAsc < 0) siderealAsc += 360;
    return siderealAsc;
}
