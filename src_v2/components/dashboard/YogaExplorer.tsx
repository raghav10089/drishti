import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import GlassCard from '../ui/GlassCard';
import { YogaResult } from '../../engine/types';
import { colors } from '../../theme';

interface YogaExplorerProps {
    yogas: YogaResult[];
}

export default function YogaExplorer({ yogas }: YogaExplorerProps) {
    if (!yogas || yogas.length === 0) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Planetary Yogas</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{yogas.length} Found</Text>
                </View>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {yogas.map((yoga, idx) => (
                    <GlassCard
                        key={idx}
                        style={styles.card}
                        variant="accent"
                        accentColor={yoga.level === 'positive' ? colors.light.accent.primary : colors.light.semantic.malefic}
                    >
                        <View style={styles.cardHeader}>
                            <Text style={styles.yogaName}>{yoga.name}</Text>
                            <View style={[
                                styles.levelDot,
                                { backgroundColor: yoga.level === 'positive' ? '#4CAF50' : '#F44336' }
                            ]} />
                        </View>
                        <Text style={styles.description} numberOfLines={3}>
                            {yoga.description}
                        </Text>
                        <View style={styles.planetsRow}>
                            {yoga.planets?.map((p, pIdx) => (
                                <View key={pIdx} style={styles.planetBadge}>
                                    <Text style={styles.planetText}>{p}</Text>
                                </View>
                            ))}
                        </View>
                    </GlassCard>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.light.text.primary,
    },
    badge: {
        backgroundColor: colors.light.accent.light,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 99,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: colors.light.accent.primary,
    },
    scrollContent: {
        paddingHorizontal: 4,
        gap: 16,
    },
    card: {
        width: 260,
        padding: 20,
        borderRadius: 24,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    yogaName: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.light.text.primary,
    },
    levelDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    description: {
        fontSize: 13,
        color: colors.light.text.secondary,
        lineHeight: 18,
        marginBottom: 16,
    },
    planetsRow: {
        flexDirection: 'row',
        gap: 6,
    },
    planetBadge: {
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    planetText: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.light.text.tertiary,
    },
});
