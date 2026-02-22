import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Platform, useWindowDimensions } from "react-native";
import { useState, useMemo } from "react";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import SkeletonLoader from "../../src/components/ui/SkeletonLoader";
import { fetchMatch } from "../../src/engine/api-client";
import { BirthData } from "../../src/engine/types";
import { CITIES, CityEntry } from "../../src/data/cities";

function CitySearch({ label, accent, bg, selectedCity, onSelect }: {
    label: string; accent: string; bg: string;
    selectedCity: CityEntry | null; onSelect: (c: CityEntry) => void;
}) {
    const [query, setQuery] = useState(selectedCity?.name || '');
    const [showDrop, setShowDrop] = useState(false);

    const filtered = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return CITIES.filter(c => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)).slice(0, 6);
    }, [query]);

    return (
        <View style={styles.citySearchWrap}>
            <Text style={styles.fieldLabel}>Place of Birth</Text>
            <TextInput
                style={styles.input}
                value={query}
                onChangeText={(t) => { setQuery(t); setShowDrop(true); }}
                placeholder="Search city..."
                placeholderTextColor={colors.light.text.tertiary}
            />
            {showDrop && filtered.length > 0 && (
                <View style={styles.dropdown}>
                    {filtered.map((city, i) => (
                        <Pressable key={`${city.name}-${i}`}
                            style={[styles.dropItem, i < filtered.length - 1 && styles.dropBorder]}
                            onPress={() => { onSelect(city); setQuery(city.name); setShowDrop(false); }}
                        >
                            <View>
                                <Text style={styles.dropName}>{city.name}</Text>
                                <Text style={styles.dropRegion}>{city.region}</Text>
                            </View>
                            <Text style={[styles.dropCoords, { color: accent }]}>{city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°</Text>
                        </Pressable>
                    ))}
                </View>
            )}
            {selectedCity && (
                <View style={styles.chipRow}>
                    <View style={[styles.chip, { backgroundColor: bg }]}>
                        <Text style={[styles.chipVal, { color: accent }]}>{selectedCity.latitude.toFixed(4)}°N</Text>
                    </View>
                    <View style={[styles.chip, { backgroundColor: bg }]}>
                        <Text style={[styles.chipVal, { color: accent }]}>{selectedCity.longitude.toFixed(4)}°E</Text>
                    </View>
                    <View style={[styles.chip, { backgroundColor: bg }]}>
                        <Text style={[styles.chipVal, { color: accent }]}>{selectedCity.timezone}</Text>
                    </View>
                </View>
            )}
        </View>
    );
}

export default function MatchScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 950;

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [p1, setP1] = useState({ date: '1990-05-15', time: '14:30', name: 'Partner 1' });
    const [p2, setP2] = useState({ date: '1992-08-20', time: '09:15', name: 'Partner 2' });
    const [city1, setCity1] = useState<CityEntry | null>(null);
    const [city2, setCity2] = useState<CityEntry | null>(null);

    const handleMatch = async () => {
        if (!city1 || !city2) return;
        setLoading(true); setError(null);
        try {
            const b1: BirthData = { date: p1.date, time: p1.time, timeUnknown: false, place: { name: city1.name, latitude: city1.latitude, longitude: city1.longitude, timezone: city1.timezone } };
            const b2: BirthData = { date: p2.date, time: p2.time, timeUnknown: false, place: { name: city2.name, latitude: city2.latitude, longitude: city2.longitude, timezone: city2.timezone } };
            setResult(await fetchMatch(b1, b2));
        } catch (err: any) { setError(err.message); }
        finally { setLoading(false); }
    };

    const scoreColor = (s: number) => s >= 25 ? colors.light.accent.primary : s >= 18 ? '#8B7020' : colors.light.accent.warm;
    const scoreBg = (s: number) => s >= 25 ? colors.light.accent.light : s >= 18 ? '#FFF8E1' : colors.light.accent.warmLight;
    const canSubmit = city1 && city2 && !loading;

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.container, isLargeScreen && { maxWidth: 1100 }]}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>♡</Text>
                        </View>
                        <Text style={styles.heroTitle}>Kundli Matching</Text>
                        <Text style={styles.heroSub}>Ashtakoot Guna Milan · 36 Points</Text>
                    </View>
                </View>

                {!result ? (
                    <View style={styles.formSection}>
                        <View style={isLargeScreen ? styles.partnerGrid : null}>
                            {[
                                { label: 'Partner 1', data: p1, set: setP1, city: city1, setCity: setCity1, accent: colors.light.accent.primary, bg: colors.light.accent.light },
                                { label: 'Partner 2', data: p2, set: setP2, city: city2, setCity: setCity2, accent: '#6B4FC0', bg: '#F3ECFF' },
                            ].map((partner, idx) => (
                                <GlassCard key={idx} style={[styles.partnerCard, isLargeScreen && { flex: 1 }]}>
                                    <View style={[styles.partnerTag, { backgroundColor: partner.bg }]}>
                                        <Text style={[styles.partnerTagText, { color: partner.accent }]}>{partner.label}</Text>
                                    </View>

                                    <View style={styles.fieldGroup}>
                                        <Text style={styles.fieldLabel}>Name</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={partner.data.name}
                                            onChangeText={t => partner.set({ ...partner.data, name: t })}
                                            placeholder="Full Name"
                                            placeholderTextColor={colors.light.text.tertiary}
                                        />
                                    </View>

                                    <View style={styles.row}>
                                        <View style={{ flex: 1.5 }}>
                                            <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
                                            <TextInput
                                                style={styles.input}
                                                value={partner.data.date}
                                                onChangeText={t => partner.set({ ...partner.data, date: t })}
                                                placeholder="1990-05-15"
                                                placeholderTextColor={colors.light.text.tertiary}
                                                maxLength={10}
                                            />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.fieldLabel}>Time (24h)</Text>
                                            <TextInput
                                                style={styles.input}
                                                value={partner.data.time}
                                                onChangeText={t => partner.set({ ...partner.data, time: t })}
                                                placeholder="14:30"
                                                placeholderTextColor={colors.light.text.tertiary}
                                                maxLength={5}
                                            />
                                        </View>
                                    </View>
                                    <CitySearch label={partner.label} accent={partner.accent} bg={partner.bg} selectedCity={partner.city} onSelect={partner.setCity} />
                                </GlassCard>
                            ))}
                        </View>

                        {error && <Text style={styles.error}>{error}</Text>}

                        {loading ? (
                            <SkeletonLoader width="100%" height={56} borderRadius={28} style={{ marginTop: 10 }} />
                        ) : (
                            <Pressable style={[styles.button, !canSubmit && styles.buttonDisabled, isLargeScreen && { width: 400, alignSelf: 'center', marginTop: 10 }]} onPress={handleMatch} disabled={!canSubmit}>
                                <Text style={styles.buttonText}>{canSubmit ? 'Analyze Compatibility' : 'Select cities for both partners'}</Text>
                            </Pressable>
                        )}
                    </View>
                ) : (
                    <View style={isLargeScreen ? styles.resultGrid : null}>
                        <View style={isLargeScreen ? styles.summaryColumn : null}>
                            {/* Score */}
                            <GlassCard style={styles.scoreCard}>
                                <View style={[styles.scoreBg, { backgroundColor: scoreBg(result.totalScore) }]}>
                                    <Text style={styles.scoreLabel}>COMPATIBILITY SCORE</Text>
                                    <Text style={[styles.scoreNum, { color: scoreColor(result.totalScore) }]}>
                                        {result.totalScore}<Text style={styles.scoreMax}>/36</Text>
                                    </Text>
                                </View>
                                <View style={styles.scoreFooter}>
                                    <Text style={styles.conclusion}>{result.conclusion}</Text>
                                    <View style={[styles.doshaBadge, {
                                        backgroundColor: (result.mangalDosha.person1 || result.mangalDosha.person2) ? colors.light.accent.warmLight : colors.light.accent.light,
                                    }]}>
                                        <Text style={[styles.doshaText, {
                                            color: (result.mangalDosha.person1 || result.mangalDosha.person2) ? colors.light.accent.warm : colors.light.accent.primary,
                                        }]}>
                                            {(result.mangalDosha.person1 || result.mangalDosha.person2) ? '⚠ Mangal Dosha Detected' : '✓ No Mangal Dosha'}
                                        </Text>
                                    </View>
                                </View>
                            </GlassCard>

                            {/* Partner Info */}
                            <View style={styles.partnerInfoRow}>
                                <View style={[styles.partnerInfoCard, { backgroundColor: colors.light.accent.light }]}>
                                    <Text style={[styles.partnerInfoLabel, { color: colors.light.accent.primary }]}>{p1.name}</Text>
                                    <Text style={styles.partnerInfoSub}>{city1?.name} · {p1.date}</Text>
                                </View>
                                <Text style={styles.vsText}>VS</Text>
                                <View style={[styles.partnerInfoCard, { backgroundColor: '#F3ECFF' }]}>
                                    <Text style={[styles.partnerInfoLabel, { color: '#6B4FC0' }]}>{p2.name}</Text>
                                    <Text style={styles.partnerInfoSub}>{city2?.name} · {p2.date}</Text>
                                </View>
                            </View>

                            <Pressable style={[styles.button, { marginTop: 10, backgroundColor: 'white', borderWidth: 1, borderColor: colors.light.border.primary }]} onPress={() => setResult(null)}>
                                <Text style={[styles.buttonText, { color: colors.light.text.secondary }]}>New Analysis</Text>
                            </Pressable>
                        </View>

                        <View style={isLargeScreen ? styles.breakdownColumn : null}>
                            {/* Breakdown */}
                            <View style={styles.sectionHeader}>
                                <View style={[styles.sectionDot, { backgroundColor: '#6B4FC0' }]} />
                                <Text style={styles.sectionTitle}>Guna Breakdown</Text>
                            </View>
                            <GlassCard style={{ padding: 0 }}>
                                {result.kootas.map((k: any, i: number) => {
                                    const pct = k.obtainedScore / k.maxScore;
                                    const good = pct >= 0.5;
                                    return (
                                        <View key={k.name} style={[styles.kootaRow, i < result.kootas.length - 1 && styles.kootaRowBorder]}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.kootaName}>{k.name}</Text>
                                                <Text style={styles.kootaDesc}>{k.description}</Text>
                                            </View>
                                            <View style={styles.kootaScoreCol}>
                                                <View style={styles.progressTrack}>
                                                    <View style={[styles.progressFill, {
                                                        width: `${pct * 100}%`,
                                                        backgroundColor: good ? colors.light.accent.primary : colors.light.accent.warm,
                                                    }]} />
                                                </View>
                                                <Text style={[styles.kootaScoreNum, { color: good ? colors.light.accent.primary : colors.light.accent.warm }]}>
                                                    {k.obtainedScore}/{k.maxScore}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </GlassCard>
                        </View>
                    </View>
                )}
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 20, paddingBottom: 56, maxWidth: 640, width: '100%', alignSelf: 'center' },
    partnerGrid: { flexDirection: 'row', gap: 20 },
    resultGrid: { flexDirection: 'row', gap: 32 },
    summaryColumn: { flex: 1 },
    breakdownColumn: { flex: 1.4 },

    // ─── Hero ───
    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(107, 79, 192, 0.18), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#6B4FC0', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#2E1A5E',
        ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(135deg, #1A0E3E 0%, #3D2570 35%, #6B4FC0 70%, #9B7FE8 100%)' } as any : {}),
    },
    heroIconRing: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
        marginBottom: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
    },
    heroIcon: { fontSize: 28, color: '#FFFFFF' },
    heroTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 36, color: '#FFFFFF', fontWeight: '400', marginBottom: 8, textAlign: 'center',
    },
    heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.60)', fontWeight: '400', textAlign: 'center' },

    // ─── Form ───
    formSection: { gap: 12 },
    partnerCard: { marginBottom: 0, borderRadius: 20 },
    fieldGroup: { marginBottom: 16 },
    partnerTag: {
        alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5,
        borderRadius: 9999, marginBottom: 14,
    },
    partnerTagText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
    row: { flexDirection: 'row', gap: 12 },
    fieldLabel: { fontSize: 11, color: '#AEAEB2', marginBottom: 4, fontWeight: '600', letterSpacing: 0.5 },
    input: {
        backgroundColor: 'rgba(0,0,0,0.02)', borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.06)',
        borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
        color: '#1D1D1F', marginBottom: 8,
        ...(Platform.OS === 'web' ? {
            transition: 'border-color 0.2s ease',
        } as any : {}),
    },
    error: { fontSize: 13, color: '#EA4335', textAlign: 'center', fontWeight: '500' },
    button: {
        backgroundColor: '#6B4FC0', paddingVertical: 16, borderRadius: 9999, alignItems: 'center',
        ...(Platform.OS === 'web' ? {
            cursor: 'pointer', transition: 'all 0.2s ease',
            boxShadow: '0 2px 12px rgba(107, 79, 192, 0.25)',
        } as any : {}),
    },
    buttonDisabled: { backgroundColor: '#E5E5EA', ...(Platform.OS === 'web' ? { boxShadow: 'none' } as any : {}) },
    buttonText: { fontSize: 15, color: '#FFFFFF', fontWeight: '600', letterSpacing: 0.3 },
    citySearchWrap: { marginBottom: 4 },
    dropdown: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)',
        borderRadius: 14, marginTop: -4, marginBottom: 8, overflow: 'hidden',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
        } as any : { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 }),
    },
    dropItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
    dropBorder: { borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
    dropName: { fontSize: 14, fontWeight: '500', color: '#1D1D1F' },
    dropRegion: { fontSize: 11, color: '#AEAEB2' },
    dropCoords: { fontSize: 10, fontVariant: ['tabular-nums'] as any },
    chipRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
    chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999 },
    chipVal: { fontSize: 10, fontWeight: '600' },

    // ─── Score Display ───
    scoreCard: { padding: 0, marginBottom: 20, overflow: 'hidden', borderRadius: 24 },
    scoreBg: { paddingVertical: 36, alignItems: 'center' },
    scoreLabel: { fontSize: 10, letterSpacing: 2, color: '#AEAEB2', fontWeight: '700', marginBottom: 10 },
    scoreNum: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 64, fontWeight: '400',
    },
    scoreMax: { fontSize: 22, color: '#AEAEB2' },
    scoreFooter: { padding: 18, alignItems: 'center', gap: 12, borderTopWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
    conclusion: { fontSize: 15, color: '#6E6E73', fontWeight: '500', textAlign: 'center' },
    doshaBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 9999 },
    doshaText: { fontSize: 12, fontWeight: '600' },

    // ─── Partner Info ───
    partnerInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
    partnerInfoCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', gap: 4 },
    partnerInfoLabel: { fontSize: 14, fontWeight: '700' },
    partnerInfoSub: { fontSize: 11, color: '#AEAEB2' },
    vsText: { fontSize: 11, fontWeight: '700', color: '#AEAEB2', letterSpacing: 1.5 },

    // ─── Guna Breakdown ───
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14, marginTop: 4 },
    sectionDot: { width: 8, height: 8, borderRadius: 4 },
    sectionTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 22, color: '#1D1D1F', fontWeight: '400',
    },
    kootaRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
    kootaRowBorder: { borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
    kootaName: { fontSize: 14, fontWeight: '600', color: '#1D1D1F', marginBottom: 2 },
    kootaDesc: { fontSize: 11, color: '#AEAEB2', lineHeight: 16 },
    kootaScoreCol: { width: 75, alignItems: 'flex-end', gap: 5 },
    progressTrack: { width: '100%', height: 4, backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: 2 },
    progressFill: { height: '100%', borderRadius: 2 },
    kootaScoreNum: { fontSize: 12, fontWeight: '700' },
});
