import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from "react-native";
import { colors } from "../../theme/index";

interface CardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    variant?: 'default' | 'outlined' | 'flush' | 'accent';
    accentColor?: string;
}

/**
 * Premium frosted glass card — Apple vibrancy meets Google Material You.
 * Layered shadows, translucent backdrop, smooth hover lift.
 */
export default function GlassCard({ children, style, variant = 'default', accentColor }: CardProps) {
    return (
        <View
            style={[
                styles.base,
                variant === 'outlined' && styles.outlined,
                variant === 'flush' && styles.flush,
                variant === 'accent' && [styles.accent, accentColor ? { borderTopColor: accentColor } : null],
                style,
            ]}
            {...(Platform.OS === 'web' ? { className: 'hover-lift' } : {})}
        >
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    base: {
        backgroundColor: Platform.OS === 'web' ? 'rgba(255, 255, 255, 0.72)' : '#FFFFFF',
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.6)',
        ...(Platform.OS === 'web' ? {
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            boxShadow: '0 0.5px 0 rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.04), 0 8px 32px rgba(0,0,0,0.04)',
            transition: 'box-shadow 0.25s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)',
        } as any : {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 3,
        }),
        overflow: 'hidden',
    },
    outlined: {
        backgroundColor: 'transparent',
        borderColor: 'rgba(0, 0, 0, 0.08)',
        ...(Platform.OS === 'web' ? {
            backdropFilter: 'none',
            boxShadow: 'none',
        } as any : {
            shadowOpacity: 0,
            elevation: 0,
        }),
    },
    flush: {
        borderRadius: 0,
        borderLeftWidth: 0,
        borderRightWidth: 0,
        padding: 20,
    },
    accent: {
        borderTopWidth: 3,
        borderTopColor: colors.light.accent.primary,
    },
});
