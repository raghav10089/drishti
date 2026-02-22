import { Stack } from "expo-router";
import { Platform } from "react-native";
import { useEffect } from "react";

// Import global CSS for web platform
if (Platform.OS === 'web') {
    require('../assets/global.css');
}

export default function RootLayout() {
    return (
        <Stack screenOptions={{
            headerShown: false,
            // @ts-ignore web animation
            animation: 'fade',
        }} />
    );
}
