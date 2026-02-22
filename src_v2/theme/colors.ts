/**
 * Drishti Design System — Consultant-Grade Color Tokens
 * 
 * Inspired by premium editorial design (Google Material 3, McKinsey reports).
 * Warm paper base, forest-teal accents, clean data hierarchy.
 */

export const colors = {
    light: {
        background: {
            primary: '#F7F6F3',     // Warm parchment base
            secondary: '#EFEEE9',   // Slightly darker card hover
            surface: '#FFFFFF',     // Pure white cards
            elevated: '#FFFFFF',    // Elevated surfaces
        },
        text: {
            primary: '#1B1B1E',     // Rich near-black
            secondary: '#5F5F6B',   // Sophisticated mid-gray
            tertiary: '#9C9CA8',    // Subtle label gray
            inverse: '#FFFFFF',     // White on dark fills
        },
        accent: {
            primary: '#1A6B5A',     // Deep forest teal
            dark: '#135248',        // Darker teal for hover
            light: '#E8F5F0',       // Very light teal wash
            warm: '#C2674A',        // Terracotta warm accent
            warmLight: '#FDF0EC',   // Light terracotta wash
        },
        border: {
            primary: '#E3E1DC',     // Warm gray border
            secondary: '#F0EFEB',   // Lighter divider
            accent: '#B8D8CE',      // Teal-tinted border
        },
        semantic: {
            benefic: '#1A6B5A',     // Teal for positive
            malefic: '#C2674A',     // Terracotta for caution
            neutral: '#5F5F6B',     // Gray for neutral
            highlight: '#F5E6A3',   // Warm yellow highlight
        },
        chart: {
            lines: '#D0CEC8',      // Subtle chart gridlines
            accent: '#1A6B5A',     // Active house fill
            text: '#1B1B1E',       // Chart text
        },
        shadow: {
            sm: 'rgba(0, 0, 0, 0.04)',
            md: 'rgba(0, 0, 0, 0.06)',
            lg: 'rgba(0, 0, 0, 0.08)',
        },
    },
};
