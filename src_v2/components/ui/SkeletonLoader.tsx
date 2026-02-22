import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';

interface SkeletonProps {
    width?: number | string;
    height?: number | string;
    borderRadius?: number;
    style?: any;
}

/**
 * Animated skeleton loader with Apple-style gentle pulse + shimmer on web.
 */
export default function SkeletonLoader({ width = '100%', height = 20, borderRadius = 10, style }: SkeletonProps) {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.6,
                    duration: 1000,
                    useNativeDriver: Platform.OS !== 'web',
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 1000,
                    useNativeDriver: Platform.OS !== 'web',
                })
            ])
        ).start();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                { width, height, borderRadius, opacity },
                style,
            ]}
            {...(Platform.OS === 'web' ? { className: 'shimmer' } : {})}
        />
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    }
});
