import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../theme/index';
import GlassCard from './GlassCard';

interface Props {
    icon?: string;
    title: string;
    description: string;
    actionLabel?: string;
    actionRoute?: string;
}

export default function EmptyState({
    icon = '✨',
    title,
    description,
    actionLabel = 'Generate Chart',
    actionRoute = '/onboarding/birth-details'
}: Props) {
    const router = useRouter();

    return (
        <GlassCard style={styles.card}>
            {/* Gradient icon backdrop */}
            <View style={styles.iconRing}>
                <View style={styles.iconInner}>
                    <Text style={styles.icon}>{icon}</Text>
                </View>
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.desc}>{description}</Text>

            {actionLabel && actionRoute && (
                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                    ]}
                    onPress={() => router.push(actionRoute as any)}
                >
                    <Text style={styles.buttonText}>{actionLabel}</Text>
                </Pressable>
            )}
        </GlassCard>
    );
}

const styles = StyleSheet.create({
    card: {
        alignItems: 'center',
        paddingVertical: 56,
        paddingHorizontal: 32,
        marginTop: 24,
    },
    iconRing: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: 'rgba(26, 115, 232, 0.06)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(135deg, rgba(26, 115, 232, 0.10), rgba(175, 82, 222, 0.08))',
        } as any : {}),
    },
    iconInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        } as any : {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
        }),
    },
    icon: {
        fontSize: 28,
    },
    title: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 24,
        fontWeight: '700',
        color: '#1D1D1F',
        marginBottom: 10,
        textAlign: 'center',
    },
    desc: {
        fontSize: 15,
        color: '#6E6E73',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
        maxWidth: 340,
        fontWeight: '400',
    },
    button: {
        backgroundColor: '#1A73E8',
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 9999,
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 4px 12px rgba(26, 115, 232, 0.20)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
        } as any : {
            shadowColor: '#1A73E8',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 4,
        }),
    },
    buttonPressed: {
        opacity: 0.9,
        transform: [{ scale: 0.97 }],
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 15,
        letterSpacing: 0.3,
    },
});
