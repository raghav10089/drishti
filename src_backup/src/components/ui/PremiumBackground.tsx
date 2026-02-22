import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from "react-native";

interface PremiumBackgroundProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}

/**
 * Premium background with ambient gradient orbs on web.
 * Clean parchment on native.
 */
export default function PremiumBackground({ children, style }: PremiumBackgroundProps) {
    return (
        <View style={[styles.container, style]}>
            {/* Ambient gradient orbs — web only */}
            {Platform.OS === 'web' && (
                <>
                    <View style={styles.orbBlue as any} />
                    <View style={styles.orbPurple as any} />
                    <View style={styles.orbGold as any} />
                </>
            )}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F6F1',
        position: 'relative',
        overflow: 'hidden',
    },
    orbBlue: {
        position: 'absolute',
        top: -80,
        right: -120,
        width: 400,
        height: 400,
        borderRadius: 200,
        backgroundColor: 'rgba(26, 115, 232, 0.04)',
        ...(Platform.OS === 'web' ? {
            filter: 'blur(80px)',
            pointerEvents: 'none',
        } as any : {}),
    },
    orbPurple: {
        position: 'absolute',
        bottom: 100,
        left: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(175, 82, 222, 0.035)',
        ...(Platform.OS === 'web' ? {
            filter: 'blur(60px)',
            pointerEvents: 'none',
        } as any : {}),
    },
    orbGold: {
        position: 'absolute',
        top: '40%' as any,
        right: '10%' as any,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: 'rgba(255, 179, 64, 0.03)',
        ...(Platform.OS === 'web' ? {
            filter: 'blur(70px)',
            pointerEvents: 'none',
        } as any : {}),
    },
});
