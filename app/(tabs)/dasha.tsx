import { View, Text, StyleSheet, ScrollView, Pressable, Platform, useWindowDimensions } from "react-native";
import { useEffect, useState } from "react";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import SkeletonLoader from "../../src/components/ui/SkeletonLoader";
import EmptyState from "../../src/components/ui/EmptyState";
import { useChartStore } from "../../src/store/chart-store";
import { fetchDasha } from "../../src/engine/api-client";
import { Planet } from "../../src/engine/types";

const PLANET_META: Record<string, { name: string; bg: string; color: string }> = {
    'Su': { name: 'Sun', bg: colors.light.accent.warmLight, color: colors.light.accent.warm },
    'Mo': { name: 'Moon', bg: '#EEF2FF', color: '#4F5FC0' },
    'Ma': { name: 'Mars', bg: '#FDE8E8', color: '#C0392B' },
    'Me': { name: 'Mercury', bg: colors.light.accent.light, color: colors.light.accent.primary },
    'Ju': { name: 'Jupiter', bg: '#FFF8E1', color: '#8B7020' },
    'Ve': { name: 'Venus', bg: '#F3ECFF', color: '#6B4FC0' },
    'Sa': { name: 'Saturn', bg: '#F0EFEB', color: '#5F5F6B' },
    'Ra': { name: 'Rahu', bg: '#E8F0F3', color: '#2D6B7C' },
    'Ke': { name: 'Ketu', bg: colors.light.accent.warmLight, color: '#966B3B' },
};

export default function DashaScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 900;

    const { currentChart } = useChartStore();
    const [dashas, setDashas] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [expandedMd, setExpandedMd] = useState<number | null>(null);

    useEffect(() => {
        if (!currentChart) return;
        async function load() {
            setLoading(true);
            try {
                const moon = currentChart?.planets.find(p => p.planet === Planet.Moon);
                if (!moon) throw new Error("Moon position not found");
                const result = await fetchDasha(moon.longitude, currentChart!.birthData.date);
                setDashas(result);
                const now = new Date();
                const activeIdx = result.findIndex((md: any) =>
                    now >= new Date(md.startDate) && now <= new Date(md.endDate)
                );
                if (activeIdx >= 0) setExpandedMd(activeIdx);
                else if (result.length > 0) setExpandedMd(0);
            } catch (err: any) { setError(err.message); }
            finally { setLoading(false); }
        }
        load();
    }, [currentChart]);

    const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    const yrs = (s: string, e: string) => `${((new Date(e).getTime() - new Date(s).getTime()) / (365.25 * 24 * 60 * 60 * 1000)).toFixed(0)}y`;

    if (!currentChart) {
        return (
            <PremiumBackground>
                <View style={{ flex: 1, padding: 24, alignSelf: 'center', width: '100%', maxWidth: 700 }}>
                    <EmptyState
                        icon="⏳"
                        title="Dasha Timeline Awaits"
                        description="Generate a birth chart to view your Vimshottari Dasha planetary periods."
                    />
                </View>
            </PremiumBackground>
        );
    }

    const TimelineList = () => (
        <View style={isLargeScreen ? styles.timelineColumn : null}>
            {loading && (
                <View style={{ gap: 12 }}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <GlassCard key={i} style={styles.card}>
                            <SkeletonLoader width="100%" height={60} borderRadius={16} />
                        </GlassCard>
                    ))}
                </View>
            )}
            {!loading && dashas.map((md, i) => {
                const isOpen = expandedMd === i;
                const now = new Date();
                const isActive = now >= new Date(md.startDate) && now <= new Date(md.endDate);
                const isPast = now > new Date(md.endDate);
                const meta = PLANET_META[md.planet] || { name: md.planet, bg: '#F0EFEB', color: '#5F5F6B' };

                return (
                    <GlassCard key={i} style={[
                        styles.card,
                        isPast && styles.pastCard,
                        isOpen && isLargeScreen && styles.activeCard
                    ]}>
                        <Pressable onPress={() => setExpandedMd(i)} style={styles.cardHeader}>
                            <View style={styles.cardLeft}>
                                <View style={[styles.planetIndicator, { backgroundColor: meta.bg }]}>
                                    <Text style={[styles.planetDot, { color: meta.color }]}>●</Text>
                                </View>
                                <View>
                                    <Text style={[styles.planetName, isActive && { color: colors.light.accent.primary }]}>
                                        {meta.name}
                                    </Text>
                                    <Text style={styles.dateRange}>{fmt(md.startDate)} — {fmt(md.endDate)}</Text>
                                </View>
                            </View>
                            <View style={styles.cardRight}>
                                <Text style={[styles.duration, { backgroundColor: meta.bg, color: meta.color }]}>{yrs(md.startDate, md.endDate)}</Text>
                                {!isLargeScreen && <Text style={styles.arrow}>{isOpen ? '−' : '+'}</Text>}
                            </View>
                        </Pressable>

                        {isOpen && !isLargeScreen && md.subPeriods && (
                            <AntardashaList md={md} meta={meta} />
                        )}
                    </GlassCard>
                );
            })}
        </View>
    );

    const AntardashaList = ({ md, meta }: { md: any, meta: any }) => {
        const now = new Date();
        return (
            <View style={styles.subSection}>
                <View style={styles.subHeader}>
                    <Text style={styles.subLabel}>ANTARDASHA (SUB-PERIODS) of {meta.name}</Text>
                </View>
                {md.subPeriods.map((ad: any, j: number) => {
                    const isAdActive = now >= new Date(ad.startDate) && now <= new Date(ad.endDate);
                    const adMeta = PLANET_META[ad.planet] || { name: ad.planet, bg: '#F0EFEB', color: '#5F5F6B' };
                    return (
                        <View key={j} style={[styles.subRow, isAdActive && { backgroundColor: isLargeScreen ? 'white' : colors.light.accent.light, borderRadius: isLargeScreen ? 12 : 0 }]}>
                            <View style={styles.subLeft}>
                                <View style={[styles.subDot, { backgroundColor: adMeta.color }]} />
                                <Text style={[styles.subPlanet, isAdActive && { fontWeight: '600', color: colors.light.accent.primary }]}>
                                    {meta.name}–{adMeta.name}
                                </Text>
                            </View>
                            <Text style={styles.subDate}>{fmt(ad.startDate)} — {fmt(ad.endDate)}</Text>
                        </View>
                    );
                })}
            </View>
        );
    };

    const DetailPanel = () => {
        if (expandedMd === null || !dashas[expandedMd]) return null;
        const md = dashas[expandedMd];
        const meta = PLANET_META[md.planet] || { name: md.planet, bg: '#F0EFEB', color: '#5F5F6B' };

        return (
            <View style={styles.detailColumn}>
                <GlassCard style={styles.detailHeaderCard}>
                    <View style={[styles.detailHero, { backgroundColor: meta.bg }]}>
                        <View style={styles.heroIconWrap}>
                            <Text style={[styles.heroIconText, { color: meta.color }]}>●</Text>
                        </View>
                        <View>
                            <Text style={styles.detailHeroTitle}>{meta.name} Mahadasha</Text>
                            <Text style={styles.detailHeroDates}>{fmt(md.startDate)} to {fmt(md.endDate)} ({yrs(md.startDate, md.endDate)})</Text>
                        </View>
                    </View>
                    <AntardashaList md={md} meta={meta} />
                </GlassCard>
            </View>
        );
    };

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.container, isLargeScreen && { maxWidth: 1100 }]}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>⏳</Text>
                        </View>
                        <Text style={styles.heroTitle}>Dasha Timeline</Text>
                        <Text style={styles.heroSub}>Vimshottari · 120-Year Planetary Periods</Text>
                    </View>
                </View>

                {error && <Text style={[styles.info, { color: colors.light.semantic.malefic }]}>{error}</Text>}

                <View style={isLargeScreen ? styles.gridContainer : null}>
                    <TimelineList />
                    {isLargeScreen && <DetailPanel />}
                </View>
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 20, paddingBottom: 56, maxWidth: 700, width: '100%', alignSelf: 'center' },
    gridContainer: { flexDirection: 'row', gap: 32, alignItems: 'flex-start' },
    timelineColumn: { flex: 1 },
    detailColumn: { flex: 1.5, position: Platform.OS === 'web' ? 'sticky' : 'relative' as any, top: 20 },

    // ─── Hero ───
    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(107, 79, 192, 0.18), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#1A73E8', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#1A3A5C',
        ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(135deg, #0D1B2A 0%, #1B3A5C 35%, #2D5F8B 70%, #4A90D9 100%)' } as any : {}),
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

    info: { fontSize: 14, color: '#6E6E73', textAlign: 'center', padding: 32 },
    card: { marginBottom: 8, padding: 0, overflow: 'hidden', borderRadius: 20, borderLeftWidth: 0 },
    pastCard: { opacity: 0.40 },
    activeCard: { borderColor: colors.light.accent.primary, borderLeftWidth: 4, backgroundColor: 'white' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingHorizontal: 18 },
    cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    planetIndicator: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    planetDot: { fontSize: 12 },
    planetName: { fontSize: 15, fontWeight: '600', color: '#1D1D1F', marginBottom: 1 },
    dateRange: { fontSize: 11, color: '#AEAEB2' },
    cardRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    duration: {
        fontSize: 11, fontWeight: '700',
        paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 9999, overflow: 'hidden',
    },
    arrow: { fontSize: 16, color: '#AEAEB2', fontWeight: '300' },

    // ─── Subperiods ───
    subSection: { borderTopWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)' },
    subHeader: { backgroundColor: 'rgba(0, 0, 0, 0.02)', paddingVertical: 10, paddingHorizontal: 18 },
    subLabel: { fontSize: 9, letterSpacing: 1.2, color: '#AEAEB2', fontWeight: '800' },
    subRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingVertical: 12, paddingHorizontal: 18,
        borderBottomWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)',
    },
    subLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    subDot: { width: 6, height: 6, borderRadius: 3 },
    subPlanet: { fontSize: 13, color: '#1D1D1F' },
    subDate: { fontSize: 11, color: '#AEAEB2', fontVariant: ['tabular-nums'] as any },

    // ─── Detail Panel ───
    detailHeaderCard: { padding: 0, borderRadius: 24, overflow: 'hidden' },
    detailHero: { padding: 24, flexDirection: 'row', alignItems: 'center', gap: 16 },
    heroIconWrap: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' },
    heroIconText: { fontSize: 18 },
    detailHeroTitle: { fontSize: 22, fontWeight: '700', color: '#1D1D1F', fontFamily: Platform.OS === 'web' ? "'DM Serif Display', serif" : undefined },
    detailHeroDates: { fontSize: 13, color: 'rgba(0,0,0,0.5)', marginTop: 2 },
});
