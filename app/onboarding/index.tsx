import { View, Text, StyleSheet, Pressable, Platform, TextInput, ScrollView, useWindowDimensions } from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import { useAuthStore } from "../../src/store/auth-store";

const FEATURES = [
    { icon: '◈', label: 'Birth Chart', desc: 'Active planetary positions & drishti aspects', gradient: ['#1A6B5A', '#0F4D3D'], bg: 'rgba(26, 107, 90, 0.08)' },
    { icon: '◉', label: 'Divisional Charts', desc: 'D9, D10, D60 & more sub-charts', gradient: ['#6B4FC0', '#4A3590'], bg: 'rgba(107, 79, 192, 0.08)' },
    { icon: '◎', label: 'Dasha Timeline', desc: 'Vimshottari 120-year cycle breakdown', gradient: ['#C2674A', '#9C4F38'], bg: 'rgba(194, 103, 74, 0.08)' },
    { icon: '☉', label: 'Panchang', desc: 'Daily Tithi, Nakshatra, Yara', gradient: ['#8B7020', '#6B5518'], bg: 'rgba(139, 112, 32, 0.08)' },
];

const Hero = ({ isLargeScreen }: { isLargeScreen: boolean }) => (
    <View style={isLargeScreen ? styles.heroSection : styles.heroCard}>
        <View style={isLargeScreen ? styles.heroSideContent : styles.heroGradient}>
            <View style={styles.heroIconRing}>
                <Text style={styles.heroSymbol}>✧</Text>
            </View>
            <Text style={styles.title}>Drishti</Text>
            <Text style={styles.subtitle}>
                Advanced Vedic computations and interactive{'\n'}charting for the modern practitioner.
            </Text>
        </View>
    </View>
);

export default function OnboardingScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 900;
    const router = useRouter();
    const { user, login, logout } = useAuthStore();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const handleAuth = () => {
        console.log("Attempting auth for:", name);
        if (!name.trim()) return;
        login(name.trim(), email.trim());
        router.push("/onboarding/birth-details");
    };

    const handleContinueGuest = () => {
        console.log("Continuing as guest");
        router.push("/onboarding/birth-details");
    };

    return (
        <PremiumBackground>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[styles.container, isLargeScreen && { maxWidth: 1100 }]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={isLargeScreen ? styles.layoutColumns : null}>
                    <Hero isLargeScreen={isLargeScreen} />

                    <View style={isLargeScreen ? styles.formSection : null}>
                        <GlassCard style={styles.authCard} variant="accent" accentColor={colors.light.accent.primary}>
                            {user ? (
                                <View style={styles.authContent}>
                                    <View style={styles.userBadge}>
                                        <Text style={styles.userBadgeText}>{user.name.charAt(0).toUpperCase()}</Text>
                                    </View>
                                    <Text style={styles.welcomeTitle}>Welcome back, {user.name.split(' ')[0]}</Text>
                                    <Text style={styles.welcomeSubtitle}>Ready to explore the cosmic alignments?</Text>

                                    <Pressable
                                        style={styles.primaryBtn}
                                        onPress={() => router.push("/(tabs)")}
                                    >
                                        <Text style={styles.primaryBtnText}>Resume Journey</Text>
                                    </Pressable>

                                    <Pressable style={styles.logoutBtn} onPress={logout}>
                                        <Text style={styles.logoutBtnText}>Sign out to create a new profile</Text>
                                    </Pressable>
                                </View>
                            ) : (
                                <View style={styles.authContent}>
                                    <Text style={styles.authTitle}>Begin Your Journey</Text>
                                    <Text style={styles.authSubtitle}>Create a profile to save multiple birth charts</Text>

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.inputLabel}>Name or Nickname *</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="e.g. Arjuna"
                                            placeholderTextColor={colors.light.text.tertiary}
                                            value={name}
                                            onChangeText={setName}
                                            autoCorrect={false}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.inputLabel}>Email (Optional)</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="For future premium features"
                                            placeholderTextColor={colors.light.text.tertiary}
                                            value={email}
                                            onChangeText={setEmail}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                    </View>

                                    <Pressable
                                        style={[styles.primaryBtn, !name.trim() && styles.primaryBtnDisabled]}
                                        onPress={handleAuth}
                                        disabled={!name.trim()}
                                    >
                                        <Text style={styles.primaryBtnText}>Create Profile</Text>
                                        <Text style={styles.btnArrow}>→</Text>
                                    </Pressable>

                                    <View style={styles.divider}>
                                        <View style={styles.dividerLine} />
                                        <Text style={styles.dividerText}>or</Text>
                                        <View style={styles.dividerLine} />
                                    </View>

                                    <Pressable style={styles.secondaryBtn} onPress={handleContinueGuest}>
                                        <Text style={styles.secondaryBtnText}>Continue as Guest</Text>
                                    </Pressable>
                                </View>
                            )}
                        </GlassCard>

                        <View style={styles.featureContainer}>
                            <Text style={styles.featureHeader}>Professional Tools Included</Text>
                            <View style={styles.featureGrid}>
                                {FEATURES.map((f, idx) => (
                                    <View key={idx} style={[styles.featureCard, { backgroundColor: f.bg }]}>
                                        <View style={[styles.featureIconWrap, { backgroundColor: f.gradient[0] }]}>
                                            <Text style={styles.featureIcon}>{f.icon}</Text>
                                        </View>
                                        <View style={styles.featureContent}>
                                            <Text style={styles.featureLabel}>{f.label}</Text>
                                            <Text style={styles.featureDesc}>{f.desc}</Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    scroll: { flex: 1 },
    container: {
        paddingHorizontal: 20, paddingTop: Platform.OS === 'web' ? 40 : 60,
        paddingBottom: 60, maxWidth: 580, width: '100%', alignSelf: 'center',
    },
    layoutColumns: { flexDirection: 'row', gap: 60, alignItems: 'center' },
    heroSection: { flex: 1, paddingRight: 20 },
    formSection: { flex: 1.1 },

    // ─── Hero ───
    heroCard: {
        borderRadius: 32, overflow: 'hidden', marginBottom: 32,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 40px rgba(26, 115, 232, 0.18), 0 2px 6px rgba(0,0,0,0.06)',
        } as any : { shadowColor: '#1A73E8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.20, shadowRadius: 24, elevation: 10 }),
    },
    heroGradient: {
        paddingVertical: 56, paddingHorizontal: 32, alignItems: 'center',
        backgroundColor: '#0D1B2A',
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(145deg, #0D1B2A 0%, #1A3650 25%, #2D5F8B 50%, #4A90D9 75%, #7CB8F0 100%)',
        } as any : {}),
    },
    heroSideContent: { alignItems: 'flex-start' },
    heroIconRing: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center',
        marginBottom: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
    },
    heroSymbol: { fontSize: 28, color: '#FFFFFF' },
    title: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: 52, fontWeight: '400', color: '#1D1D1F',
        letterSpacing: -1, marginBottom: 12, textAlign: Platform.OS === 'web' ? 'left' : 'center',
    },
    subtitle: {
        fontSize: 15, color: '#6E6E73',
        lineHeight: 24, textAlign: Platform.OS === 'web' ? 'left' : 'center', maxWidth: '90%',
    },

    // ─── Auth Card ───
    authCard: {
        marginBottom: 24, padding: 6, borderRadius: 30,
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 12px 48px rgba(26, 115, 232, 0.08), 0 0 0 1px rgba(255,255,255,0.4) inset',
        } as any : {}),
    },
    authContent: {
        padding: 24, borderRadius: 24, backgroundColor: 'rgba(255, 255, 255, 0.6)',
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.4)',
    },
    userBadge: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: colors.light.accent.light,
        justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: 16,
        borderWidth: 2, borderColor: colors.light.accent.primary,
    },
    userBadgeText: { fontSize: 28, fontWeight: '700', color: colors.light.accent.primary },
    welcomeTitle: { fontSize: 24, fontWeight: '700', color: colors.light.text.primary, textAlign: 'center', marginBottom: 6 },
    welcomeSubtitle: { fontSize: 14, color: colors.light.text.secondary, textAlign: 'center', marginBottom: 24 },
    authTitle: { fontSize: 22, fontWeight: '700', color: colors.light.text.primary, marginBottom: 6, textAlign: 'center' },
    authSubtitle: { fontSize: 13, color: colors.light.text.secondary, marginBottom: 28, textAlign: 'center' },
    inputGroup: { marginBottom: 20 },
    inputLabel: { fontSize: 12, fontWeight: '700', color: colors.light.text.tertiary, marginBottom: 8, paddingLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: {
        backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.light.border.primary, borderRadius: 12,
        paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: colors.light.text.primary,
        ...(Platform.OS === 'web' ? { boxShadow: '0 2px 8px rgba(0,0,0,0.02)', transition: 'all 0.2s ease' } as any : {}),
    },
    primaryBtn: {
        backgroundColor: colors.light.accent.primary, paddingVertical: 16, paddingHorizontal: 24,
        borderRadius: 14, width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
        gap: 8, marginTop: 8,
        ...(Platform.OS === 'web' ? {
            backgroundImage: 'linear-gradient(135deg, #1A7A66, #145A4A)',
            boxShadow: '0 4px 16px rgba(26, 107, 90, 0.2), 0 0 0 1px rgba(255,255,255,0.08) inset',
            cursor: 'pointer',
        } as any : {}),
    },
    primaryBtnDisabled: { opacity: 0.4 },
    primaryBtnText: { fontSize: 16, color: colors.light.text.inverse, fontWeight: '700' },
    btnArrow: { fontSize: 18, color: 'rgba(255,255,255,0.7)' },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
    dividerLine: { flex: 1, height: 1, backgroundColor: colors.light.border.secondary },
    dividerText: { fontSize: 12, fontWeight: '600', color: colors.light.text.tertiary, textTransform: 'uppercase' },
    secondaryBtn: {
        paddingVertical: 14, width: '100%', alignItems: 'center', borderWidth: 1.5,
        borderColor: colors.light.border.primary, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.4)',
        ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 0.2s' } as any : {}),
    },
    secondaryBtnText: { fontSize: 15, fontWeight: '600', color: colors.light.text.secondary },
    logoutBtn: { marginTop: 20, paddingVertical: 10, alignItems: 'center' },
    logoutBtnText: { fontSize: 13, color: colors.light.semantic.malefic, fontWeight: '600', textDecorationLine: 'underline' },

    featureContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.4)', borderRadius: 24, padding: 24,
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    featureHeader: {
        fontSize: 12, fontWeight: '700', color: '#8E8E93', textAlign: 'center',
        marginBottom: 20, letterSpacing: 2, textTransform: 'uppercase',
    },
    featureGrid: { gap: 12 },
    featureCard: {
        flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 16, padding: 16,
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.5)', backgroundColor: 'rgba(255,255,255,0.3)',
    },
    featureIconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    featureIcon: { fontSize: 20, color: '#FFFFFF' },
    featureContent: { flex: 1 },
    featureLabel: { fontSize: 15, fontWeight: '700', color: colors.light.text.primary, marginBottom: 3 },
    featureDesc: { fontSize: 13, color: colors.light.text.secondary, lineHeight: 18 },
});
