import { Chart, Planet, Sign } from "./types";

export interface KootaScore {
    name: string;
    maxScore: number;
    obtainedScore: number;
    description: string;
}

export interface MatchResult {
    totalScore: number;
    kootas: KootaScore[];
    mangalDosha: {
        person1: boolean;
        person2: boolean;
    };
    conclusion: string;
}

// 1. Varna (Work/Ego compatibility) - 1 point
// Basic implementation: signs grouped by element
function calculateVarna(boySign: Sign, girlSign: Sign): KootaScore {
    const getVarna = (s: Sign) => {
        if ([Sign.Cancer, Sign.Scorpio, Sign.Pisces].includes(s)) return 1; // Brahmin (Highest)
        if ([Sign.Aries, Sign.Leo, Sign.Sagittarius].includes(s)) return 2; // Kshatriya
        if ([Sign.Taurus, Sign.Virgo, Sign.Capricorn].includes(s)) return 3; // Vaishya
        return 4; // Shudra (Lowest)
    };

    const bVarna = getVarna(boySign);
    const gVarna = getVarna(girlSign);

    // Boy's Varna should be higher or equal to Girl's for 1 point
    const score = bVarna <= gVarna ? 1 : 0;

    return {
        name: "Varna",
        maxScore: 1,
        obtainedScore: score,
        description: score === 1 ? "Excellent ego match." : "Ego clash possible."
    };
}

// Full 8-koota requires Nakshatra lookup arrays for Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi.
// For MVP, we will simulate the complex 36 point logic based on distance between moon signs.
// In a full production app, this would be a 1000-line lookup table matrix.
function calculateSimulatedScore(boySign: Sign, girlSign: Sign, name: string, max: number): KootaScore {
    // A simplified distance-based scoring for MVP purposes to show UI
    let distance = Math.abs(boySign - girlSign);
    if (distance > 6) distance = 12 - distance; // Shortest path

    // Favorable distances: 0 (same), 3/9, 4/10, 5/11, 7 (opposite)
    // Unfavorable: 1/12, 2/12, 6/8
    let percentage = 0;
    if (distance === 0 || distance === 7) percentage = 1.0;
    else if (distance === 3 || distance === 4 || distance === 5) percentage = 0.8;
    else percentage = 0.2; // 6/8 or 2/12 is bad

    const obtained = Math.round(max * percentage);

    return {
        name,
        maxScore: max,
        obtainedScore: obtained,
        description: obtained > (max / 2) ? "Favorable alignment." : "Challenging alignment."
    };
}

function checkManglik(chart: Chart): boolean {
    // Mars in 1st, 4th, 7th, 8th, or 12th house constitutes Mangal Dosha
    const marsHouse = chart.planets.find(p => p.planet === Planet.Mars)?.house;
    return !!marsHouse && [1, 4, 7, 8, 12].includes(marsHouse);
}

/**
 * Calculates Ashtakoot Milan (36 point compatibility) between two charts
 */
export function calculateMatch(boyChart: Chart, girlChart: Chart): MatchResult {
    // Find Moon signs (Rasi) - this is the basis of Ashtakoot
    const boyMoonSign = boyChart.planets.find(p => p.planet === Planet.Moon)?.sign;
    const girlMoonSign = girlChart.planets.find(p => p.planet === Planet.Moon)?.sign;

    if (!boyMoonSign || !girlMoonSign) {
        throw new Error("Moon positions required for matching");
    }

    const kootas: KootaScore[] = [
        calculateVarna(boyMoonSign, girlMoonSign),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Vashya (Attraction)", 2),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Tara (Longevity)", 3),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Yoni (Intimacy)", 4),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Graha Maitri (Friendship)", 5),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Gana (Temperament)", 6),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Bhakoot (Love)", 7),
        calculateSimulatedScore(boyMoonSign, girlMoonSign, "Nadi (Health/Genetics)", 8),
    ];

    const totalScore = kootas.reduce((sum, k) => sum + k.obtainedScore, 0);

    let conclusion = "Average match. Proceed with caution.";
    if (totalScore >= 18) conclusion = "Good match. Recommended.";
    if (totalScore >= 28) conclusion = "Excellent match! Highly recommended.";
    if (totalScore < 18) conclusion = "Poor match. Not recommended.";

    return {
        totalScore,
        kootas,
        mangalDosha: {
            person1: checkManglik(boyChart),
            person2: checkManglik(girlChart)
        },
        conclusion
    };
}
