import { View, Text, StyleSheet, ScrollView, Platform, Pressable, useWindowDimensions } from "react-native";
import { useEffect, useState, useMemo } from "react";
import { useAuthStore } from "../../src/store/auth-store";
import { useChartStore } from "../../src/store/chart-store";
import NorthIndianChart from "../../src/components/chart/NorthIndianChart";
import SouthIndianChart from "../../src/components/chart/SouthIndianChart";
import { usePreferencesStore } from "../../src/store/preferences-store";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import SkeletonLoader from "../../src/components/ui/SkeletonLoader";
import EmptyState from "../../src/components/ui/EmptyState";
import { fetchDivisionalChart } from "../../src/engine/api-client";
import { planetInHouseText } from "../../src/content/en/planets-in-houses";
import { Chart, Planet, PlanetPosition } from "../../src/engine/types";

const DIVISIONALS = [
    { id: 1, label: 'D1 Rasi' },
    { id: 2, label: 'D2 Hora' },
    { id: 3, label: 'D3 Drekkana' },
    { id: 4, label: 'D4 Chaturthamsha' },
    { id: 7, label: 'D7 Saptamsha' },
    { id: 9, label: 'D9 Navamsa' },
    { id: 10, label: 'D10 Dashamsha' },
    { id: 12, label: 'D12 Dwadashamsha' },
    { id: 16, label: 'D16 Shodashamsa' },
    { id: 20, label: 'D20 Vimshamsha' },
    { id: 24, label: 'D24 Chaturvimshamsha' },
    { id: 27, label: 'D27 Saptavimshamsha' },
    { id: 30, label: 'D30 Trimshamsha' },
    { id: 40, label: 'D40 Khavedamsa' },
    { id: 45, label: 'D45 Akshavedamsa' },
    { id: 60, label: 'D60 Shashtiamsha' },
];

const SIGN_NAMES: Record<number, string> = {
    1: 'Aries', 2: 'Taurus', 3: 'Gemini', 4: 'Cancer',
    5: 'Leo', 6: 'Virgo', 7: 'Libra', 8: 'Scorpio',
    9: 'Sagittarius', 10: 'Capricorn', 11: 'Aquarius', 12: 'Pisces'
};

const PLANET_NAMES: Record<string, string> = {
    'Su': 'Sun', 'Mo': 'Moon', 'Ma': 'Mars', 'Me': 'Mercury',
    'Ju': 'Jupiter', 'Ve': 'Venus', 'Sa': 'Saturn', 'Ra': 'Rahu', 'Ke': 'Ketu'
};

const PLANET_ICONS: Record<string, { icon: string; bg: string; color: string }> = {
    'Su': { icon: '☉', bg: '#FFF8E1', color: '#8B7020' },
    'Mo': { icon: '☽', bg: '#F3ECFF', color: '#6B4FC0' },
    'Ma': { icon: '♂', bg: '#FDE8E8', color: '#C0392B' },
    'Me': { icon: '☿', bg: colors.light.accent.light, color: colors.light.accent.primary },
    'Ju': { icon: '♃', bg: '#FFF8E1', color: '#8B7020' },
    'Ve': { icon: '♀', bg: '#F3ECFF', color: '#6B4FC0' },
    'Sa': { icon: '♄', bg: '#F0EFEB', color: '#5F5F6B' },
    'Ra': { icon: '☊', bg: '#E8F0F3', color: '#2D6B7C' },
    'Ke': { icon: '☋', bg: colors.light.accent.warmLight, color: '#966B3B' },
};

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
    'exalted': { label: 'Exalted', bg: colors.light.accent.light, color: colors.light.accent.primary },
    'debilitated': { label: 'Debilitated', bg: colors.light.accent.warmLight, color: colors.light.accent.warm },
    'own': { label: 'Own Sign', bg: '#EEF2FF', color: '#4F5FC0' },
    'moolatrikona': { label: 'Mūlatrikoṇa', bg: '#FFF8E1', color: '#8B7020' },
};

const NAKSHATRA_NAMES: Record<number, string> = {
    1: 'Ashwini', 2: 'Bharani', 3: 'Krittika', 4: 'Rohini', 5: 'Mrigashira',
    6: 'Ardra', 7: 'Punarvasu', 8: 'Pushya', 9: 'Ashlesha', 10: 'Magha',
    11: 'P. Phalguni', 12: 'U. Phalguni', 13: 'Hasta', 14: 'Chitra', 15: 'Swati',
    16: 'Vishakha', 17: 'Anuradha', 18: 'Jyeshtha', 19: 'Mula', 20: 'P. Ashadha',
    21: 'U. Ashadha', 22: 'Shravana', 23: 'Dhanishta', 24: 'Shatabhisha',
    25: 'P. Bhadrapada', 26: 'U. Bhadrapada', 27: 'Revati'
};

export default function ChartScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 1000;
    const { chartStyle, showDegrees } = usePreferencesStore();
    const { currentChart: mainChart, isLoading: isMainLoading, error: mainError } = useChartStore();

    // Divisional state
    const [selectedDiv, setSelectedDiv] = useState<number>(1);
    const [divChart, setDivChart] = useState<Chart | null>(null);
    const [isDivLoading, setIsDivLoading] = useState(false);
    const [divError, setDivError] = useState<string | null>(null);

    // Dimensional state
    const [rotatedLagna, setRotatedLagna] = useState<number | null>(null);

    // Reset rotation when chart changes
    useEffect(() => {
        setRotatedLagna(null);
    }, [selectedDiv, mainChart]);

    // The active chart to display (potentially rotated)
    const displayChart = useMemo(() => {
        const base = selectedDiv === 1 ? mainChart : divChart;
        if (!base) return null;
        if (!rotatedLagna || rotatedLagna === base.lagnaSign) return base;

        // Rotate chart
        const newPlanets = base.planets.map(p => {
            let house = p.sign - rotatedLagna + 1;
            if (house <= 0) house += 12;
            return { ...p, house };
        });

        const newHouses = [];
        for (let i = 1; i <= 12; i++) {
            let sign = rotatedLagna + i - 1;
            if (sign > 12) sign -= 12;
            newHouses.push({
                house: i,
                sign,
                occupants: newPlanets.filter(p => p.house === i).map(p => p.planet)
            });
        }

        return {
            ...base,
            lagnaSign: rotatedLagna,
            planets: newPlanets,
            houses: newHouses
        };
    }, [selectedDiv, mainChart, divChart, rotatedLagna]);

    const isLoading = isMainLoading || isDivLoading;
    const error = selectedDiv === 1 ? mainError : divError;

    const { saveChart, savedCharts } = useAuthStore();

    const getKarakaAbbr = (planet: Planet) => {
        if (!mainChart?.karakas) return null;
        const entry = Object.entries(mainChart.karakas).find(([_, p]) => p === planet);
        if (!entry) return null;
        const name = entry[0];
        const mapping: Record<string, string> = {
            'Atmakaraka': 'AK', 'Amatyakaraka': 'AmK', 'Bhratrukaraka': 'BK',
            'Matrukaraka': 'MK', 'Putrakaraka': 'PK', 'Gnatikaraka': 'GK', 'Darakaraka': 'DK'
        };
        return mapping[name] || null;
    };

    const isSaved = useMemo(() => {
        if (!mainChart) return false;
        return savedCharts.some(s =>
            s.date === mainChart.birthData.date &&
            s.time === mainChart.birthData.time &&
            s.place.name === mainChart.birthData.place.name
        );
    }, [savedCharts, mainChart]);

    const handleSaveChart = () => {
        if (!mainChart || isSaved) return;
        saveChart({
            name: `${mainChart.birthData.place.name} Chart`,
            date: mainChart.birthData.date,
            time: mainChart.birthData.time,
            place: mainChart.birthData.place,
            notes: `Generated on ${new Date().toLocaleDateString()}`
        });
    };

    // Fetch divisional chart when selection changes
    useEffect(() => {
        if (selectedDiv === 1 || !mainChart) return;

        let mounted = true;
        setIsDivLoading(true);
        setDivError(null);

        fetchDivisionalChart(mainChart.birthData, selectedDiv)
            .then(res => {
                if (mounted) {
                    setDivChart(res);
                    setIsDivLoading(false);
                }
            })
            .catch(err => {
                if (mounted) {
                    setDivError(err.message || 'Failed to calculate divisional chart');
                    setIsDivLoading(false);
                }
            });

        return () => { mounted = false; };
    }, [selectedDiv, mainChart]);

    const ChartArea = () => (
        <View>
            {/* Divisional Chart Selector */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.divSelector} contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
                {DIVISIONALS.map(div => {
                    const isActive = selectedDiv === div.id;
                    return (
                        <Pressable
                            key={div.id}
                            onPress={() => setSelectedDiv(div.id)}
                            style={[styles.divPill, isActive && styles.divPillActive]}
                        >
                            <Text style={[styles.divPillText, isActive && styles.divPillTextActive]}>{div.label}</Text>
                        </Pressable>
                    );
                })}
            </ScrollView>

            {/* Chart + Metadata */}
            <GlassCard style={styles.chartCard}>
                {chartStyle === 'south' ? (
                    <SouthIndianChart chart={displayChart!} showDegrees={showDegrees} onSignClick={setRotatedLagna} />
                ) : (
                    <NorthIndianChart chart={displayChart!} showDegrees={showDegrees} onSignClick={setRotatedLagna} />
                )}
                <View style={styles.metaRow}>
                    <View style={[styles.metaChip, { backgroundColor: colors.light.accent.light }]}>
                        <Text style={styles.metaChipLabel}>ASCENDANT</Text>
                        <Text style={[styles.metaChipValue, { color: colors.light.accent.primary }]}>{SIGN_NAMES[displayChart!.lagnaSign]} {displayChart!.lagnaDegree?.toFixed(1)}°</Text>
                    </View>
                    <View style={[styles.metaChip, { backgroundColor: '#F3ECFF' }]}>
                        <Text style={styles.metaChipLabel}>AYANAMSA</Text>
                        <Text style={[styles.metaChipValue, { color: '#6B4FC0' }]}>{displayChart!.ayanamsa}</Text>
                    </View>
                </View>
            </GlassCard>
        </View>
    );

    const PlanetaryInfo = () => (
        <View>
            {/* Planetary Positions Table */}
            <View style={styles.sectionHeader}>
                <View style={styles.sectionDot} />
                <Text style={styles.sectionTitle}>Planetary Positions</Text>
            </View>
            <GlassCard style={styles.tableCard}>
                <View style={styles.tHead}>
                    <Text style={[styles.th, { flex: 1.3 }]}>PLANET</Text>
                    <Text style={styles.th}>SIGN</Text>
                    <Text style={styles.th}>DEGREE</Text>
                    <Text style={[styles.th, !isLargeScreen && { display: 'none' }]}>NAKSHATRA</Text>
                    <Text style={[styles.th, { flex: 0.8 }]}>STATUS</Text>
                    <Text style={[styles.th, { textAlign: 'right' }]}>KARAKA</Text>
                </View>
                {displayChart!.planets.map((p, i) => {
                    const st = STATUS_MAP[p.status];
                    const pIcon = PLANET_ICONS[p.planet];
                    const strengthPercent = p.status === 'exalted' ? 100 : p.status === 'moolatrikona' ? 85 : p.status === 'own' ? 75 : p.status === 'debilitated' ? 15 : 50;
                    const strengthColor = p.status === 'exalted' ? colors.light.accent.primary : p.status === 'debilitated' ? colors.light.accent.warm : '#AEAEB2';

                    return (
                        <View key={i} style={[styles.tr, i % 2 === 0 && styles.trAlt]}>
                            <View style={[styles.td, { flex: 1.3 }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                                    <View style={[styles.planetInline, { backgroundColor: pIcon?.bg }]}>
                                        <Text style={{ fontSize: 11, color: pIcon?.color }}>{pIcon?.icon}</Text>
                                    </View>
                                    <Text style={styles.tdText}>{PLANET_NAMES[p.planet]}</Text>
                                    {p.isRetrograde && <Text style={styles.retroBadge}>R</Text>}
                                </View>
                                <View style={styles.strengthTrack}>
                                    <View style={[styles.strengthFill, { width: `${strengthPercent}%`, backgroundColor: strengthColor }]} />
                                </View>
                            </View>
                            <Text style={[styles.td, styles.tdText]}>{SIGN_NAMES[p.sign]}</Text>
                            <Text style={[styles.td, styles.tdMono]}>{p.degree}°{p.minute}'</Text>
                            <Text style={[styles.td, styles.tdText, { fontSize: 11 }, !isLargeScreen && { display: 'none' }]}>{NAKSHATRA_NAMES[p.nakshatra]} P{p.pada}</Text>
                            <View style={[styles.td, { flex: 0.8 }]}>
                                {st ? (
                                    <Text style={[styles.statusPill, { backgroundColor: st.bg, color: st.color }]}>{st.label}</Text>
                                ) : (
                                    <Text style={styles.tdDash}>—</Text>
                                )}
                            </View>
                            <View style={[styles.td, { alignItems: 'flex-end' }]}>
                                {getKarakaAbbr(p.planet) ? (
                                    <Text style={styles.karakaBadge}>{getKarakaAbbr(p.planet)}</Text>
                                ) : (
                                    <Text style={styles.tdDash}>—</Text>
                                )}
                            </View>
                        </View>
                    );
                })}
            </GlassCard>

            {/* All Planet Interpretations */}
            <View style={styles.sectionHeader}>
                <View style={[styles.sectionDot, { backgroundColor: '#6B4FC0' }]} />
                <Text style={styles.sectionTitle}>Planetary Interpretations</Text>
            </View>
            {displayChart!.planets.map((p, idx) => {
                const text = planetInHouseText[p.planet]?.[p.house];
                if (!text) return null;
                const pIcon = PLANET_ICONS[p.planet];
                return (
                    <GlassCard key={`interp-${idx}`} style={[styles.interpCard, { borderLeftWidth: 3, borderLeftColor: pIcon?.color || colors.light.accent.primary }]}>
                        <View style={styles.interpHeader}>
                            <View style={[styles.interpAccent, { backgroundColor: pIcon?.bg }]}>
                                <Text style={{ fontSize: 16, color: pIcon?.color }}>{pIcon?.icon}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.interpTitle}>{PLANET_NAMES[p.planet]} in {SIGN_NAMES[p.sign]}</Text>
                                <Text style={styles.interpMeta}>House {p.house} · {NAKSHATRA_NAMES[p.nakshatra]}</Text>
                            </View>
                            {STATUS_MAP[p.status] && (
                                <Text style={[styles.interpBadge, { backgroundColor: STATUS_MAP[p.status].bg, color: STATUS_MAP[p.status].color }]}>
                                    {STATUS_MAP[p.status].label}
                                </Text>
                            )}
                        </View>
                        <Text style={styles.interpBody}>{text}</Text>
                    </GlassCard>
                );
            })}
        </View>
    );

    const AdvancedDiagnostics = () => {
        if (!displayChart?.shadbala) return null;

        const shadData = displayChart.shadbala.planets;
        const ashtData = displayChart.ashtakavarga;

        return (
            <View>
                {/* Shadbala Strengths */}
                <View style={styles.sectionHeader}>
                    <View style={[styles.sectionDot, { backgroundColor: '#FF6D00' }]} />
                    <Text style={styles.sectionTitle}>Shadbala Strengths (Rupas)</Text>
                </View>
                <GlassCard style={styles.advancedCard}>
                    {Object.entries(shadData).map(([pCode, data], i) => {
                        const pIcon = PLANET_ICONS[pCode as any];
                        const barWidth = Math.min((data.shadbalaPinda / 10) * 100, 100);
                        return (
                            <View key={`shad-${pCode}`} style={[styles.shadRow, i < Object.keys(shadData).length - 1 && styles.borderBottom]}>
                                <View style={[styles.planetCircle, { backgroundColor: pIcon?.bg }]}>
                                    <Text style={{ fontSize: 14, color: pIcon?.color }}>{pIcon?.icon}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.shadMeta}>
                                        <Text style={styles.shadLabel}>{PLANET_NAMES[pCode as any]}</Text>
                                        <Text style={styles.shadValue}>{data.shadbalaPinda} Rupas</Text>
                                    </View>
                                    <View style={styles.shadTrack}>
                                        <View style={[styles.shadFill, { width: `${barWidth}%`, backgroundColor: data.isStrong ? colors.light.accent.primary : '#E5E5EA' }]} />
                                    </View>
                                </View>
                                {data.isStrong && <Text style={styles.strongBadge}>STRONG</Text>}
                            </View>
                        );
                    })}
                </GlassCard>

                {/* Ashtakavarga SAV Grid */}
                {ashtData && (
                    <View>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionDot, { backgroundColor: '#1A73E8' }]} />
                            <Text style={styles.sectionTitle}>Sarvashtakavarga (SAV)</Text>
                        </View>
                        <GlassCard style={styles.savGrid}>
                            <View style={styles.gridRowAV}>
                                {ashtData.sarvashtakavarga.map((score: number, idx: number) => (
                                    <View key={`sav-${idx}`} style={styles.gridCellAV}>
                                        <Text style={styles.cellSignAV}>{SIGN_NAMES[idx + 1].substring(0, 3)}</Text>
                                        <View style={[styles.cellCircleAV, { backgroundColor: score >= 28 ? colors.light.accent.light : 'rgba(0,0,0,0.02)' }]}>
                                            <Text style={[styles.cellScoreAV, { color: score >= 28 ? colors.light.accent.primary : colors.light.text.secondary }]}>
                                                {score}
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </GlassCard>
                    </View>
                )}
                {/* Graha Drishti Aspects */}
                {displayChart.drishti && (
                    <View>
                        <View style={styles.sectionHeader}>
                            <View style={[styles.sectionDot, { backgroundColor: '#EA4335' }]} />
                            <Text style={styles.sectionTitle}>Graha Drishti (Special Aspects)</Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 8 }}>
                            {displayChart.drishti.aspects.map((asp: any, idx: number) => {
                                const pIcon = PLANET_ICONS[asp.from];
                                return (
                                    <GlassCard key={`asp-${idx}`} style={styles.aspectCard}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                            <View style={[styles.planetInline, { backgroundColor: pIcon?.bg, width: 20, height: 20 }]}>
                                                <Text style={{ fontSize: 10, color: pIcon?.color }}>{pIcon?.icon}</Text>
                                            </View>
                                            <Text style={styles.aspectTitle}>{PLANET_NAMES[asp.from]}</Text>
                                        </View>
                                        <Text style={styles.aspectTarget}>Aspects House {asp.toHouse}</Text>
                                        <Text style={styles.aspectSign}>{SIGN_NAMES[asp.toSign]}</Text>
                                        {asp.occupants.length > 0 && (
                                            <View style={styles.aspectOccupants}>
                                                {asp.occupants.map((occ: any, i: number) => (
                                                    <Text key={i} style={styles.occText}>{PLANET_ICONS[occ]?.icon}</Text>
                                                ))}
                                            </View>
                                        )}
                                    </GlassCard>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}
            </View>
        );
    };

    // Internal view state
    const [subTab, setSubTab] = useState<'basic' | 'shadbala' | 'ashtakavarga'>('basic');

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>◈</Text>
                        </View>
                        <Text style={styles.heroTitle}>Analysis</Text>
                        {displayChart && (
                            <Text style={styles.heroSub}>
                                {displayChart.birthData.place.name} · {displayChart.birthData.date}
                            </Text>
                        )}
                        {displayChart && !isLoading && (
                            <Pressable
                                style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
                                onPress={handleSaveChart}
                                disabled={isSaved}
                            >
                                <Text style={[styles.saveBtnText, isSaved && styles.saveBtnTextActive]}>
                                    {isSaved ? '✓ Saved' : '＋ Save Chart'}
                                </Text>
                            </Pressable>
                        )}
                    </View>
                </View>

                {/* Sub-Tab Selector */}
                <View style={styles.subTabContainer}>
                    {['basic', 'shadbala', 'ashtakavarga'].map((tab) => (
                        <Pressable
                            key={tab}
                            onPress={() => setSubTab(tab as any)}
                            style={[styles.subTab, subTab === tab && styles.subTabActive]}
                        >
                            <Text style={[styles.subTabText, subTab === tab && styles.subTabTextActive]}>
                                {tab.toUpperCase()}
                            </Text>
                        </Pressable>
                    ))}
                </View>

                {/* --- Loading Skeleton State --- */}
                {isLoading && (
                    <View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.divSelector} contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
                            {[1, 2, 3, 4, 5].map(i => <SkeletonLoader key={i} width={80} height={36} borderRadius={20} />)}
                        </ScrollView>
                        <GlassCard style={styles.chartCard}>
                            <SkeletonLoader width={320} height={320} borderRadius={16} />
                        </GlassCard>
                    </View>
                )}

                {error && (
                    <GlassCard><Text style={[styles.loadingText, { color: colors.light.semantic.malefic }]}>{error}</Text></GlassCard>
                )}

                {/* --- Empty State --- */}
                {!displayChart && !isLoading && !error && (
                    <EmptyState
                        icon="🪬"
                        title="Your Vedic Chart Awaits"
                        description="Enter your precise birth details to generate your comprehensive Vedic astrology chart, including planetary positions, divisional charts, and drishti aspects."
                    />
                )}

                {/* --- Loaded State --- */}
                {displayChart && !isLoading && (
                    <View>
                        {subTab === 'basic' && (
                            <>
                                <ChartArea />
                                <PlanetaryInfo />
                            </>
                        )}
                        {subTab === 'shadbala' && displayChart.shadbala && (
                            <ShadbalaSection shadData={displayChart.shadbala.planets} />
                        )}
                        {subTab === 'ashtakavarga' && displayChart.ashtakavarga && (
                            <AshtakavargaSection ashtData={displayChart.ashtakavarga} />
                        )}
                    </View>
                )}
            </ScrollView>
        </PremiumBackground>
    );
}

const ShadbalaSection = ({ shadData }: { shadData: any }) => (
    <View>
        <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: '#FF6D00' }]} />
            <Text style={styles.sectionTitle}>Shadbala Strengths</Text>
        </View>
        <Text style={styles.advancedIntro}>The Six-Fold Strength (Shadbala) measures the mathematical potency of each planet across 6 different dimensions: Positional, Directional, Temporal, Motional, Natural, and Aspectual.</Text>
        <GlassCard style={styles.advancedCard}>
            {Object.entries(shadData).map(([pCode, data]: [any, any], i) => {
                const pIcon = PLANET_ICONS[pCode];
                const barWidth = Math.min((data.shadbalaPinda / 10) * 100, 100);
                return (
                    <View key={`shad-${pCode}`} style={[styles.shadRow, i < Object.keys(shadData).length - 1 && styles.borderBottom]}>
                        <View style={[styles.planetCircle, { backgroundColor: pIcon?.bg }]}>
                            <Text style={{ fontSize: 14, color: pIcon?.color }}>{pIcon?.icon}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={styles.shadMeta}>
                                <Text style={styles.shadLabel}>{PLANET_NAMES[pCode]}</Text>
                                <Text style={styles.shadValue}>{data.shadbalaPinda} Rupas</Text>
                            </View>
                            <View style={styles.shadTrack}>
                                <View style={[styles.shadFill, { width: `${barWidth}%`, backgroundColor: data.isStrong ? colors.light.accent.primary : '#E5E5EA' }]} />
                            </View>
                        </View>
                        {data.isStrong && (
                            <View style={styles.strongBadgeWrap}>
                                <Text style={styles.strongBadge}>POTENT</Text>
                            </View>
                        )}
                    </View>
                );
            })}
        </GlassCard>
    </View>
);

const AshtakavargaSection = ({ ashtData }: { ashtData: any }) => (
    <View>
        <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: '#1A73E8' }]} />
            <Text style={styles.sectionTitle}>Sarvashtakavarga (SAV)</Text>
        </View>
        <Text style={styles.advancedIntro}>SAV represents the combined benefic points cast by all 7 planets. Signs with 28+ points are generally auspicious, while 30+ indicate significant vitality and positive support.</Text>
        <GlassCard style={styles.savGrid}>
            <View style={styles.gridRowAV}>
                {ashtData.sarvashtakavarga.map((score: number, idx: number) => (
                    <View key={`sav-${idx}`} style={styles.gridCellAV}>
                        <Text style={styles.cellSignAV}>{SIGN_NAMES[idx + 1].substring(0, 3)}</Text>
                        <View style={[styles.cellCircleAV, {
                            backgroundColor: score >= 28 ? colors.light.accent.light : 'rgba(0,0,0,0.02)',
                            borderColor: score >= 30 ? colors.light.accent.primary : 'rgba(0,0,0,0.05)'
                        }]}>
                            <Text style={[styles.cellScoreAV, { color: score >= 28 ? colors.light.accent.primary : colors.light.text.secondary }]}>
                                {score}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>
        </GlassCard>

        <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: '#6B4FC0' }]} />
            <Text style={styles.sectionTitle}>Planetary Points (BAV)</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {Object.entries(ashtData.planets).map(([pCode, scores]: [any, any]) => (
                <GlassCard key={`bav-${pCode}`} style={styles.bavCard}>
                    <View style={styles.bavHeader}>
                        <Text style={[styles.bavIcon, { color: PLANET_ICONS[pCode]?.color }]}>{PLANET_ICONS[pCode]?.icon}</Text>
                        <Text style={styles.bavTitle}>{PLANET_NAMES[pCode]}</Text>
                    </View>
                    <View style={styles.bavGrid}>
                        {scores.map((s: number, i: number) => (
                            <View key={i} style={styles.bavPoint}>
                                <Text style={styles.bavSign}>{SIGN_NAMES[i + 1].substring(0, 2)}</Text>
                                <Text style={[styles.bavScore, s >= 5 && { color: colors.light.accent.primary }]}>{s}</Text>
                            </View>
                        ))}
                    </View>
                </GlassCard>
            ))}
        </ScrollView>
    </View>
);

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 20, paddingBottom: 56, maxWidth: 700, width: '100%', alignSelf: 'center' },

    // --- Sub-Tabs ---
    subTabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 16, padding: 6, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
    subTab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12 },
    subTabActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
    subTabText: { fontSize: 13, fontWeight: '700', color: '#AEAEB2', letterSpacing: 0.5 },
    subTabTextActive: { color: colors.light.accent.primary },
    advancedIntro: { fontSize: 14, color: '#6E6E73', lineHeight: 22, marginBottom: 16 },
    strongBadgeWrap: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#EFFFF4', borderRadius: 8 },
    bavCard: { minWidth: 140, padding: 16, borderRadius: 20, marginRight: 0 },
    bavHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
    bavIcon: { fontSize: 20 },
    bavTitle: { fontSize: 15, fontWeight: '700', color: '#1D1D1F' },
    bavGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    bavPoint: { width: '22%', alignItems: 'center', gap: 4, marginBottom: 8 },
    bavSign: { fontSize: 10, fontWeight: '700', color: '#AEAEB2' },
    bavScore: { fontSize: 14, fontWeight: '600', color: colors.light.text.secondary },

    // ─── Hero Header ───
    heroCard: {
        borderRadius: 28,
        overflow: 'hidden',
        marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 4px 24px rgba(26, 115, 232, 0.12), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : {
            shadowColor: '#1A73E8',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.15,
            shadowRadius: 20,
            elevation: 8,
        }),
    },
    heroGradient: {
        paddingVertical: 44,
        paddingHorizontal: 32,
        alignItems: 'center',
        backgroundColor: '#1A3A5C',
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(135deg, #0D1B2A 0%, #1B3A5C 35%, #2D5F8B 70%, #4A90D9 100%)',
        } as any : {}),
    },
    heroIconRing: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 18,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    heroIcon: {
        fontSize: 28,
        color: '#FFFFFF',
    },
    heroTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 36,
        color: '#FFFFFF',
        fontWeight: '400',
        marginBottom: 8,
        textAlign: 'center',
    },
    saveBtn: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 9999,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.30)',
        ...(Platform.OS === 'web' ? {
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            backdropFilter: 'blur(10px)',
        } as any : {}),
    },
    saveBtnActive: {
        backgroundColor: '#FFFFFF',
        borderColor: '#FFFFFF',
    },
    saveBtnTextActive: {
        color: '#1A3A5C',
    },
    saveBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
    heroSub: { fontSize: 15, color: 'rgba(255, 255, 255, 0.65)', fontWeight: '400', marginBottom: 16, textAlign: 'center' },
    loadingText: { fontSize: 14, color: '#6E6E73', textAlign: 'center', paddingVertical: 32 },
    chartCard: {
        alignItems: 'center',
        padding: 24,
        borderRadius: 24,
    },
    metaRow: { flexDirection: 'row', gap: 10, marginTop: 20, width: '100%' },
    metaChip: {
        flex: 1,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 14,
        alignItems: 'center',
        gap: 4,
        ...(Platform.OS === 'web' ? {
            backdropFilter: 'blur(10px)',
        } as any : {}),
    },
    metaChipLabel: { fontSize: 9, letterSpacing: 1.5, fontWeight: '700', color: '#AEAEB2', textTransform: 'uppercase' as any },
    metaChipValue: { fontSize: 14, fontWeight: '700' },
    divSelector: { marginBottom: 20, flexGrow: 0 },
    divPill: {
        paddingHorizontal: 18, paddingVertical: 10,
        borderRadius: 9999,
        backgroundColor: 'rgba(255,255,255,0.6)',
        borderWidth: 1.5, borderColor: 'rgba(0, 0, 0, 0.06)',
        ...(Platform.OS === 'web' ? {
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
            backdropFilter: 'blur(10px)',
        } as any : {}),
    },
    divPillActive: {
        backgroundColor: '#1A73E8',
        borderColor: '#1A73E8',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 2px 8px rgba(26, 115, 232, 0.25)',
        } as any : {}),
    },
    divPillText: { fontSize: 13, fontWeight: '600', color: '#6E6E73' },
    divPillTextActive: { color: '#FFFFFF' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, marginBottom: 12 },
    sectionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1A73E8' },
    sectionTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 22, color: '#1D1D1F', fontWeight: '400',
    },
    tableCard: { padding: 0, overflow: 'hidden', borderRadius: 20 },
    tHead: {
        flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.02)',
        borderBottomWidth: 1, borderColor: 'rgba(0, 0, 0, 0.06)',
    },
    th: { flex: 1, fontSize: 10, letterSpacing: 1.2, color: '#AEAEB2', fontWeight: '700', textTransform: 'uppercase' as any },
    tr: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 12, paddingHorizontal: 16,
        borderBottomWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)',
    },
    trAlt: { backgroundColor: 'rgba(0, 0, 0, 0.015)' },
    td: { flex: 1 },
    tdText: { fontSize: 13, color: '#1D1D1F', fontWeight: '500' },
    tdMono: { fontSize: 12, color: '#6E6E73', fontVariant: ['tabular-nums'], fontWeight: '500' },
    tdDash: { fontSize: 12, color: '#AEAEB2' },
    karakaBadge: {
        fontSize: 9, fontWeight: '800',
        color: '#6B4FC0',
        backgroundColor: 'rgba(107, 79, 192, 0.10)',
        paddingHorizontal: 6, paddingVertical: 2,
        borderRadius: 4, overflow: 'hidden',
    },
    planetInline: { width: 24, height: 24, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
    strengthTrack: { width: '80%', height: 3, backgroundColor: 'rgba(0, 0, 0, 0.05)', borderRadius: 2, marginTop: 4 },
    strengthFill: { height: '100%', borderRadius: 2 },
    retroBadge: {
        fontSize: 9, fontWeight: '800',
        color: '#FF6B35',
        backgroundColor: 'rgba(255, 107, 53, 0.10)',
        paddingHorizontal: 5, paddingVertical: 2,
        borderRadius: 4, overflow: 'hidden',
    },
    statusPill: {
        fontSize: 10, fontWeight: '700',
        paddingHorizontal: 8, paddingVertical: 3,
        borderRadius: 6, overflow: 'hidden',
        alignSelf: 'flex-start',
    },
    interpCard: { marginBottom: 12, borderRadius: 20, padding: 22 },
    interpHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
    interpAccent: {
        width: 40, height: 40, borderRadius: 12,
        justifyContent: 'center', alignItems: 'center',
    },
    interpTitle: { fontSize: 15, fontWeight: '700', color: '#1D1D1F' },
    interpMeta: { fontSize: 12, color: '#AEAEB2', fontWeight: '500' },
    interpBadge: {
        fontSize: 10, fontWeight: '700',
        paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 6, overflow: 'hidden',
    },
    interpBody: { fontSize: 14, color: '#6E6E73', lineHeight: 22, paddingLeft: 54, fontWeight: '400' },

    // --- Advanced Diagnostics ---
    advancedCard: { padding: 0, overflow: 'hidden', marginBottom: 20 },
    shadRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
    borderBottom: { borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
    planetCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    shadMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 },
    shadLabel: { fontSize: 13, fontWeight: '700', color: '#1D1D1F' },
    shadValue: { fontSize: 12, color: '#AEAEB2', fontWeight: '600' },
    shadTrack: { height: 6, backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: 3, overflow: 'hidden' },
    shadFill: { height: '100%', borderRadius: 3 },
    strongBadge: { fontSize: 9, fontWeight: '800', color: '#34C759', backgroundColor: '#EFFFF4', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },

    savGrid: { padding: 12, marginBottom: 20 },
    gridRowAV: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
    gridCellAV: { alignItems: 'center', gap: 6, width: 60, marginBottom: 8 },
    cellSignAV: { fontSize: 10, fontWeight: '700', color: '#AEAEB2', textTransform: 'uppercase' },
    cellCircleAV: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
    cellScoreAV: { fontSize: 14, fontWeight: '700' },

    aspectCard: { width: 150, padding: 14, borderRadius: 18 },
    aspectTitle: { fontSize: 13, fontWeight: '700', color: '#1D1D1F' },
    aspectTarget: { fontSize: 11, color: colors.light.accent.primary, fontWeight: '600', marginBottom: 2 },
    aspectSign: { fontSize: 10, color: '#AEAEB2', fontWeight: '500' },
    aspectOccupants: { flexDirection: 'row', gap: 4, marginTop: 8, borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.04)', paddingTop: 8 },
    occText: { fontSize: 12 },
});

