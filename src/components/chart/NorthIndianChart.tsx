import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Pressable, Text, Platform, Animated } from 'react-native';
import Svg, { Line, Text as SvgText, Rect, Defs, LinearGradient, Stop, Polygon, Circle, G } from 'react-native-svg';
import { Chart, Planet } from '../../engine/types';
import { colors } from '../../theme/index';

interface Props {
    chart: Chart;
    size?: number;
    showDegrees?: boolean;
    onSignClick?: (sign: number) => void;
}

const SIGN_GLYPHS: Record<number, string> = {
    1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6',
    7: '7', 8: '8', 9: '9', 10: '10', 11: '11', 12: '12',
};

const PLANET_GLYPHS: Record<string, { glyph: string; color: string }> = {
    'Su': { glyph: 'Su', color: '#F4B400' }, // Google Yellow
    'Mo': { glyph: 'Mo', color: '#4285F4' }, // Google Blue
    'Ma': { glyph: 'Ma', color: '#DB4437' }, // Google Red
    'Me': { glyph: 'Me', color: '#0F9D58' }, // Google Green
    'Ju': { glyph: 'Ju', color: '#F4B400' }, // Google Yellow
    'Ve': { glyph: 'Ve', color: '#AF5CC7' }, // Google Purple
    'Sa': { glyph: 'Sa', color: '#5F6368' }, // Google Dark Gray
    'Ra': { glyph: 'Ra', color: '#202124' }, // Google Black
    'Ke': { glyph: 'Ke', color: '#795548' }, // Google Brown
};

/**
 * Vedic Drishti (Aspect) Rules:
 * All planets aspect 7th house from their position.
 * Mars additionally aspects 4th and 8th.
 * Jupiter additionally aspects 5th and 9th.
 * Saturn additionally aspects 3rd and 10th.
 * Rahu/Ketu additionally aspect 5th and 9th.
 */
function getDrishtiHouses(planet: string, house: number): number[] {
    const aspects: number[] = [];
    // 7th aspect — all planets
    aspects.push(((house - 1 + 6) % 12) + 1);

    switch (planet) {
        case 'Ma':
            aspects.push(((house - 1 + 3) % 12) + 1); // 4th
            aspects.push(((house - 1 + 7) % 12) + 1); // 8th
            break;
        case 'Ju':
            aspects.push(((house - 1 + 4) % 12) + 1); // 5th
            aspects.push(((house - 1 + 8) % 12) + 1); // 9th
            break;
        case 'Sa':
            aspects.push(((house - 1 + 2) % 12) + 1); // 3rd
            aspects.push(((house - 1 + 9) % 12) + 1); // 10th
            break;
        case 'Ra':
        case 'Ke':
            aspects.push(((house - 1 + 4) % 12) + 1); // 5th
            aspects.push(((house - 1 + 8) % 12) + 1); // 9th
            break;
    }

    return aspects;
}

export default function NorthIndianChart({ chart, size, showDegrees, onSignClick }: Props) {
    const windowWidth = Dimensions.get('window').width;
    const W = size || Math.min(windowWidth - 40, 520);
    const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

    const StrokeColor = colors.light.chart.lines;
    const P = 10;
    const iW = W - (P * 2);

    // House center positions for the North Indian diamond layout
    const houseCenters: { x: number; y: number }[] = [
        { x: W / 2, y: P + iW / 4 },                // H1 (top center)
        { x: P + iW / 4, y: P + iW / 8 },           // H2
        { x: P + iW / 8, y: P + iW / 4 },           // H3
        { x: P + iW / 4, y: W / 2 },                // H4
        { x: P + iW / 8, y: P + 3 * iW / 4 },      // H5
        { x: P + iW / 4, y: P + 7 * iW / 8 },      // H6
        { x: W / 2, y: P + 3 * iW / 4 },            // H7 (bottom center)
        { x: P + 3 * iW / 4, y: P + 7 * iW / 8 },  // H8
        { x: P + 7 * iW / 8, y: P + 3 * iW / 4 },  // H9
        { x: P + 3 * iW / 4, y: W / 2 },            // H10
        { x: P + 7 * iW / 8, y: P + iW / 4 },      // H11
        { x: P + 3 * iW / 4, y: P + iW / 8 },      // H12
    ];

    // Get drishti lines for selected planet
    const drishtiLines: { from: number; to: number }[] = [];
    if (selectedPlanet) {
        const planetPos = chart.planets.find(p => p.planet === selectedPlanet);
        if (planetPos) {
            const targetHouses = getDrishtiHouses(selectedPlanet, planetPos.house);
            targetHouses.forEach(toHouse => {
                drishtiLines.push({ from: planetPos.house, to: toHouse });
            });
        }
    }

    const selectedPlanetColor = selectedPlanet ? PLANET_GLYPHS[selectedPlanet]?.color || '#1A6B5A' : '#1A6B5A';

    const handlePlanetClick = useCallback((planet: string) => {
        setSelectedPlanet(prev => prev === planet ? null : planet);
    }, []);

    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
        }).start();
    }, [chart]);

    return (
        <Animated.View style={[styles.wrapper, { opacity: fadeAnim }]}>
            <View style={[styles.container, { width: W, height: W }]}>
                <Svg width={W} height={W}>
                    <Defs>
                        <LinearGradient id="lagnaFill" x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor={colors.light.accent.primary} stopOpacity="0.08" />
                            <Stop offset="100%" stopColor={colors.light.accent.primary} stopOpacity="0.0" />
                        </LinearGradient>
                        <LinearGradient id="drishtiFill" x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor={selectedPlanetColor} stopOpacity="0.12" />
                            <Stop offset="100%" stopColor={selectedPlanetColor} stopOpacity="0.04" />
                        </LinearGradient>
                    </Defs>

                    {/* Outer box */}
                    <Rect x={P} y={P} width={iW} height={iW} stroke={StrokeColor} strokeWidth={1} fill="transparent" rx={4} />

                    {/* Diagonals */}
                    <Line x1={P} y1={P} x2={W - P} y2={W - P} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={W - P} y1={P} x2={P} y2={W - P} stroke={StrokeColor} strokeWidth={1} />

                    {/* Inner diamond */}
                    <Line x1={W / 2} y1={P} x2={W - P} y2={W / 2} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={W - P} y1={W / 2} x2={W / 2} y2={W - P} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={W / 2} y1={W - P} x2={P} y2={W / 2} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P} y1={W / 2} x2={W / 2} y2={P} stroke={StrokeColor} strokeWidth={1} />

                    {/* Lagna highlight */}
                    <Polygon
                        points={`${W / 2},${P} ${P + iW / 4},${P + iW / 4} ${W / 2},${W / 2} ${P + 3 * iW / 4},${P + iW / 4}`}
                        fill="url(#lagnaFill)"
                    />

                    {/* Drishti aspect lines */}
                    {drishtiLines.map((line, idx) => {
                        const from = houseCenters[line.from - 1];
                        const to = houseCenters[line.to - 1];
                        return (
                            <Line
                                key={`drishti-${idx}`}
                                x1={from.x} y1={from.y}
                                x2={to.x} y2={to.y}
                                stroke={selectedPlanetColor}
                                strokeWidth={2}
                                strokeDasharray="6,4"
                                opacity={0.6}
                            />
                        );
                    })}

                    {/* Drishti target house highlights */}
                    {drishtiLines.map((line, idx) => {
                        const center = houseCenters[line.to - 1];
                        return (
                            <Circle
                                key={`drishti-target-${idx}`}
                                cx={center.x} cy={center.y}
                                r={16}
                                fill={selectedPlanetColor}
                                opacity={0.1}
                            />
                        );
                    })}

                    {/* House contents */}
                    {houseCenters.map((center, index) => {
                        const houseNum = index + 1;
                        const houseData = chart.houses.find(h => h.house === houseNum);
                        if (!houseData) return null;

                        const signGlyph = SIGN_GLYPHS[houseData.sign] || String(houseData.sign);
                        const occupants = houseData.occupants;

                        return (
                            <G key={`house-${houseNum}`}>
                                {/* Sign glyph (top of house) */}
                                <SvgText
                                    x={center.x}
                                    y={houseNum === 1 ? center.y - 20 : center.y - (occupants.length > 0 ? 14 : 0)}
                                    fontSize="13"
                                    fontFamily="Inter, sans-serif"
                                    fill={colors.light.text.tertiary}
                                    textAnchor="middle"
                                    alignmentBaseline="middle"
                                    opacity={0.7}
                                    onPress={() => onSignClick?.(houseData.sign)}
                                >
                                    {signGlyph}
                                </SvgText>

                                {/* Planet glyphs */}
                                {(() => {
                                    // Complex layout algorithm to prevent overlapping planets
                                    const total = occupants.length;
                                    if (total === 0) return null;

                                    if (total <= 2) {
                                        // Spread horizontally
                                        return occupants.map((planet, pIdx) => {
                                            const info = PLANET_GLYPHS[planet] || { glyph: planet, color: '#4285F4' };
                                            const isSelected = selectedPlanet === planet;
                                            const spreadX = total > 1 ? (pIdx - 0.5) * (showDegrees ? 44 : 32) : 0;

                                            let label = info.glyph;
                                            const pData = chart.planets.find(p => p.planet === planet);
                                            if (showDegrees && pData) {
                                                label = `${info.glyph} ${pData.degree}°`;
                                            }
                                            if (pData?.isRetrograde) label += '(R)';

                                            return (
                                                <G key={`planet-${planet}-${houseNum}`} onPress={() => handlePlanetClick(planet)} style={{ cursor: 'pointer' } as any}>
                                                    {isSelected && <Circle cx={center.x + spreadX} cy={center.y + 10} r={showDegrees ? 18 : 14} fill={info.color} opacity={0.12} />}
                                                    <SvgText
                                                        x={center.x + spreadX} y={center.y + 11}
                                                        fontSize={showDegrees ? (isSelected ? "13" : "12") : (isSelected ? "17" : "15")}
                                                        fontFamily="'Outfit', 'Inter', sans-serif"
                                                        fontWeight={isSelected ? "700" : "600"}
                                                        fill={info.color}
                                                        textAnchor="middle" alignmentBaseline="middle"
                                                    >
                                                        {label}
                                                    </SvgText>
                                                </G>
                                            );
                                        });
                                    } else {
                                        // Grid layout for 3+ planets
                                        return occupants.map((planet, pIdx) => {
                                            const info = PLANET_GLYPHS[planet] || { glyph: planet, color: '#4285F4' };
                                            const isSelected = selectedPlanet === planet;

                                            // 2 columns grid
                                            const col = pIdx % 2;
                                            const row = Math.floor(pIdx / 2);

                                            // Center alignment offsets
                                            const xOffset = total === 3 && pIdx === 2 ? 0 : (col === 0 ? (showDegrees ? -20 : -15) : (showDegrees ? 20 : 15));
                                            const yOffset = row * (showDegrees ? 16 : 22) - ((Math.ceil(total / 2) - 1) * (showDegrees ? 8 : 11));

                                            let label = info.glyph;
                                            const pData = chart.planets.find(p => p.planet === planet);
                                            if (showDegrees && pData) {
                                                label = `${info.glyph} ${pData.degree}°`;
                                            }
                                            if (pData?.isRetrograde) label += '(R)';

                                            return (
                                                <G key={`planet-${planet}-${houseNum}`} onPress={() => handlePlanetClick(planet)} style={{ cursor: 'pointer' }}>
                                                    {isSelected && <Circle cx={center.x + xOffset} cy={center.y + 2 + yOffset} r={showDegrees ? 13 : 13} fill={info.color} opacity={0.12} />}
                                                    <SvgText
                                                        x={center.x + xOffset} y={center.y + 3 + yOffset}
                                                        fontSize={showDegrees ? (isSelected ? "11" : "10") : (isSelected ? "16" : "14")}
                                                        fontFamily="'Outfit', 'Inter', sans-serif"
                                                        fontWeight={isSelected ? "700" : "600"}
                                                        fill={info.color}
                                                        textAnchor="middle" alignmentBaseline="middle"
                                                    >
                                                        {label}
                                                    </SvgText>
                                                </G>
                                            );
                                        });
                                    }
                                })()}
                            </G>
                        );
                    })}
                </Svg>
            </View >

            {/* Legend: clickable planet pills below chart */}
            < View style={styles.legendRow} >
                {
                    chart.planets.map(p => {
                        const info = PLANET_GLYPHS[p.planet] || { glyph: p.planet, color: '#5F5F6B' };
                        const isSelected = selectedPlanet === p.planet;
                        return (
                            <Pressable
                                key={p.planet}
                                onPress={() => handlePlanetClick(p.planet)}
                                style={[
                                    styles.legendPill,
                                    isSelected && { backgroundColor: info.color + '18', borderColor: info.color },
                                ]}
                            >
                                <Text style={[styles.legendGlyph, { color: info.color }]}>{info.glyph}</Text>
                                <Text style={[
                                    styles.legendLabel,
                                    isSelected && { color: info.color, fontWeight: '700' }
                                ]}>
                                    {p.planet}
                                </Text>
                            </Pressable>
                        );
                    })
                }
            </View >

            {/* Drishti info panel */}
            {
                selectedPlanet && (() => {
                    const planetPos = chart.planets.find(p => p.planet === selectedPlanet);
                    if (!planetPos) return null;
                    const targets = getDrishtiHouses(selectedPlanet, planetPos.house);
                    const info = PLANET_GLYPHS[selectedPlanet];
                    return (
                        <View style={[styles.drishtiPanel, { borderLeftColor: info?.color || '#1A6B5A' }]}>
                            <Text style={[styles.drishtiTitle, { color: info?.color }]}>
                                {info?.glyph} {selectedPlanet} Drishti (Aspects)
                            </Text>
                            <Text style={styles.drishtiText}>
                                From House {planetPos.house} → Houses {targets.join(', ')}
                            </Text>
                        </View>
                    );
                })()
            }
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
        alignItems: 'center',
    },
    container: {
        alignSelf: 'center',
        overflow: 'visible',
    },
    legendRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 6,
        marginTop: 12,
        paddingHorizontal: 8,
    },
    legendPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.06)',
        ...(Platform.OS === 'web' ? {
            cursor: 'pointer',
            transition: 'all 0.15s ease',
        } as any : {}),
    },
    legendGlyph: {
        fontSize: 13,
    },
    legendLabel: {
        fontSize: 11,
        color: colors.light.text.secondary,
        fontWeight: '500',
    },
    drishtiPanel: {
        marginTop: 12,
        paddingVertical: 8,
        paddingHorizontal: 14,
        backgroundColor: 'rgba(26, 107, 90, 0.04)',
        borderRadius: 8,
        borderLeftWidth: 3,
        width: '100%',
    },
    drishtiTitle: {
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 2,
    },
    drishtiText: {
        fontSize: 12,
        color: colors.light.text.secondary,
    },
});
