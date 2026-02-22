import { DateTime } from 'luxon';
import {
    getJulianDay,
    getAyanamsa,
    getPlanetLongitude,
    getAscendant
} from './ephemeris';
import { calculateShadbala } from './shadbala';
import { calculateAshtakavarga } from './ashtakavarga';
import { calculateDrishti } from './drishti';
import { calculateYogas } from './yoga';
import { BirthData, Chart, Planet, PlanetPosition, HouseData, Sign, PlanetaryStatus, Nakshatra } from './types';

// Constants for lookup
const PLANET_LIST = [
    Planet.Sun, Planet.Moon, Planet.Mars, Planet.Mercury,
    Planet.Jupiter, Planet.Venus, Planet.Saturn, Planet.Rahu, Planet.Ketu
];

// Vedic planetary dignity rules
const EXALTATION: Partial<Record<Planet, Sign>> = {
    [Planet.Sun]: Sign.Aries, [Planet.Moon]: Sign.Taurus, [Planet.Mars]: Sign.Capricorn,
    [Planet.Mercury]: Sign.Virgo, [Planet.Jupiter]: Sign.Cancer, [Planet.Venus]: Sign.Pisces,
    [Planet.Saturn]: Sign.Libra,
};
const DEBILITATION: Partial<Record<Planet, Sign>> = {
    [Planet.Sun]: Sign.Libra, [Planet.Moon]: Sign.Scorpio, [Planet.Mars]: Sign.Cancer,
    [Planet.Mercury]: Sign.Pisces, [Planet.Jupiter]: Sign.Capricorn, [Planet.Venus]: Sign.Virgo,
    [Planet.Saturn]: Sign.Aries,
};
const OWN_SIGNS: Partial<Record<Planet, Sign[]>> = {
    [Planet.Sun]: [Sign.Leo], [Planet.Moon]: [Sign.Cancer],
    [Planet.Mars]: [Sign.Aries, Sign.Scorpio], [Planet.Mercury]: [Sign.Gemini, Sign.Virgo],
    [Planet.Jupiter]: [Sign.Sagittarius, Sign.Pisces], [Planet.Venus]: [Sign.Taurus, Sign.Libra],
    [Planet.Saturn]: [Sign.Capricorn, Sign.Aquarius],
};
const MOOLATRIKONA: Partial<Record<Planet, Sign>> = {
    [Planet.Sun]: Sign.Leo, [Planet.Moon]: Sign.Taurus, [Planet.Mars]: Sign.Aries,
    [Planet.Mercury]: Sign.Virgo, [Planet.Jupiter]: Sign.Sagittarius, [Planet.Venus]: Sign.Libra,
    [Planet.Saturn]: Sign.Aquarius,
};

function getPlanetaryDignity(planet: Planet, sign: number): PlanetaryStatus {
    if (planet === Planet.Rahu || planet === Planet.Ketu) return PlanetaryStatus.Neutral;
    if (EXALTATION[planet] === sign) return PlanetaryStatus.Exalted;
    if (DEBILITATION[planet] === sign) return PlanetaryStatus.Debilitated;
    if (MOOLATRIKONA[planet] === sign) return PlanetaryStatus.Moolatrikona;
    if (OWN_SIGNS[planet]?.includes(sign)) return PlanetaryStatus.OwnSign;
    return PlanetaryStatus.Neutral;
}

export function calculateChart(birthData: BirthData): Chart {
    const dt = DateTime.fromISO(`${birthData.date}T${birthData.time}`, {
        zone: birthData.place.timezone
    });

    if (!dt.isValid) {
        throw new Error('Invalid birth data or timezone provided');
    }

    const utcDate = dt.toJSDate();
    const jd = getJulianDay(utcDate);
    const ayanamsa = getAyanamsa(jd);

    // Calculate Ascendant (Lagna)
    const lagnaLongitude = getAscendant(jd, birthData.place.latitude, birthData.place.longitude, ayanamsa);
    const lagnaSign = Math.floor(lagnaLongitude / 30) + 1;
    const lagnaDegree = lagnaLongitude % 30;

    // Calculate Planets
    const planets: PlanetPosition[] = PLANET_LIST.map((p) => {
        const { longitude, isRetrograde, speed } = getPlanetLongitude(jd, p, ayanamsa);
        const signIndex = Math.floor(longitude / 30) + 1;
        const degreeInSign = longitude % 30;
        const minute = (degreeInSign - Math.floor(degreeInSign)) * 60;

        const totalMinutes = longitude * 60;
        const nakshatraIndex = Math.floor(totalMinutes / 800) + 1;
        const remainder = totalMinutes % 800;
        const pada = Math.floor(remainder / 200) + 1 as 1 | 2 | 3 | 4;

        let house = signIndex - lagnaSign + 1;
        if (house <= 0) house += 12;

        return {
            planet: p,
            longitude,
            sign: signIndex,
            degree: Math.floor(degreeInSign),
            minute: Math.floor(minute),
            nakshatra: nakshatraIndex,
            pada,
            house,
            status: getPlanetaryDignity(p, signIndex),
            isRetrograde,
            isCombust: false,
            speed
        };
    });

    // Calculate houses
    const houses: HouseData[] = [];
    for (let i = 1; i <= 12; i++) {
        let sign = lagnaSign + i - 1;
        if (sign > 12) sign -= 12;
        houses.push({
            house: i,
            sign,
            occupants: planets.filter(p => p.house === i).map(p => p.planet)
        });
    }

    const chart: Chart = {
        birthData,
        lagnaSign,
        lagnaDegree,
        planets,
        houses,
        ayanamsa: 'Lahiri',
        ayanamsaValue: ayanamsa,
    };

    // Advanced Calculations
    chart.shadbala = calculateShadbala(chart);
    chart.ashtakavarga = calculateAshtakavarga(chart);

    // Jaimini Karakas (Exclude Rahu/Ketu for 7-karaka system)
    const karakaPlanets = planets
        .filter(p => p.planet !== Planet.Rahu && p.planet !== Planet.Ketu)
        .sort((a, b) => (b.degree + b.minute / 60) - (a.degree + a.minute / 60));

    const KARAKA_NAMES = ['Atmakaraka', 'Amatyakaraka', 'Bhratrukaraka', 'Matrukaraka', 'Putrakaraka', 'Gnatikaraka', 'Darakaraka'];
    chart.karakas = {};
    KARAKA_NAMES.forEach((name, idx) => {
        if (karakaPlanets[idx]) chart.karakas![name] = karakaPlanets[idx].planet;
    });

    chart.drishti = calculateDrishti(chart);
    chart.yogas = calculateYogas(planets, lagnaSign);

    return chart;
}
