import { Platform } from 'react-native';

export const spacing = {
    screenPadding: 20,
    cardPadding: 16,
    cardBorderRadius: 16,
    cardShadowLight: Platform.OS === 'web' ? {
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    } : {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2,
    },
    betweenCards: 12,
    sectionSpacing: 32,
    bottomNavHeight: 84,
    minTouchTarget: 44,
};
