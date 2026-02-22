import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from "react-native";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import { usePreferencesStore } from "../../src/store/preferences-store";
import { useChartStore } from "../../src/store/chart-store";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
    const { chartStyle, setChartStyle, language, setLanguage, showDegrees, setShowDegrees } = usePreferencesStore();
    const { currentChart, clearCurrentChart } = useChartStore();
    const router = useRouter();

    const ayanamsaOptions = ['Lahiri (Chitrapaksha)'];
    const houseOptions = ['Whole Sign'];
    const ephemerisOptions = ['Swiss Ephemeris'];
    const nodeOptions = ['Mean Node'];

    return (
        <PremiumBackground>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>⊛</Text>
                        </View>
                        <Text style={styles.heroTitle}>Settings</Text>
                        <Text style={styles.heroSub}>Configuration parameters</Text>
                    </View>
                </View>

                {/* Current Chart Info */}
                {currentChart && (
                    <>
                        <Text style={styles.groupLabel}>CURRENT CHART</Text>
                        <GlassCard style={styles.tableCard}>
                            <View style={[styles.row, styles.rowBorder]}>
                                <Text style={styles.rowLabel}>Name / Place</Text>
                                <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>{currentChart.birthData.place.name}</Text>
                            </View>
                            <View style={[styles.row, styles.rowBorder]}>
                                <Text style={styles.rowLabel}>Date of Birth</Text>
                                <Text style={styles.rowValue}>{currentChart.birthData.date}</Text>
                            </View>
                            <View style={[styles.row, styles.rowBorder]}>
                                <Text style={styles.rowLabel}>Time of Birth</Text>
                                <Text style={styles.rowValue}>{currentChart.birthData.time}</Text>
                            </View>
                            <View style={styles.row}>
                                <Text style={styles.rowLabel}>Coordinates</Text>
                                <Text style={styles.rowValue}>{currentChart.birthData.place.latitude.toFixed(4)}°, {currentChart.birthData.place.longitude.toFixed(4)}°</Text>
                            </View>
                        </GlassCard>
                    </>
                )}

                {/* Computation */}
                <Text style={styles.groupLabel}>COMPUTATION</Text>
                <GlassCard style={styles.tableCard}>
                    <View style={[styles.row, styles.rowBorder]}>
                        <Text style={styles.rowLabel}>Ayanamsa</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>{ayanamsaOptions[0]}</Text>
                    </View>
                    <View style={[styles.row, styles.rowBorder]}>
                        <Text style={styles.rowLabel}>House System</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>{houseOptions[0]}</Text>
                    </View>
                    <View style={[styles.row, styles.rowBorder]}>
                        <Text style={styles.rowLabel}>Ephemeris</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>{ephemerisOptions[0]}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.rowLabel}>Node Type</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>{nodeOptions[0]}</Text>
                    </View>
                </GlassCard>

                {/* Display */}
                <Text style={styles.groupLabel}>DISPLAY</Text>
                <GlassCard style={styles.tableCard}>
                    <View style={[styles.row, styles.rowBorder]}>
                        <Text style={styles.rowLabel}>Chart Style</Text>
                        <View style={styles.toggleRow}>
                            {(['north', 'south'] as const).map(opt => (
                                <Pressable key={opt} onPress={() => setChartStyle(opt)}
                                    style={[styles.toggleBtn, chartStyle === opt && styles.toggleActive]}>
                                    <Text style={[styles.toggleText, chartStyle === opt && styles.toggleTextActive]}>
                                        {opt === 'north' ? 'North Indian' : 'South Indian'}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>
                    <View style={[styles.row, styles.rowBorder]}>
                        <Text style={styles.rowLabel}>Language</Text>
                        <View style={styles.toggleRow}>
                            {(['en', 'hi'] as const).map(opt => (
                                <Pressable key={opt} onPress={() => setLanguage(opt)}
                                    style={[styles.toggleBtn, language === opt && styles.toggleActive]}>
                                    <Text style={[styles.toggleText, language === opt && styles.toggleTextActive]}>
                                        {opt === 'en' ? 'English' : 'हिन्दी'}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.rowLabel}>Show Degrees</Text>
                        <View style={styles.toggleRow}>
                            <Pressable onPress={() => setShowDegrees(true)}
                                style={[styles.toggleBtn, showDegrees && styles.toggleActive]}>
                                <Text style={[styles.toggleText, showDegrees && styles.toggleTextActive]}>On</Text>
                            </Pressable>
                            <Pressable onPress={() => setShowDegrees(false)}
                                style={[styles.toggleBtn, !showDegrees && styles.toggleActive]}>
                                <Text style={[styles.toggleText, !showDegrees && styles.toggleTextActive]}>Off</Text>
                            </Pressable>
                        </View>
                    </View>
                </GlassCard>

                {/* Actions */}
                <Text style={styles.groupLabel}>ACTIONS</Text>
                <GlassCard style={styles.tableCard}>
                    <Pressable style={[styles.row, styles.rowBorder]} onPress={() => router.push('/onboarding/birth-details')}>
                        <Text style={styles.rowLabel}>Edit Birth Details</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>✎</Text>
                    </Pressable>
                    <Pressable style={[styles.row, styles.rowBorder]} onPress={() => { clearCurrentChart(); router.push('/onboarding/birth-details'); }}>
                        <Text style={styles.rowLabel}>Generate New Chart</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.primary }]}>→</Text>
                    </Pressable>
                    <Pressable style={styles.row} onPress={() => router.push('/onboarding')}>
                        <Text style={styles.rowLabel}>Return to Onboarding</Text>
                        <Text style={[styles.rowValue, { color: colors.light.accent.warm }]}>→</Text>
                    </Pressable>
                </GlassCard>

                {/* Version Footer */}
                <View style={styles.footer}>
                    <View style={styles.footerDivider} />
                    <Text style={styles.footerTitle}>Drishti v1.0</Text>
                    <Text style={styles.footerSub}>Computational Vedic Astrology</Text>
                    <Text style={styles.footerSub}>Powered by Swiss Ephemeris · Lahiri Ayanamsa</Text>
                </View>
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 20, paddingBottom: 56, maxWidth: 600, width: '100%', alignSelf: 'center' },

    // ─── Hero ───
    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 4px 24px rgba(95, 95, 107, 0.12), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#5F5F6B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#2A2A35',
        ...(Platform.OS === 'web' ? { backgroundImage: 'linear-gradient(135deg, #1A1A2E 0%, #2A2A3D 35%, #45455E 70%, #6B6B8A 100%)' } as any : {}),
    },
    heroIconRing: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center',
        marginBottom: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.20)',
    },
    heroIcon: { fontSize: 28, color: '#FFFFFF' },
    heroTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 36, color: '#FFFFFF', fontWeight: '400', marginBottom: 8, textAlign: 'center',
    },
    heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.55)', fontWeight: '400', textAlign: 'center' },
    headerRow: { flexDirection: 'row', gap: 14, marginBottom: 28 },
    accentBar: { width: 4, backgroundColor: '#1A73E8', borderRadius: 2 },
    groupLabel: {
        fontSize: 11, letterSpacing: 1.5, color: '#AEAEB2',
        fontWeight: '700', marginBottom: 10, marginTop: 24, marginLeft: 4,
        textTransform: 'uppercase' as any,
    },
    tableCard: { padding: 0, overflow: 'hidden', borderRadius: 20 },
    row: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingVertical: 16, paddingHorizontal: 18,
    },
    rowBorder: { borderBottomWidth: 1, borderColor: 'rgba(0, 0, 0, 0.04)' },
    rowLabel: { fontSize: 15, color: '#1D1D1F', fontWeight: '500' },
    rowValue: { fontSize: 14, fontWeight: '500', color: '#6E6E73' },
    toggleRow: { flexDirection: 'row', gap: 6 },
    toggleBtn: {
        paddingHorizontal: 14, paddingVertical: 7, borderRadius: 9999,
        borderWidth: 1.5, borderColor: 'rgba(0, 0, 0, 0.08)',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        ...(Platform.OS === 'web' ? {
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
        } as any : {}),
    },
    toggleActive: {
        backgroundColor: '#1A73E8',
        borderColor: '#1A73E8',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 2px 6px rgba(26, 115, 232, 0.20)',
        } as any : {}),
    },
    toggleText: { fontSize: 12, color: '#6E6E73', fontWeight: '600' },
    toggleTextActive: { color: '#FFFFFF' },
    footer: {
        alignItems: 'center', marginTop: 48, paddingVertical: 24, gap: 6,
    },
    footerDivider: {
        width: 40, height: 2, backgroundColor: 'rgba(0, 0, 0, 0.06)', borderRadius: 1, marginBottom: 16,
    },
    footerTitle: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 16, fontWeight: '400', color: '#1D1D1F',
    },
    footerSub: { fontSize: 12, color: '#AEAEB2', fontWeight: '400' },
});

