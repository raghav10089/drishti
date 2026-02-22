import { View, Text, StyleSheet, Pressable, TextInput, Platform, FlatList, KeyboardAvoidingView, ScrollView, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { useState, useMemo, useEffect } from "react";
import { colors, spacing } from "../../src/theme/index";
import PremiumBackground from "../../src/components/ui/PremiumBackground";
import GlassCard from "../../src/components/ui/GlassCard";
import { useChartStore } from "../../src/store/chart-store";
import { CITIES, CityEntry } from "../../src/data/cities";

// --- Moved Picker Component OUTSIDE to prevent recreation and focus loss ---
interface PickerProps {
    type: string;
    data: string[];
    value: string;
    setValue: (val: string) => void;
    activePicker: string | null;
    setActivePicker: (type: string | null) => void;
    keyboardType?: any;
    maxLength?: number;
}

const Picker = ({ type, data, value, setValue, activePicker, setActivePicker, keyboardType = "numeric", maxLength }: PickerProps) => {
    const isOpen = activePicker === type;

    return (
        <View style={{ flex: 1, zIndex: isOpen ? 100 : 1 }}>
            <View style={[styles.pickerBtn, isOpen && { borderColor: colors.light.accent.primary }]}>
                <TextInput
                    style={[styles.pickerText, { flex: 1 }]}
                    value={String(value)}
                    onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9]/g, '');
                        if (maxLength && sanitized.length > maxLength) return;
                        setValue(sanitized);
                    }}
                    keyboardType={keyboardType}
                    maxLength={maxLength}
                    selectTextOnFocus
                    placeholder={type.toUpperCase()}
                />
                <Pressable
                    style={{ padding: 10, marginRight: -8 }}
                    onPress={() => setActivePicker(isOpen ? null : type)}
                >
                    <Text style={[styles.pickerArrow, isOpen && { color: colors.light.accent.primary, transform: [{ rotate: '180deg' }] }]}>▼</Text>
                </Pressable>
            </View>
            {isOpen && (
                <View style={styles.pickerDrop}>
                    <FlatList
                        data={data}
                        keyExtractor={item => item}
                        initialScrollIndex={data.indexOf(value) !== -1 ? Math.max(0, data.indexOf(value) - 2) : 0}
                        getItemLayout={(data, index) => (
                            { length: 44, offset: 44 * index, index }
                        )}
                        style={{ maxHeight: 220 }}
                        renderItem={({ item }) => (
                            <Pressable
                                style={[styles.pickerItem, item === value && { backgroundColor: colors.light.accent.light }]}
                                onPress={() => {
                                    setValue(item);
                                    setActivePicker(null);
                                }}
                            >
                                <Text style={[styles.pickerItemText, item === value && { color: colors.light.accent.primary, fontWeight: '700' }]}>{item}</Text>
                            </Pressable>
                        )}
                        keyboardShouldPersistTaps="always"
                        nestedScrollEnabled={true}
                    />
                </View>
            )}
        </View>
    );
};

export default function BirthDetailsScreen() {
    const { width } = useWindowDimensions();
    const isLargeScreen = width > 900;
    const router = useRouter();
    const { currentChart, generateChart } = useChartStore();

    const [year, setYear] = useState("1990");
    const [month, setMonth] = useState("05");
    const [day, setDay] = useState("15");
    const [hour, setHour] = useState("14");
    const [minute, setMinute] = useState("30");

    const [locationQuery, setLocationQuery] = useState("");
    const [selectedCity, setSelectedCity] = useState<CityEntry | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);

    // UI states for custom dropdowns
    const [activePicker, setActivePicker] = useState<string | null>(null);

    // Prepopulate if editing
    useEffect(() => {
        if (currentChart) {
            try {
                const [y, m, d] = currentChart.birthData.date.split('-');
                const [h, min] = currentChart.birthData.time.split(':');
                setYear(y || "1990");
                setMonth(m || "05");
                setDay(d || "15");
                setHour(h || "14");
                setMinute(min || "30");
                setLocationQuery(currentChart.birthData.place.name);

                const match = CITIES.find(c => c.name === currentChart.birthData.place.name);
                if (match) {
                    setSelectedCity(match);
                } else {
                    setSelectedCity({
                        name: currentChart.birthData.place.name,
                        latitude: currentChart.birthData.place.latitude,
                        longitude: currentChart.birthData.place.longitude,
                        timezone: currentChart.birthData.place.timezone,
                        region: ""
                    });
                }
            } catch (e) {
                console.warn("Failed to parse existing chart data", e);
            }
        }
    }, [currentChart]);

    const filteredCities = useMemo(() => {
        if (!locationQuery.trim() || locationQuery === selectedCity?.name) return [];
        const q = locationQuery.toLowerCase();
        return CITIES.filter(c =>
            c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
        ).slice(0, 8);
    }, [locationQuery, selectedCity]);

    const selectCity = (city: CityEntry) => {
        setSelectedCity(city);
        setLocationQuery(city.name);
        setShowDropdown(false);
    };

    const handleGenerate = async () => {
        if (!selectedCity) return;

        const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        const time = `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;

        await generateChart({
            date,
            time,
            timeUnknown: false,
            place: {
                name: selectedCity.name,
                latitude: selectedCity.latitude,
                longitude: selectedCity.longitude,
                timezone: selectedCity.timezone,
            }
        });
        router.replace("/(tabs)");
    };

    const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => String(start + i));
    const years = range(1930, new Date().getFullYear());
    const months = range(1, 12).map(m => m.padStart(2, '0'));
    const days = range(1, 31).map(d => d.padStart(2, '0'));
    const hours = range(0, 23).map(h => h.padStart(2, '0'));
    const minutes = range(0, 59).map(m => m.padStart(2, '0'));

    return (
        <PremiumBackground>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={[styles.scrollContent, isLargeScreen && { maxWidth: 1100 }]}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={isLargeScreen ? styles.layoutGrid : styles.container}>
                        <View style={isLargeScreen ? styles.headerColumn : styles.headerStrip}>
                            <View style={styles.accentBar} />
                            <View style={styles.headerContent}>
                                <Text style={styles.title}>{currentChart ? 'Edit Birth Details' : 'Birth Details'}</Text>
                                <Text style={styles.subtitle}>
                                    {currentChart ? 'Update your birth data to recalculate your chart' : 'Accurate birth data ensures precise chart computation'}
                                </Text>
                            </View>

                            {isLargeScreen && (
                                <View style={styles.infoNoteLarge}>
                                    <Text style={styles.infoNoteIcon}>ℹ</Text>
                                    <Text style={styles.infoNoteText}>
                                        Chart computed using Swiss Ephemeris with Lahiri (Chitrapaksha) Ayanamsa and Whole Sign house system.
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={isLargeScreen ? styles.formColumn : null}>
                            <GlassCard style={styles.formCard}>
                                {/* Date */}
                                <View style={[styles.fieldGroup, { zIndex: 10 }]}>
                                    <Text style={styles.label}>Date of Birth</Text>
                                    <View style={styles.pickerRow}>
                                        <View style={{ flex: 1.5 }}>
                                            <Picker type="year" data={years} value={year} setValue={setYear} maxLength={4} activePicker={activePicker} setActivePicker={setActivePicker} />
                                        </View>
                                        <Picker type="month" data={months} value={month} setValue={setMonth} maxLength={2} activePicker={activePicker} setActivePicker={setActivePicker} />
                                        <Picker type="day" data={days} value={day} setValue={setDay} maxLength={2} activePicker={activePicker} setActivePicker={setActivePicker} />
                                    </View>
                                </View>

                                {/* Time */}
                                <View style={[styles.fieldGroup, { zIndex: 9 }]}>
                                    <Text style={styles.label}>Time of Birth (24h)</Text>
                                    <View style={styles.pickerRow}>
                                        <Picker type="hour" data={hours} value={hour} setValue={setHour} maxLength={2} activePicker={activePicker} setActivePicker={setActivePicker} />
                                        <Text style={styles.timeColon}>:</Text>
                                        <Picker type="minute" data={minutes} value={minute} setValue={setMinute} maxLength={2} activePicker={activePicker} setActivePicker={setActivePicker} />
                                        <View style={{ flex: 1 }} />
                                    </View>
                                </View>

                                {/* Location Search */}
                                <View style={[styles.fieldGroup, { zIndex: 8 }]}>
                                    <Text style={styles.label}>Place of Birth</Text>
                                    <View style={{ position: 'relative' }}>
                                        <TextInput
                                            style={styles.input}
                                            value={locationQuery}
                                            onChangeText={(t) => {
                                                setLocationQuery(t);
                                                setShowDropdown(true);
                                                if (selectedCity && t !== selectedCity.name) setSelectedCity(null);
                                            }}
                                            placeholder="Search city..."
                                            placeholderTextColor={colors.light.text.tertiary}
                                        />

                                        {/* Dropdown */}
                                        {showDropdown && filteredCities.length > 0 && (
                                            <View style={styles.dropdown}>
                                                {filteredCities.map((city, i) => (
                                                    <Pressable
                                                        key={`${city.name}-${i}`}
                                                        style={[styles.dropdownItem, i < filteredCities.length - 1 && styles.dropdownBorder]}
                                                        onPress={() => selectCity(city)}
                                                    >
                                                        <View>
                                                            <Text style={styles.cityName}>{city.name}</Text>
                                                            <Text style={styles.cityRegion}>{city.region}</Text>
                                                        </View>
                                                        <Text style={styles.cityCoords}>
                                                            {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                                                        </Text>
                                                    </Pressable>
                                                ))}
                                            </View>
                                        )}
                                    </View>

                                    {/* Selected city info */}
                                    {selectedCity && (
                                        <View style={styles.selectedInfo}>
                                            <View style={styles.infoChip}>
                                                <Text style={styles.infoLabel}>LAT</Text>
                                                <Text style={styles.infoValue}>{selectedCity.latitude.toFixed(4)}°</Text>
                                            </View>
                                            <View style={styles.infoChip}>
                                                <Text style={styles.infoLabel}>LON</Text>
                                                <Text style={styles.infoValue}>{selectedCity.longitude.toFixed(4)}°</Text>
                                            </View>
                                            <View style={styles.infoChip}>
                                                <Text style={styles.infoLabel}>TZ</Text>
                                                <Text style={styles.infoValue}>{selectedCity.timezone}</Text>
                                            </View>
                                        </View>
                                    )}
                                </View>

                                <View style={styles.divider} />

                                <Pressable
                                    style={[styles.button, !selectedCity && styles.buttonDisabled]}
                                    onPress={handleGenerate}
                                    disabled={!selectedCity}
                                >
                                    <Text style={styles.buttonText}>
                                        {selectedCity
                                            ? (currentChart ? `Update Chart` : `Generate Chart`)
                                            : 'Select a city to continue'}
                                    </Text>
                                </Pressable>
                            </GlassCard>

                            {!isLargeScreen && (
                                <View style={styles.infoNote}>
                                    <Text style={styles.infoNoteIcon}>ℹ</Text>
                                    <Text style={styles.infoNoteText}>
                                        Chart computed using Swiss Ephemeris with Lahiri (Chitrapaksha) Ayanamsa and Whole Sign house system.
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </PremiumBackground>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignSelf: 'center',
        width: '100%',
    },
    container: {
        flex: 1,
        padding: 24,
        paddingTop: 56,
        paddingBottom: 40,
        maxWidth: 500,
        width: '100%',
        alignSelf: 'center',
    },
    layoutGrid: {
        flexDirection: 'row',
        gap: 60,
        padding: 40,
        alignItems: 'center',
    },
    headerColumn: { flex: 1 },
    formColumn: { flex: 1.2 },
    formCard: { borderRadius: 24, padding: 32 },

    headerStrip: {
        flexDirection: 'row',
        marginBottom: 24,
        gap: 16,
    },
    accentBar: {
        width: 4,
        backgroundColor: colors.light.accent.primary,
        borderRadius: 2,
        height: Platform.OS === 'web' ? 80 : 40,
    },
    headerContent: { flex: 1 },
    title: {
        fontFamily: Platform.OS === 'web' ? "'DM Serif Display', Georgia, serif" : undefined,
        fontSize: Platform.OS === 'web' ? 44 : 28,
        color: colors.light.text.primary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: colors.light.text.secondary,
        lineHeight: 24,
    },
    fieldGroup: {
        marginBottom: 18,
    },
    label: {
        fontSize: 12,
        color: colors.light.text.secondary,
        fontWeight: '500',
        marginBottom: 6,
    },
    input: {
        backgroundColor: colors.light.background.primary,
        borderWidth: 1,
        borderColor: colors.light.border.primary,
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 15,
        color: colors.light.text.primary,
    },
    pickerRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    pickerBtn: { backgroundColor: colors.light.background.primary, borderWidth: 1, borderColor: colors.light.border.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 46 },
    pickerText: { fontSize: 15, color: colors.light.text.primary, fontVariant: ['tabular-nums'], paddingVertical: 10, outlineStyle: 'none' } as any,
    pickerArrow: { fontSize: 9, color: colors.light.text.tertiary, marginLeft: 6, padding: 10 },
    pickerDrop: {
        position: 'absolute', top: 46, left: 0, right: 0,
        backgroundColor: colors.light.background.surface,
        borderWidth: 1, borderColor: colors.light.border.primary,
        borderRadius: 8, overflow: 'hidden',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        } : {
            shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1, shadowRadius: 12, elevation: 4
        }),
    },
    pickerItem: { paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: colors.light.border.secondary },
    pickerItemText: { fontSize: 15, color: colors.light.text.primary, fontVariant: ['tabular-nums'] },
    timeColon: { fontSize: 18, fontWeight: '600', color: colors.light.text.secondary, marginHorizontal: -2 },
    dropdown: {
        position: 'absolute',
        top: 48,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: colors.light.background.surface,
        borderWidth: 1,
        borderColor: colors.light.border.primary,
        borderRadius: 12,
        overflow: 'hidden',
        ...(Platform.OS === 'web' ? {
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        } : {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 8,
        }),
    },
    dropdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    dropdownBorder: {
        borderBottomWidth: 1,
        borderColor: colors.light.border.secondary,
    },
    cityName: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.light.text.primary,
    },
    cityRegion: {
        fontSize: 11,
        color: colors.light.text.tertiary,
        marginTop: 1,
    },
    cityCoords: {
        fontSize: 11,
        color: colors.light.accent.primary,
        fontVariant: ['tabular-nums'],
    },
    selectedInfo: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 8,
    },
    infoChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: colors.light.accent.light,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    infoLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: colors.light.accent.primary,
        letterSpacing: 0.5,
    },
    infoValue: {
        fontSize: 11,
        color: colors.light.accent.dark,
        fontVariant: ['tabular-nums'],
    },
    divider: {
        height: 1,
        backgroundColor: colors.light.border.secondary,
        marginVertical: 16,
    },
    button: {
        backgroundColor: colors.light.accent.primary,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: colors.light.border.primary,
    },
    buttonText: {
        fontSize: 15,
        color: colors.light.text.inverse,
        fontWeight: '600',
    },
    infoNote: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginTop: 24,
        paddingHorizontal: 4,
    },
    infoNoteLarge: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginTop: 40,
        paddingHorizontal: 4,
        opacity: 0.8,
    },
    infoNoteIcon: {
        fontSize: 12,
        color: colors.light.accent.primary,
        marginTop: 1,
    },
    infoNoteText: {
        flex: 1,
        fontSize: 12,
        color: colors.light.text.tertiary,
        lineHeight: 18,
    },
});
