import { View, Text, StyleSheet, ScrollView, Platform, Pressable, useWindowDimensions } from "react-native";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import SkeletonLoader from "../../src/components/ui/SkeletonLoader";
import { useChartStore } from "../../src/store/chart-store";
import { fetchPanchang, fetchDasha } from "../../src/engine/api-client";
import { Planet } from "../../src/engine/types";
import YogaExplorer from "../../src/components/dashboard/YogaExplorer";

export default function DashboardScreen() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 900;
    const { currentChart } = useChartStore();

    const [panchang, setPanchang] = useState<any>(null);
    const [dashas, setDashas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentChart) {
            setLoading(false);
            return;
        }

        async function loadData() {
            setLoading(true);
            try {
                const now = new Date();
                const lat = currentChart!.birthData.place.latitude;
                const lon = currentChart!.birthData.place.longitude;
                const tz = currentChart!.birthData.place.timezone;

                const moon = currentChart!.planets.find(p => p.planet === Planet.Moon);

                const [pData, dData] = await Promise.all([
                    fetchPanchang(now, lat, lon, tz),
                    moon ? fetchDasha(moon.longitude, currentChart!.birthData.date) : Promise.resolve([])
                ]);

                setPanchang(pData);
                setDashas(dData);
            } catch (err) {
                console.error("Dashboard data load error:", err);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [currentChart]);

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 17) return "Good Afternoon";
        return "Good Evening";
    }, []);

    const activeMd = useMemo(() => {
        const now = new Date();
        return dashas.find(md => now >= new Date(md.startDate) && now <= new Date(md.endDate));
    }, [dashas]);

    const activeAd = useMemo(() => {
        if (!activeMd) return null;
        const now = new Date();
        return activeMd.subPeriods?.find((ad: any) => now >= new Date(ad.startDate) && now <= new Date(ad.endDate));
    }, [activeMd]);

    if (!currentChart && !loading) {
        return (
            <PremiumBackground>
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>✨</Text>
                    <Text style={styles.emptyTitle}>Begin Your Journey</Text>
                    <Text style={styles.emptyText}>Generate your first chart to unlock personalized daily insights and planetary periods.</Text>
                    <Pressable style={styles.primaryBtn} onPress={() => router.push("/onboarding/birth-details")}>
                        <Text style={styles.primaryBtnText}>Get Started</Text>
                    </Pressable>
                </View>
            </PremiumBackground>
        );
    }

    const DashaWidget = () => (
        <View style={{ marginBottom: 20 }}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Planetary Period</Text>
            </View>
            <GlassCard style={styles.dashaCard}>
                {loading ? (
                    <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ flex: 1, alignItems: 'center' }}><SkeletonLoader width={80} height={20} style={{ marginBottom: 8 }} /><SkeletonLoader width={60} height={10} /></View>
                        <View style={{ width: 1, height: 30, backgroundColor: 'rgba(0,0,0,0.05)', marginHorizontal: 20 }} />
                        <View style={{ flex: 1, alignItems: 'center' }}><SkeletonLoader width={80} height={20} style={{ marginBottom: 8 }} /><SkeletonLoader width={60} height={10} /></View>
                    </View>
                ) : activeMd ? (
                    <View style={styles.dashaContent}>
                        <View style={styles.dashaMain}>
                            <Text style={styles.dashaPlanet}>{activeMd.planet}</Text>
                            <Text style={styles.dashaType}>MAHADASHA</Text>
                        </View>
                        <View style={styles.dashaDivider} />
                        <View style={styles.dashaSub}>
                            <Text style={styles.dashaSubPlanet}>{activeAd?.planet || '-'}</Text>
                            <Text style={styles.dashaType}>ANTARDASHA</Text>
                        </View>
                        <Pressable style={styles.dashaArrow} onPress={() => router.push("/(tabs)/dasha")}>
                            <Text style={styles.arrowText}>→</Text>
                        </Pressable>
                    </View>
                ) : null}
            </GlassCard>
        </View>
    );

    const PanchangWidgets = () => (
        <View style={{ gap: 12 }}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Daily Panchang</Text>
            </View>
            <View style={styles.gridRow}>
                <View style={{ flex: 1.2 }}>
                    <GlassCard style={styles.miniCard}>
                        <Text style={styles.miniLabel}>TITHI</Text>
                        <Text style={styles.miniValue}>{panchang?.tithi.name || '-'}</Text>
                    </GlassCard>
                </View>
                <View style={{ flex: 0.8 }}>
                    <GlassCard style={styles.miniCard}>
                        <Text style={styles.miniLabel}>VARA</Text>
                        <Text style={styles.miniValue}>{panchang?.vara || '-'}</Text>
                    </GlassCard>
                </View>
            </View>

            <View style={styles.gridRow}>
                <View style={{ flex: 1 }}>
                    <GlassCard style={[styles.miniCard, { flexDirection: 'row', gap: 10, justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 16 }}>🌅</Text>
                        <View>
                            <Text style={[styles.miniLabel, { textAlign: 'left' }]}>SUNRISE</Text>
                            <Text style={styles.miniValue}>{panchang?.sunrise || '06:12 AM'}</Text>
                        </View>
                    </GlassCard>
                </View>
                <View style={{ flex: 1 }}>
                    <GlassCard style={[styles.miniCard, { flexDirection: 'row', gap: 10, justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 16 }}>🌇</Text>
                        <View>
                            <Text style={[styles.miniLabel, { textAlign: 'left' }]}>SUNSET</Text>
                            <Text style={styles.miniValue}>{panchang?.sunset || '06:45 PM'}</Text>
                        </View>
                    </GlassCard>
                </View>
            </View>
        </View>
    );

    const CosmicDiagnostics = () => {
        if (!currentChart?.shadbala) return null;

        const ak = Object.entries(currentChart.karakas || {}).find(([k]) => k === 'Atmakaraka')?.[1];
        const avgStrength = (Object.values(currentChart.shadbala.planets).reduce((acc: number, p: any) => acc + p.shadbalaPinda, 0) / 7).toFixed(2);
        const maxSav = Math.max(...(currentChart.ashtakavarga?.sarvashtakavarga || [0]));

        return (
            <View style={{ marginBottom: 20 }}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Cosmic Diagnostics</Text>
                </View>
                <GlassCard style={styles.diagCard}>
                    <View style={styles.diagRow}>
                        <View style={styles.diagItem}>
                            <Text style={styles.diagValue}>{ak || '-'}</Text>
                            <Text style={styles.diagLabel}>ATMAKARAKA</Text>
                        </View>
                        <View style={styles.diagDivider} />
                        <View style={styles.diagItem}>
                            <Text style={styles.diagValue}>{avgStrength}</Text>
                            <Text style={styles.diagLabel}>AVG STRENGTH</Text>
                        </View>
                        <View style={styles.diagDivider} />
                        <View style={styles.diagItem}>
                            <Text style={styles.diagValue}>{maxSav}</Text>
                            <Text style={styles.diagLabel}>PEAK SAV</Text>
                        </View>
                    </View>
                </GlassCard>
            </View>
        );
    };

    const ChartPreviewCard = () => (
        <View style={{ marginBottom: 20 }}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Birth Chart</Text>
                <Pressable onPress={() => router.push("/(tabs)/chart")}>
                    <Text style={styles.seeAll}>Full View</Text>
                </Pressable>
            </View>
            <GlassCard style={styles.chartPreviewCard}>
                <View style={styles.chartPreviewHeader}>
                    <View style={styles.ascBadge}>
                        <Text style={styles.ascLabel}>LAGNA</Text>
                        <Text style={styles.ascValue}>{currentChart ? currentChart.lagnaSign : '-'}</Text>
                    </View>
                    <View style={styles.moonSignBadge}>
                        <Text style={styles.ascLabel}>JANMA RASHI</Text>
                        <Text style={styles.ascValue}>
                            {currentChart?.planets.find(p => p.planet === Planet.Moon)?.sign || '-'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.chartHint}>Tap for detailed divisional charts and planetary strengths.</Text>
            </GlassCard>
        </View>
    );

    const ServicesSection = () => (
        <View style={{ marginBottom: 20 }}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Services</Text>
            </View>
            <View style={styles.servicesGrid}>
                {[
                    { title: 'Matching', icon: '♡', path: '/(tabs)/match', color: '#6B4FC0' },
                    { title: 'Panchang', icon: '☉', path: '/(tabs)/panchang', color: '#8B7020' },
                    { title: 'Saved', icon: '◨', path: '/(tabs)/saved', color: colors.light.accent.primary },
                    { title: 'Analysis', icon: '⚛', path: '/(tabs)/chart', color: '#2D6B7C' },
                ].map((item, i) => (
                    <Pressable key={i} style={[styles.serviceItem, isLargeScreen && { width: '47%' }]} onPress={() => router.push(item.path as any)}>
                        <View style={[styles.serviceIcon, { backgroundColor: item.color + '15' }]}>
                            <Text style={{ fontSize: 20, color: item.color }}>{item.icon}</Text>
                        </View>
                        <Text style={styles.serviceLabel}>{item.title}</Text>
                    </Pressable>
                ))}
            </View>
        </View>
    );

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.container, isLargeScreen && { maxWidth: 1100 }]} showsVerticalScrollIndicator={false}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>⌘</Text>
                        </View>
                        <Text style={styles.heroTitle}>{greeting}</Text>
                        <Text style={styles.heroSub}>{currentChart?.birthData.place.name.split(',')[0]} Explorer</Text>
                        <View style={styles.moonRow}>
                            <Text style={styles.moonEmoji}>{panchang?.tithi?.moonPhase?.includes('Full') ? '🌕' : panchang?.tithi?.moonPhase?.includes('New') ? '🌑' : '🌙'}</Text>
                            <Text style={styles.moonPhaseText}>{panchang?.tithi?.moonPhase || 'Moon phase loading...'}</Text>
                        </View>
                        <Pressable style={styles.avatarAccess} onPress={() => router.push("/(tabs)/settings")}>
                            <Text style={styles.avatarText}>Preferences & Settings →</Text>
                        </Pressable>
                    </View>
                </View>

                {currentChart?.yogas && currentChart.yogas.length > 0 && (
                    <YogaExplorer yogas={currentChart.yogas} />
                )}

                {isLargeScreen ? (
                    <View style={styles.columnsContainer}>
                        {/* --- LEFT COLUMN: Insights & Chart --- */}
                        <View style={styles.leftColumn}>
                            <DashaWidget />
                            <CosmicDiagnostics />
                            <ChartPreviewCard />
                        </View>

                        {/* --- RIGHT COLUMN: Vitality & Tools --- */}
                        <View style={styles.rightColumn}>
                            <PanchangWidgets />
                            <View style={{ height: 24 }} />
                            <ServicesSection />
                        </View>
                    </View>
                ) : (
                    <>
                        <DashaWidget />
                        <CosmicDiagnostics />
                        <PanchangWidgets />
                        <ChartPreviewCard />
                        <ServicesSection />
                    </>
                )}
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 100, maxWidth: 640, width: '100%', alignSelf: 'center' },
    columnsContainer: { flexDirection: 'row', gap: 32 },
    leftColumn: { flex: 1.4 },
    rightColumn: { flex: 1 },

    // ─── Hero ───
    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(26, 115, 232, 0.12), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#1A73E8', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#1D1D1F',
        ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(135deg, #000000 0%, #1D1D1F 35%, #333333 70%, #555555 100%)' } as any : {}),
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
    avatarAccess: {
        marginTop: 18, paddingHorizontal: 20, paddingVertical: 8,
        backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 9999,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
    },
    avatarText: { fontSize: 13, color: '#FFFFFF', fontWeight: '600' },
    moonRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
    moonEmoji: { fontSize: 16 },
    moonPhaseText: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },

    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.light.text.primary, letterSpacing: 0.3 },
    seeAll: { fontSize: 13, color: colors.light.accent.primary, fontWeight: '600' },

    dashaCard: { padding: 0, borderRadius: 24, overflow: 'hidden' },
    dashaContent: { flexDirection: 'row', alignItems: 'center', padding: 20 },
    dashaMain: { flex: 1, alignItems: 'center' },
    dashaPlanet: { fontSize: 20, fontWeight: '700', color: colors.light.accent.primary },
    dashaSubPlanet: { fontSize: 20, fontWeight: '700', color: '#6B4FC0' },
    dashaType: { fontSize: 9, letterSpacing: 1, fontWeight: '800', color: '#AEAEB2', marginTop: 4 },
    dashaDivider: { width: 1, height: 30, backgroundColor: colors.light.border.secondary, marginHorizontal: 20 },
    dashaSub: { flex: 1, alignItems: 'center' },
    dashaArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.03)', justifyContent: 'center', alignItems: 'center' },
    arrowText: { fontSize: 16, color: colors.light.text.tertiary },

    gridRow: { flexDirection: 'row', gap: 12 },
    miniCard: { padding: 16, alignItems: 'center', borderRadius: 22 },
    miniLabel: { fontSize: 9, letterSpacing: 1.5, fontWeight: '700', color: '#AEAEB2', marginBottom: 6 },
    miniValue: { fontSize: 15, fontWeight: '600', color: colors.light.text.primary },

    chartPreviewCard: { padding: 20, borderRadius: 24 },
    chartPreviewHeader: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    ascBadge: { flex: 1, backgroundColor: colors.light.accent.light, padding: 12, borderRadius: 16, alignItems: 'center' },
    moonSignBadge: { flex: 1, backgroundColor: '#F3ECFF', padding: 12, borderRadius: 16, alignItems: 'center' },
    ascLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, color: '#AEAEB2', marginBottom: 4 },
    ascValue: { fontSize: 16, fontWeight: '700', color: colors.light.text.primary },
    chartHint: { fontSize: 12, color: colors.light.text.tertiary, textAlign: 'center' },

    servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    serviceItem: { flex: 1, minWidth: 130, backgroundColor: 'white', padding: 16, borderRadius: 20, alignItems: 'center', gap: 10, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
    serviceIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    serviceLabel: { fontSize: 13, fontWeight: '600', color: colors.light.text.primary },

    // --- Cosmic Diagnostics ---
    diagCard: { padding: 16, borderRadius: 24 },
    diagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
    diagItem: { alignItems: 'center', gap: 4 },
    diagValue: { fontSize: 18, fontWeight: '800', color: colors.light.accent.primary },
    diagLabel: { fontSize: 8, letterSpacing: 1, fontWeight: '700', color: '#AEAEB2' },
    diagDivider: { width: 1, height: 30, backgroundColor: 'rgba(0,0,0,0.05)' },

    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    emptyIcon: { fontSize: 64, marginBottom: 20 },
    emptyTitle: { fontSize: 24, fontWeight: '700', color: colors.light.text.primary, marginBottom: 12, textAlign: 'center' },
    emptyText: { fontSize: 14, color: colors.light.text.secondary, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
    primaryBtn: { backgroundColor: colors.light.accent.primary, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 9999 },
    primaryBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
