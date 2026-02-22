import { Planet, PlanetPosition, YogaResult, Sign, PlanetaryStatus } from './types';

/**
 * Calculates Yogas (special combinations) present in the chart.
 */
export function calculateYogas(planets: PlanetPosition[], lagnaSign: number): YogaResult[] {
    const yogas: YogaResult[] = [];

    const getPlanet = (p: Planet) => planets.find(pos => pos.planet === p);
    const sun = getPlanet(Planet.Sun);
    const moon = getPlanet(Planet.Moon);
    const mars = getPlanet(Planet.Mars);
    const mercury = getPlanet(Planet.Mercury);
    const jupiter = getPlanet(Planet.Jupiter);
    const venus = getPlanet(Planet.Venus);
    const saturn = getPlanet(Planet.Saturn);

    if (!moon || !jupiter || !sun || !mercury || !mars || !venus || !saturn) return [];

    // 1. Gaja Kesari Yoga (Jupiter in 1, 4, 7, 10 from Moon)
    const distFromMoon = (jupiter.house - moon.house + 12) % 12 || 12;
    if ([1, 4, 7, 10].includes(distFromMoon)) {
        yogas.push({
            name: 'Gaja Kesari Yoga',
            level: 'positive',
            description: 'Jupiter is in a Kendra from the Moon. Granting wisdom, wealth, and lasting reputation.',
            planets: [Planet.Moon, Planet.Jupiter]
        });
    }

    // 2. Budha Aditya Yoga (Sun and Mercury together)
    if (sun.sign === mercury.sign) {
        yogas.push({
            name: 'Budha Aditya Yoga',
            level: 'positive',
            description: 'Sun and Mercury are in the same sign. Enhances intelligence, analytical skills, and communication.',
            planets: [Planet.Sun, Planet.Mercury]
        });
    }

    // 3. Lakshmi Yoga (9th Lord in Kendra and Lagna Lord strong - Simplified)
    // We'll check if Venus or Jupiter are in Kendra and strong for now as a placeholder for prosperity
    if ([1, 4, 7, 10].includes(venus.house) && (venus.status === PlanetaryStatus.Exalted || venus.status === PlanetaryStatus.OwnSign)) {
        yogas.push({
            name: 'Malavya Yoga',
            level: 'positive',
            description: 'Venus is exalted or in own sign in a Kendra. One of the Pancha Mahapurusha Yogas giving luxury, beauty, and grace.',
            planets: [Planet.Venus]
        });
    }

    if ([1, 4, 7, 10].includes(jupiter.house) && (jupiter.status === PlanetaryStatus.Exalted || jupiter.status === PlanetaryStatus.OwnSign)) {
        yogas.push({
            name: 'Hamsa Yoga',
            level: 'positive',
            description: 'Jupiter is exalted or in own sign in a Kendra. Bestows nobility, wisdom, and high status.',
            planets: [Planet.Jupiter]
        });
    }

    if ([1, 4, 7, 10].includes(mars.house) && (mars.status === PlanetaryStatus.Exalted || mars.status === PlanetaryStatus.OwnSign)) {
        yogas.push({
            name: 'Ruchaka Yoga',
            level: 'positive',
            description: 'Mars in Kendra in own/exaltation sign. Bestows courage, leadership, and physical strength.',
            planets: [Planet.Mars]
        });
    }

    if ([1, 4, 7, 10].includes(saturn.house) && (saturn.status === PlanetaryStatus.Exalted || saturn.status === PlanetaryStatus.OwnSign)) {
        yogas.push({
            name: 'Sasa Yoga',
            level: 'positive',
            description: 'Saturn in Kendra in own/exaltation sign. Indicates longevity, political power, and deep discipline.',
            planets: [Planet.Saturn]
        });
    }

    // 4. Chandra-Mangala Yoga (Moon and Mars together)
    if (moon.sign === mars.sign) {
        yogas.push({
            name: 'Chandra Mangala Yoga',
            level: 'positive',
            description: 'Moon and Mars in the same sign. Focuses financial acumen and energetic determination, though can be impulsive.',
            planets: [Planet.Moon, Planet.Mars]
        });
    }

    return yogas;
}
