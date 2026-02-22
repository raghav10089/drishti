import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import Svg, { Rect, Text as SvgText, G, Line, Circle } from 'react-native-svg';
import { Chart } from '../../engine/types';
import { colors } from '../../theme/index';

interface Props {
    chart: Chart;
    size?: number;
    showDegrees?: boolean;
    onSignClick?: (sign: number) => void;
}

const PLANET_GLYPHS: Record<string, { glyph: string; color: string }> = {
    'Su': { glyph: 'Su', color: '#F4B400' },
    'Mo': { glyph: 'Mo', color: '#4285F4' },
    'Ma': { glyph: 'Ma', color: '#DB4437' },
    'Me': { glyph: 'Me', color: '#0F9D58' },
    'Ju': { glyph: 'Ju', color: '#F4B400' },
    'Ve': { glyph: 'Ve', color: '#AF5CC7' },
    'Sa': { glyph: 'Sa', color: '#5F6368' },
    'Ra': { glyph: 'Ra', color: '#202124' },
    'Ke': { glyph: 'Ke', color: '#795548' },
};

// South Indian Chart mapping: fixed signs to grid positions
// 4x4 Grid (row, col) from 0 to 3.
const SOUTH_INDIAN_SIGNS: Record<number, { r: number, c: number }> = {
    12: { r: 0, c: 0 }, // Pisces
    1: { r: 0, c: 1 },  // Aries
    2: { r: 0, c: 2 },  // Taurus
    3: { r: 0, c: 3 },  // Gemini
    4: { r: 1, c: 3 },  // Cancer
    5: { r: 2, c: 3 },  // Leo
    6: { r: 3, c: 3 },  // Virgo
    7: { r: 3, c: 2 },  // Libra
    8: { r: 3, c: 1 },  // Scorpio
    9: { r: 3, c: 0 },  // Sagittarius
    10: { r: 2, c: 0 }, // Capricorn
    11: { r: 1, c: 0 }, // Aquarius
};

export default function SouthIndianChart({ chart, size, showDegrees, onSignClick }: Props) {
    const windowWidth = Dimensions.get('window').width;
    const W = size || Math.min(windowWidth - 40, 520);
    const P = 10;
    const iW = W - (P * 2);
    const cellW = iW / 4;

    const StrokeColor = colors.light.chart.lines;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
        }).start();
    }, [chart]);

    // Gather occupants for each sign
    const signOccupants: Record<number, any[]> = {};
    for (let sign = 1; sign <= 12; sign++) {
        signOccupants[sign] = [];
    }

    chart.planets.forEach(p => {
        signOccupants[p.sign].push(p);
    });

    return (
        <Animated.View style={[styles.wrapper, { opacity: fadeAnim }]}>
            <View style={[styles.container, { width: W, height: W }]}>
                <Svg width={W} height={W}>
                    {/* Outer border */}
                    <Rect x={P} y={P} width={iW} height={iW} stroke={StrokeColor} strokeWidth={2} fill="transparent" />

                    {/* Inner 2x2 empty square bounds */}
                    <Rect x={P + cellW} y={P + cellW} width={cellW * 2} height={cellW * 2} stroke={StrokeColor} strokeWidth={1} fill="#FCFCFC" />

                    {/* Vertical internal lines */}
                    <Line x1={P + cellW} y1={P} x2={P + cellW} y2={P + iW} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P + cellW * 2} y1={P} x2={P + cellW * 2} y2={P + cellW} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P + cellW * 2} y1={P + cellW * 3} x2={P + cellW * 2} y2={P + iW} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P + cellW * 3} y1={P} x2={P + cellW * 3} y2={P + iW} stroke={StrokeColor} strokeWidth={1} />

                    {/* Horizontal internal lines */}
                    <Line x1={P} y1={P + cellW} x2={P + iW} y2={P + cellW} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P} y1={P + cellW * 2} x2={P + cellW} y2={P + cellW * 2} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P + cellW * 3} y1={P + cellW * 2} x2={P + iW} y2={P + cellW * 2} stroke={StrokeColor} strokeWidth={1} />
                    <Line x1={P} y1={P + cellW * 3} x2={P + iW} y2={P + cellW * 3} stroke={StrokeColor} strokeWidth={1} />

                    {/* Center title area (optional, empty space in D-chart) */}
                    <SvgText
                        x={W / 2} y={W / 2}
                        fontSize="20"
                        fontFamily="'DM Serif Display', Georgia, serif"
                        fill={colors.light.text.secondary}
                        textAnchor="middle" alignmentBaseline="middle"
                        opacity={0.3}
                    >
                        South Indian
                    </SvgText>

                    {/* Boxes content */}
                    {Object.keys(SOUTH_INDIAN_SIGNS).map(signStr => {
                        const signNum = parseInt(signStr);
                        const pos = SOUTH_INDIAN_SIGNS[signNum];
                        const cx = P + (pos.c * cellW) + (cellW / 2);
                        const cy = P + (pos.r * cellW) + (cellW / 2);

                        const isLagna = chart.lagnaSign === signNum;
                        const occupants = signOccupants[signNum] || [];

                        return (
                            <G key={`box-${signNum}`} onPress={() => onSignClick?.(signNum)} style={{ cursor: 'pointer' } as any}>
                                {/* Invisible interactive area */}
                                <Rect x={P + pos.c * cellW} y={P + pos.r * cellW} width={cellW} height={cellW} fill="transparent" />

                                {/* Lagna Indicator */}
                                {isLagna && (
                                    <>
                                        {/* Colored background for Lagna */}
                                        <Rect
                                            x={P + pos.c * cellW + 1}
                                            y={P + pos.r * cellW + 1}
                                            width={cellW - 2}
                                            height={cellW - 2}
                                            fill={colors.light.accent.primary}
                                            opacity={0.06}
                                        />
                                        <Line x1={P + pos.c * cellW} y1={P + pos.r * cellW} x2={P + pos.c * cellW + Math.min(30, cellW)} y2={P + pos.r * cellW + Math.min(30, cellW)} stroke={colors.light.accent.primary} strokeWidth={2} opacity={0.6} />
                                        <SvgText
                                            x={P + pos.c * cellW + 10} y={P + pos.r * cellW + 14}
                                            fontSize="13"
                                            fontWeight="600"
                                            fill={colors.light.accent.primary}
                                        >
                                            As
                                        </SvgText>
                                    </>
                                )}

                                {/* Planets inside this box */}
                                {occupants.map((pData, pIdx) => {
                                    const total = occupants.length;
                                    const col = pIdx % 2;
                                    const row = Math.floor(pIdx / 2);

                                    // Base layout grid inside the cell
                                    const xOffset = col === 0 ? -18 : 18;
                                    const yOffset = row * 18 - ((Math.ceil(total / 2) - 1) * 9);

                                    const info = PLANET_GLYPHS[pData.planet];
                                    let label = info.glyph;
                                    if (showDegrees) {
                                        label = `${info.glyph} ${pData.degree}°`;
                                    }
                                    if (pData.isRetrograde) label += '(R)';

                                    return (
                                        <SvgText
                                            key={`p-${pData.planet}`}
                                            x={cx + (showDegrees ? 0 : xOffset)}
                                            y={cy + (showDegrees ? pIdx * 14 - ((total - 1) * 7) : yOffset)}
                                            fontSize={showDegrees ? "11" : "14"}
                                            fontFamily="'Outfit', 'Inter', sans-serif"
                                            fontWeight="600"
                                            fill={info.color}
                                            textAnchor="middle" alignmentBaseline="middle"
                                        >
                                            {label}
                                        </SvgText>
                                    );
                                })}
                            </G>
                        );
                    })}
                </Svg>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
        alignItems: 'center',
        paddingVertical: 10,
    },
    container: {
        backgroundColor: 'transparent',
    },
});
