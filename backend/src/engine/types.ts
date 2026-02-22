export enum Planet {
    Sun = 'Su',
    Moon = 'Mo',
    Mars = 'Ma',
    Mercury = 'Me',
    Jupiter = 'Ju',
    Venus = 'Ve',
    Saturn = 'Sa',
    Rahu = 'Ra',
    Ketu = 'Ke',
}

export enum Sign {
    Aries = 1,
    Taurus,
    Gemini,
    Cancer,
    Leo,
    Virgo,
    Libra,
    Scorpio,
    Sagittarius,
    Capricorn,
    Aquarius,
    Pisces,
}

export enum Nakshatra {
    Ashwini = 1, Bharani, Krittika, Rohini, Mrigashira,
    Ardra, Punarvasu, Pushya, Ashlesha, Magha,
    PurvaPhalguni, UttaraPhalguni, Hasta, Chitra, Swati,
    Vishakha, Anuradha, Jyeshtha, Mula, PurvaAshadha,
    UttaraAshadha, Shravana, Dhanishta, Shatabhisha,
    PurvaBhadrapada, UttaraBhadrapada, Revati
}

export enum PlanetaryStatus {
    Exalted = 'exalted',
    Debilitated = 'debilitated',
    OwnSign = 'own',
    Moolatrikona = 'moolatrikona',
    Neutral = 'neutral',
}

export interface BirthData {
    date: string; // ISO Date YYYY-MM-DD
    time: string; // HH:mm
    timeUnknown: boolean;
    place: {
        name: string;
        latitude: number;
        longitude: number;
        timezone: string;
    };
}

export interface PlanetPosition {
    planet: Planet;
    longitude: number; // sidereal
    sign: Sign;
    degree: number;
    minute: number;
    nakshatra: Nakshatra;
    pada: 1 | 2 | 3 | 4;
    house: number;
    status: PlanetaryStatus;
    isRetrograde: boolean;
    isCombust: boolean;
    speed: number;
}

export interface HouseData {
    house: number;
    sign: Sign;
    occupants: Planet[];
}

export interface Chart {
    birthData: BirthData;
    lagnaSign: Sign;
    lagnaDegree: number;
    planets: PlanetPosition[];
    houses: HouseData[];
    ayanamsa: string;
    ayanamsaValue: number;
    shadbala?: ShadbalaResult;
    ashtakavarga?: AshtakavargaResult;
    karakas?: Record<string, Planet>;
    drishti?: DrishtiResult;
    yogas?: YogaResult[];
}

export interface YogaResult {
    name: string;
    level: 'positive' | 'negative' | 'neutral';
    description: string;
    planets?: Planet[];
}

export interface DrishtiResult {
    aspects: {
        from: Planet;
        toHouse: number;
        toSign: number;
        occupants: Planet[];
    }[];
}

export interface ShadbalaResult {
    planets: Record<Planet, {
        sthana: number;
        dig: number;
        kala: number;
        cheshta: number;
        naisargika: number;
        drik: number;
        total: number;
        shadbalaPinda: number; // Final in Rupas
        isStrong: boolean;
    }>;
}

export interface AshtakavargaResult {
    planets: Record<Planet, number[]>; // Array of 12 scores per planet
    sarvashtakavarga: number[]; // Summed score per sign (1-12)
}
