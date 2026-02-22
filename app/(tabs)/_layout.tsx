import { Tabs, useRouter, usePathname } from "expo-router";
import { View, Text, Platform, StyleSheet, useWindowDimensions, Pressable } from "react-native";
import React from "react";
import { colors } from "../../src/theme";
import { useChartStore } from "../../src/store/chart-store";

const IS_WEB = Platform.OS === 'web';

/** Top Logo for Sidebar */
function SidebarLogo() {
    return (
        <View style={styles.sidebarLogoWrap}>
            <View style={styles.sidebarLogoIcon}>
                <Text style={styles.sidebarLogoText}>❂</Text>
            </View>
            <View>
                <Text style={styles.sidebarLogoTitle}>Drishti</Text>
                <Text style={styles.sidebarLogoSub}>Vedic Astrology</Text>
            </View>
        </View>
    );
}

/** User/Context Footer for Sidebar */
function SidebarFooter() {
    const { currentChart } = useChartStore();
    return (
        <View style={styles.sidebarFooter}>
            <View style={styles.footerDivider} />
            <View style={styles.footerContent}>
                <View style={styles.userAvatar}>
                    <Text style={styles.avatarChar}>
                        {currentChart?.birthData.place.name.charAt(0) || 'D'}
                    </Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.footerChartName} numberOfLines={1}>
                        {currentChart?.birthData.place.name.split(',')[0] || 'Guest Chart'}
                    </Text>
                    <Text style={styles.footerStatus}> লাহিরি (Lahiri)</Text>
                </View>
            </View>
        </View>
    );
}

/** Desktop Sidebar Component */
function CustomSidebar({ state, descriptors, navigation }: any) {
    return (
        <View style={styles.sidebarContainer}>
            <SidebarLogo />

            <View style={styles.sidebarNav}>
                {state.routes.map((route: any, index: number) => {
                    const { options } = descriptors[route.key];
                    const label = options.tabBarLabel !== undefined ? options.tabBarLabel : options.title !== undefined ? options.title : route.name;
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                        if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
                    };

                    const Icon = options.tabBarIcon;

                    return (
                        <Pressable key={route.key} onPress={onPress} style={[styles.sidebarItem, isFocused && styles.sidebarItemActive]}>
                            <View style={styles.sidebarIconWrap}>
                                {Icon && Icon({ focused: isFocused, color: isFocused ? '#1A73E8' : '#AEAEB2', size: 20 })}
                            </View>
                            <Text style={[styles.sidebarLabel, isFocused && styles.sidebarLabelActive]}>
                                {label}
                            </Text>
                            {isFocused && <View style={styles.activeIndicator} />}
                        </Pressable>
                    );
                })}
            </View>

            <SidebarFooter />
        </View>
    );
}

/** Simple icon for mobile tab bar */
function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
    return (
        <View style={[styles.mobileIconWrap, focused && styles.mobileIconActive]}>
            <Text style={[styles.mobileIconText, focused ? styles.iconActive : styles.iconInactive]}>
                {icon}
            </Text>
        </View>
    );
}

export default function TabLayout() {
    const dimensions = IS_WEB ? useWindowDimensions() : { width: 0, height: 0 };
    const isDesktop = IS_WEB && dimensions.width >= 860;

    return (
        <Tabs
            tabBar={isDesktop ? (props) => <CustomSidebar {...props} /> : undefined}
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: '#F8F6F1' },

                // ─── Layout ───
                tabBarPosition: isDesktop ? 'left' : 'bottom',
                tabBarLabelPosition: isDesktop ? 'beside-icon' : 'below-icon',

                // ─── Mobile Tab Bar Styling ───
                tabBarActiveTintColor: '#1A73E8',
                tabBarInactiveTintColor: '#AEAEB2',
                tabBarStyle: !isDesktop ? {
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderTopColor: 'rgba(0, 0, 0, 0.06)',
                    borderTopWidth: StyleSheet.hairlineWidth,
                    height: Platform.OS === 'ios' ? 88 : 68,
                    paddingTop: 8,
                    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
                    ...(IS_WEB ? {
                        backdropFilter: 'blur(40px)',
                        boxShadow: '0 -8px 24px rgba(0,0,0,0.03)',
                    } as any : {}),
                } : { display: 'none' }, // Desktop uses custom sidebar
            }}
        >
            <Tabs.Screen name="index"
                options={{
                    title: "Home",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>⌂</Text> : <TabIcon icon="⌂" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="chart"
                options={{
                    title: "Chart",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>◈</Text> : <TabIcon icon="◈" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="dasha"
                options={{
                    title: "Dasha",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>◎</Text> : <TabIcon icon="◎" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="panchang"
                options={{
                    title: "Panchang",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>☉</Text> : <TabIcon icon="☉" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="saved"
                options={{
                    title: "Saved",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>◨</Text> : <TabIcon icon="◨" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="match"
                options={{
                    title: "Match",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>⟡</Text> : <TabIcon icon="⟡" focused={props.focused} />,
                }}
            />
            <Tabs.Screen name="settings"
                options={{
                    title: "Settings",
                    tabBarIcon: (props) => isDesktop ? <Text style={{ fontSize: 18, color: props.color }}>⊛</Text> : <TabIcon icon="⊛" focused={props.focused} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    // ─── Sidebar Styles ───
    sidebarContainer: {
        width: 260,
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRightWidth: 1,
        borderRightColor: 'rgba(0,0,0,0.06)',
        paddingVertical: 32,
        paddingHorizontal: 16,
    },
    sidebarLogoWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 48,
        paddingHorizontal: 12,
    },
    sidebarLogoIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#2E1A5E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sidebarLogoText: {
        fontSize: 22,
        color: '#FFFFFF',
    },
    sidebarLogoTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1D1D1F',
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', serif" : undefined,
    },
    sidebarLogoSub: {
        fontSize: 10,
        letterSpacing: 1,
        color: '#AEAEB2',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    sidebarNav: {
        flex: 1,
        gap: 4,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 14,
        gap: 12,
        ...(IS_WEB ? { cursor: 'pointer', transition: 'all 0.2s ease' } as any : {}),
    },
    sidebarItemActive: {
        backgroundColor: 'rgba(26, 115, 232, 0.08)',
    },
    sidebarIconWrap: {
        width: 24,
        alignItems: 'center',
    },
    sidebarLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4A4A4F',
    },
    sidebarLabelActive: {
        color: '#1A73E8',
        fontWeight: '700',
    },
    activeIndicator: {
        position: 'absolute',
        right: 0,
        width: 4,
        height: 20,
        backgroundColor: '#1A73E8',
        borderRadius: 2,
    },

    // ─── Sidebar Footer ───
    sidebarFooter: {
        marginTop: 'auto',
    },
    footerDivider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.04)',
        marginVertical: 24,
    },
    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
    },
    userAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.light.accent.light,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.light.border.primary,
    },
    avatarChar: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.light.accent.primary,
    },
    footerChartName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1D1D1F',
    },
    footerStatus: {
        fontSize: 10,
        color: '#AEAEB2',
        fontWeight: '500',
    },

    // ─── Mobile Tab Icon ───
    mobileIconWrap: {
        width: 44,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mobileIconActive: {
        backgroundColor: 'rgba(26, 115, 232, 0.10)',
    },
    mobileIconText: {
        fontSize: 18,
    },
    iconActive: {
        color: '#1A73E8',
    },
    iconInactive: {
        color: '#AEAEB2',
    },
});
