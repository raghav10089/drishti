import { View, Text, StyleSheet, ScrollView, Platform, Pressable, useWindowDimensions } from "react-native";
import { useEffect, useState } from "react";
import { colors, spacing } from "../../src/theme/index";
import { fetchPanchang } from "../../src/engine/api-client";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import SkeletonLoader from "../../src/components/ui/SkeletonLoader";
import { useChartStore } from "../../src/store/chart-store";

const SOLAR_COLORS = {
    sunrise: { bg: '#FFF8E1', text: '#8B7020' },
    sunset: { bg: '#FDE8E8', text: '#C0392B' },
};

export default function PanchangScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 900;

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [data, setData] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const { currentChart } = useChartStore();

    const lat = currentChart?.birthData.place.latitude ?? 28.6139;
    const lon = currentChart?.birthData.place.longitude ?? 77.2090;
    const tz = currentChart?.birthData.place.timezone ?? 'Asia/Kolkata';
    const placeName = currentChart?.birthData.place.name ?? 'New Delhi';

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        fetchPanchang(selectedDate, lat, lon, tz)
            .then(result => {
                if (mounted) {
                    setData(result);
                    setLoading(false);
                }
            })
            .catch(err => {
                if (mounted) {
                    console.error(err);
                    setLoading(false);
                }
            });

        return () => { mounted = false; };
    }, [selectedDate, lat, lon, tz]);

    const goPrevDay = () => {
        const prev = new Date(selectedDate);
        prev.setDate(prev.getDate() - 1);
        setSelectedDate(prev);
    };

    const goNextDay = () => {
        const next = new Date(selectedDate);
        next.setDate(next.getDate() + 1);
        setSelectedDate(next);
    };

    const goToday = () => setSelectedDate(new Date());

    const MainContent = () => (
        <View style={isLargeScreen ? styles.mainColumn : null}>
            {/* Vara Hero */}
            <GlassCard style={styles.varaCard}>
                <View style={[styles.varaBg, { backgroundColor: '#FFF8E1' }]}>
                    <Text style={styles.varaLabel}>VARA · DAY OF THE WEEK</Text>
                    <Text style={styles.varaValue}>{data?.vara}</Text>
                </View>
            </GlassCard>

            {/* Tithi and Nakshatra */}
            <View style={styles.grid}>
                <GlassCard style={styles.gridCard}>
                    <View style={[styles.gridIcon, { backgroundColor: colors.light.accent.light }]}>
                        <Text style={{ fontSize: 16, color: colors.light.accent.primary }}>☽</Text>
                    </View>
                    <Text style={styles.gridLabel}>TITHI</Text>
                    <Text style={styles.gridValue}>{data?.tithi.name}</Text>
                    <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, {
                            width: `${data?.tithi.percent * 100}%`,
                            backgroundColor: colors.light.accent.primary,
                        }]} />
                    </View>
                    <Text style={styles.gridPercent}>{Math.round(data?.tithi.percent * 100)}% elapsed</Text>
                </GlassCard>

                <GlassCard style={styles.gridCard}>
                    <View style={[styles.gridIcon, { backgroundColor: '#F3ECFF' }]}>
                        <Text style={{ fontSize: 16, color: '#6B4FC0' }}>✦</Text>
                    </View>
                    <Text style={styles.gridLabel}>NAKSHATRA</Text>
                    <Text style={styles.gridValue}>{data?.nakshatra.name}</Text>
                    <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, {
                            width: `${data?.nakshatra.percent * 100}%`,
                            backgroundColor: '#6B4FC0',
                        }]} />
                    </View>
                    <Text style={styles.gridPercent}>{Math.round(data?.nakshatra.percent * 100)}% elapsed</Text>
                </GlassCard>
            </View>
        </View>
    );

    const SideContent = () => (
        <View style={isLargeScreen ? styles.sideColumn : null}>
            {/* ─── Solar Status Widget ─── */}
            <View style={styles.solarWidget}>
                <GlassCard style={styles.solarCard}>
                    <View style={styles.solarRow}>
                        <View style={styles.solarItem}>
                            <View style={[styles.solarIconWrap, { backgroundColor: '#FFF8E1' }]}>
                                <Text style={{ fontSize: 18 }}>🌅</Text>
                            </View>
                            <View>
                                <Text style={styles.solarLabel}>SUNRISE</Text>
                                <Text style={styles.solarTime}>{data?.sunrise || '06:12 AM'}</Text>
                            </View>
                        </View>
                        <View style={styles.solarDivider} />
                        <View style={styles.solarItem}>
                            <View style={[styles.solarIconWrap, { backgroundColor: '#FDE8E8' }]}>
                                <Text style={{ fontSize: 18 }}>🌇</Text>
                            </View>
                            <View>
                                <Text style={styles.solarLabel}>SUNSET</Text>
                                <Text style={styles.solarTime}>{data?.sunset || '06:45 PM'}</Text>
                            </View>
                        </View>
                    </View>
                </GlassCard>
            </View>

            {/* Summary */}
            <View style={styles.sectionHeader}>
                <View style={[styles.sectionDot, { backgroundColor: '#8B7020' }]} />
                <Text style={styles.sectionTitle}>Full Details</Text>
            </View>
            <GlassCard style={{ padding: 0, borderRadius: 24, overflow: 'hidden' }}>
                {[
                    { label: 'Tithi', value: data?.tithi.name, color: colors.light.accent.primary },
                    { label: 'Nakshatra', value: data?.nakshatra.name, color: '#6B4FC0' },
                    { label: 'Sunrise', value: data?.sunrise || '06:12 AM', color: '#8B7020' },
                    { label: 'Sunset', value: data?.sunset || '06:45 PM', color: '#C0392B' },
                    { label: 'Vara', value: data?.vara, color: '#1D1D1F' },
                    { label: 'Location', value: placeName, color: '#AEAEB2' },
                ].map((row, i, arr) => (
                    <View key={row.label} style={[styles.summaryRow, i < arr.length - 1 && styles.summaryBorder]}>
                        <Text style={styles.summaryLabel}>{row.label}</Text>
                        <Text style={[styles.summaryValue, { color: row.color }]}>{row.value}</Text>
                    </View>
                ))}
            </GlassCard>
        </View>
    );

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.container, isLargeScreen && { maxWidth: 1100 }]} showsVerticalScrollIndicator={false}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>☉</Text>
                        </View>
                        <Text style={styles.heroTitle}>Daily Panchang</Text>
                        <View style={styles.datePickerRow}>
                            <Pressable onPress={goPrevDay} style={styles.dateNavBtn}>
                                <Text style={styles.dateNavText}>◀</Text>
                            </Pressable>
                            <Text style={styles.heroSub}>{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</Text>
                            <Pressable onPress={goNextDay} style={styles.dateNavBtn}>
                                <Text style={styles.dateNavText}>▶</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>

                {loading ? (
                    <View style={isLargeScreen ? styles.gridContainer : { gap: 12 }}>
                        <View style={isLargeScreen ? styles.mainColumn : null}>
                            <SkeletonLoader width="100%" height={120} borderRadius={24} />
                            <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                                <SkeletonLoader width="48%" height={160} borderRadius={20} />
                                <SkeletonLoader width="48%" height={160} borderRadius={20} />
                            </View>
                        </View>
                        <View style={isLargeScreen ? styles.sideColumn : null}>
                            <SkeletonLoader width="100%" height={80} borderRadius={24} />
                            <SkeletonLoader width="100%" height={240} borderRadius={24} style={{ marginTop: 12 }} />
                        </View>
                    </View>
                ) : data && (
                    <View style={isLargeScreen ? styles.columnsContainer : null}>
                        <MainContent />
                        <SideContent />
                    </View>
                )}
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 20, paddingBottom: 56, maxWidth: 700, width: '100%', alignSelf: 'center' },
    columnsContainer: { flexDirection: 'row', gap: 32, alignItems: 'flex-start' },
    mainColumn: { flex: 1.2 },
    sideColumn: { flex: 1 },

    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(139, 112, 32, 0.18), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#8B7020', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#3D2E0A',
        ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(135deg, #2A1F06 0%, #5C4515 35%, #8B7020 70%, #C9A84C 100%)' } as any : {}),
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
    heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.70)', fontWeight: '400', textAlign: 'center' },
    datePickerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
    dateNavBtn: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
        ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
    },
    dateNavText: { fontSize: 12, color: '#FFFFFF' },

    gridContainer: { flexDirection: 'row', gap: 32, alignItems: 'flex-start' },
    navButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: '#F8F9FA' },
    navIcon: { fontSize: 18, color: '#6E6E73' },
    navDatePressable: { flex: 1, alignItems: 'center' },
    navDate: { fontSize: 15, fontWeight: '700', color: '#1D1D1F' },
    navToday: { fontSize: 10, color: colors.light.accent.primary, textTransform: 'uppercase' as any, letterSpacing: 1, fontWeight: '700', marginTop: 2 },

    solarWidget: { marginBottom: 14 },
    solarCard: { padding: 0, borderRadius: 24, overflow: 'hidden' },
    solarRow: { flexDirection: 'row', alignItems: 'center', padding: 20 },
    solarItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
    solarIconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    solarLabel: { fontSize: 9, letterSpacing: 1.2, fontWeight: '800', color: '#AEAEB2', marginBottom: 2 },
    solarTime: { fontSize: 15, fontWeight: '700', color: '#1D1D1F' },
    solarDivider: { width: 1, height: 30, backgroundColor: 'rgba(0,0,0,0.05)', marginHorizontal: 16 },

    varaCard: { padding: 0, overflow: 'hidden', marginBottom: 14, borderRadius: 24 },
    varaBg: { paddingVertical: 28, alignItems: 'center' },
    varaLabel: { fontSize: 10, letterSpacing: 2, color: '#8B7020', fontWeight: '700', marginBottom: 8 },
    varaValue: { fontFamily: Platform.OS === 'web' ? "'DM Serif Display', serif" : undefined, fontSize: 36, color: '#1D1D1F' },

    grid: { flexDirection: 'row', gap: 12, marginBottom: 14 },
    gridCard: { flex: 1, alignItems: 'center', paddingVertical: 24, borderRadius: 20 },
    gridIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    gridLabel: { fontSize: 10, letterSpacing: 1.5, color: '#AEAEB2', fontWeight: '700', marginBottom: 8 },
    gridValue: { fontFamily: Platform.OS === 'web' ? "'DM Serif Display', serif" : undefined, fontSize: 18, color: '#1D1D1F', marginBottom: 14, textAlign: 'center' },
    progressTrack: { width: '80%', height: 4, backgroundColor: 'rgba(0, 0, 0, 0.04)', borderRadius: 2, marginBottom: 8 },
    progressFill: { height: '100%', borderRadius: 2 },
    gridPercent: { fontSize: 11, color: '#AEAEB2', fontWeight: '500' },

    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, marginTop: 12 },
    sectionDot: { width: 8, height: 8, borderRadius: 4 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1D1D1F' },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20 },
    summaryBorder: { borderBottomWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)' },
    summaryLabel: { fontSize: 14, color: '#6E6E73', fontWeight: '500' },
    summaryValue: { fontSize: 14, fontWeight: '600' },
});
