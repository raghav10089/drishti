import { DateTime } from 'luxon';
import swisseph from 'swisseph';
import { getJulianDay } from './ephemeris';

export interface PanchangData {
    date: Date;
    dayName: string;
    tithi: {
        name: string;
        index: number;
        percent: number;
        isShukla: boolean;
        moonPhase: string;
    };
    nakshatra: {
        name: string;
        index: number;
        percent: number;
        ruler: string;
    };
    yoga: { name: string; index: number };
    karana: { name: string; index: number };
    sunrise: string;
    sunset: string;
    abhijitMuhurta: string;
    rahukaal: string;
}

const NAKSHATRA_RULERS = [
    'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
    'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
    'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'
];

export function calculatePanchang(date: Date, lat: number, lon: number, timezone: string): PanchangData {
    const dt = DateTime.fromJSDate(date).setZone(timezone);
    const jd = getJulianDay(date);

    // Vara (Day of week)
    const varas = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const varaShort = varas[dt.weekday === 7 ? 0 : dt.weekday];

    // Get Sun and Moon position
    swisseph.swe_set_sid_mode(swisseph.SE_SIDM_LAHIRI, 0, 0);
    const sunPos = swisseph.swe_calc_ut(jd, swisseph.SE_SUN, swisseph.SEFLG_SWIEPH);
    const moonPos = swisseph.swe_calc_ut(jd, swisseph.SE_MOON, swisseph.SEFLG_SWIEPH);
    const ayanamsa = swisseph.swe_get_ayanamsa_ut(jd);

    const sunLong = (sunPos as any).longitude;
    const moonLong = (moonPos as any).longitude;
    const moonSidereal = (moonLong - ayanamsa + 360) % 360;

    // Tithi
    let tithiAngle = (moonLong - sunLong + 360) % 360;
    const tithiIndex = Math.floor(tithiAngle / 12) + 1;
    const tithiPercent = (tithiAngle % 12) / 12;
    const isShukla = tithiIndex <= 15;

    // Moon Phase calculation
    let moonPhase = "Waxing";
    if (tithiIndex === 1) moonPhase = "New Moon (Amavasya)";
    else if (tithiIndex === 15) moonPhase = "Full Moon (Purnima)";
    else if (tithiIndex > 15) moonPhase = "Waning (Krishna Paksha)";
    else moonPhase = "Waxing (Shukla Paksha)";

    // Nakshatra
    const nakshatraIndex = Math.floor(moonSidereal / (360 / 27)) + 1;
    const nakPercent = (moonSidereal % (360 / 27)) / (360 / 27);

    // Yoga (Panchang) = (Sun + Moon) / 13°20'
    let yogaAngle = (sunLong + moonLong) % 360;
    const yogaIndex = Math.floor(yogaAngle / (360 / 27)) + 1;

    // Karana = half of tithi (start after 1st half of 1st tithi)
    const karanaIndex = Math.floor(tithiAngle / 6) + 1;

    const tithiNames = [
        "Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami",
        "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
        "Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami",
        "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya"
    ];

    const nakshatraNames = [
        "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu",
        "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta",
        "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha",
        "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
        "Uttara Bhadrapada", "Revati"
    ];

    const yogaNames = [
        "Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma",
        "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra",
        "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha",
        "Shukla", "Brahma", "Indra", "Vaidhriti"
    ];

    const karanaNames = [
        "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti",
        "Shakuni", "Chatushpada", "Naga", "Kintughna"
    ];

    // Placeholder for sunset/sunrise - in production these would use swe_rise_trans
    const sunrise = "06:15 AM";
    const sunset = "06:42 PM";
    const rahukaal = "01:30 PM - 03:00 PM"; // Simplified
    const abhijit = "11:45 AM - 12:30 PM";

    return {
        date,
        dayName: varaShort,
        sunrise,
        sunset,
        abhijitMuhurta: abhijit,
        rahukaal,
        tithi: {
            name: tithiNames[tithiIndex - 1],
            index: tithiIndex,
            percent: tithiPercent,
            isShukla,
            moonPhase
        },
        nakshatra: {
            name: nakshatraNames[nakshatraIndex - 1],
            index: nakshatraIndex,
            percent: nakPercent,
            ruler: NAKSHATRA_RULERS[nakshatraIndex - 1]
        },
        yoga: { name: yogaNames[yogaIndex - 1], index: yogaIndex },
        karana: { name: karanaNames[(karanaIndex - 1) % 11], index: karanaIndex }
    };
}
