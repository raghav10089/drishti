import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore, SavedChart } from '../../src/store/auth-store';
import { useChartStore } from '../../src/store/chart-store';
import PremiumBackground from '../../src/components/ui/PremiumBackground';
import GlassCard from '../../src/components/ui/GlassCard';
import EmptyState from '../../src/components/ui/EmptyState';
import { colors } from '../../src/theme/index';

export default function SavedChartsScreen() {
    const router = useRouter();
    const { savedCharts, deleteChart } = useAuthStore();
    const { generateChart } = useChartStore();

    const handleLoadChart = async (chart: SavedChart) => {
        await generateChart({
            date: chart.date,
            time: chart.time,
            place: chart.place,
            timeUnknown: false
        });
        router.push('/chart');
    };

    return (
        <PremiumBackground>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                {/* ─── Hero Header ─── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroGradient}>
                        <View style={styles.heroIconRing}>
                            <Text style={styles.heroIcon}>◨</Text>
                        </View>
                        <Text style={styles.heroTitle}>Saved Charts</Text>
                        <Text style={styles.heroSub}>Your celestial library</Text>
                    </View>
                </View>

                {savedCharts.length === 0 ? (
                    <EmptyState
                        icon="📚"
                        title="No Saved Charts Yet"
                        description="Charts you save will appear here for quick access. Generate a chart to get started."
                    />
                ) : (
                    <View style={styles.grid}>
                        {savedCharts.map((chart) => (
                            <GlassCard key={chart.id} style={styles.card} variant="accent" accentColor={colors.light.accent.primary}>
                                <Pressable
                                    style={styles.cardContent}
                                    onPress={() => handleLoadChart(chart)}
                                >
                                    <View style={styles.cardHeader}>
                                        <Text style={styles.chartName}>{chart.name}</Text>
                                        <Pressable
                                            style={styles.deleteBtn}
                                            onPress={() => deleteChart(chart.id)}
                                        >
                                            <Text style={styles.deleteIcon}>×</Text>
                                        </Pressable>
                                    </View>

                                    <View style={styles.metaData}>
                                        <Text style={styles.metaText}>📅 {chart.date} at {chart.time}</Text>
                                        <Text style={styles.metaText}>📍 {chart.place.name}</Text>
                                    </View>

                                    {chart.notes && (
                                        <Text style={styles.notes} numberOfLines={2}>
                                            "{chart.notes}"
                                        </Text>
                                    )}
                                </Pressable>
                            </GlassCard>
                        ))}
                    </View>
                )}
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: {
        padding: 20, paddingBottom: 56,
        maxWidth: 860, width: '100%', alignSelf: 'center',
    },

    // ─── Hero ───
    heroCard: {
        borderRadius: 28, overflow: 'hidden', marginBottom: 24, marginTop: Platform.OS === 'web' ? 0 : 20,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 4px 24px rgba(26, 107, 90, 0.12), 0 1px 4px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#1A6B5A', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 8 }),
    },
    heroGradient: {
        paddingVertical: 44, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#0F3D2E',
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(135deg, #0A2E20 0%, #1A5E45 35%, #2D8B6A 70%, #4DB890 100%)',
        } as any : {}),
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
    heroSub: { fontSize: 15, color: 'rgba(255,255,255,0.60)', textAlign: 'center' },

    // ─── Grid ───
    grid: { gap: 12 },
    card: { padding: 0, borderRadius: 20 },
    cardContent: {
        padding: 22,
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'background-color 0.15s ease' } as any : {}),
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    chartName: { fontSize: 17, fontWeight: '700', color: '#1D1D1F' },
    deleteBtn: { padding: 6, borderRadius: 8, opacity: 0.5 },
    deleteIcon: { fontSize: 22, lineHeight: 22, color: '#EA4335' },
    metaData: { gap: 6, marginBottom: 12 },
    metaText: { fontSize: 14, color: '#6E6E73' },
    notes: {
        fontSize: 13, color: '#AEAEB2', fontStyle: 'italic',
        backgroundColor: 'rgba(0,0,0,0.02)', padding: 12, borderRadius: 12,
    },
});
