// components/ChessClock.tsx
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Line, Text as SvgText, Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { COLORS } from '../utils/theme';
import { FontAwesome5 } from '@expo/vector-icons';

const ChessClock: React.FC = () => {
  const screenSize = Dimensions.get('window').width;
  const size = Math.min(screenSize - 40, 340);
  const center = size / 2;
  const radius = center - 20;

  const [time, setTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const now = new Date(time);
  const hour = now.getHours() % 12;
  const minute = now.getMinutes();
  const second = now.getSeconds();

  const hourAngle = (Math.PI / 6) * hour + (Math.PI / 360) * minute;
  const minuteAngle = (Math.PI / 30) * minute;
  const knightProgress = (time % 60000) / 60000;
  const knightAngle = 2 * Math.PI * knightProgress;

  const hourX = center + radius * 0.4 * Math.cos(hourAngle - Math.PI / 2);
  const hourY = center + radius * 0.4 * Math.sin(hourAngle - Math.PI / 2);

  const minuteX = center + radius * 0.65 * Math.cos(minuteAngle - Math.PI / 2);
  const minuteY = center + radius * 0.65 * Math.sin(minuteAngle - Math.PI / 2);

  const knightRadius = radius * 0.8;
  const knightX = center + knightRadius * Math.cos(knightAngle - Math.PI / 2) + 4;
  const knightY = center + knightRadius * Math.sin(knightAngle - Math.PI / 2);

  const renderSquareGrid = () => {
    const squares = 15;
    const cellSize = (radius * 2) / squares;
    const offset = center - radius;
    const cells = [];

    for (let row = 0; row < squares; row++) {
      for (let col = 0; col < squares; col++) {
        const x = offset + col * cellSize;
        const y = offset + row * cellSize;
        const isDark = (row + col) % 2 === 0;

        const dx = x + cellSize / 2 - center;
        const dy = y + cellSize / 2 - center;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          cells.push(
            <Rect
              key={`square-${row}-${col}`}
              x={x + 50}
              y={y + 50}
              width={cellSize}
              height={cellSize}
              fill={isDark ? COLORS.BRIGHT_WHITE : COLORS.DEEP_CHARCOAL}
              fillOpacity={0.01}
            />
          );
        }
      }
    }
    return cells;
  };

  const renderNumbers = () => {
    const positions = [
      { label: '12', angle: 270 },
      { label: '3', angle: 0 },
      { label: '6', angle: 90 },
      { label: '9', angle: 180 },
    ];

    return positions.map(({ label, angle }) => {
      const radians = (angle * Math.PI) / 180;
      const x = center + (radius - 24) * Math.cos(radians);
      const y = center + (radius - 24) * Math.sin(radians) + 7;
      return (
        <SvgText
          key={label}
          x={x + 50}
          y={y + 50}
          fontSize="26"
          fill={COLORS.BRIGHT_WHITE}
          fontWeight="bold"
          textAnchor="middle"
        >
          {label}
        </SvgText>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Svg height={size + 100} width={size + 100}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={COLORS.GOLD_YELLOW} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={COLORS.GOLD_YELLOW} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Circle cx={center + 50} cy={center + 50} r={radius + 48} fill="url(#glow)" />

        <Circle
          cx={center + 50}
          cy={center + 50}
          r={radius}
          stroke={COLORS.BRIGHT_WHITE}
          strokeWidth={4}
          fill={COLORS.DEEP_CHARCOAL}
        />

        {renderSquareGrid()}
        {renderNumbers()}

        <Line
          x1={center + 50}
          y1={center + 50}
          x2={hourX + 50}
          y2={hourY + 50}
          stroke={COLORS.GOLD_YELLOW}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Line
          x1={center + 50}
          y1={center + 50}
          x2={minuteX + 50}
          y2={minuteY + 50}
          stroke={COLORS.BRIGHT_WHITE}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </Svg>

      <View
        style={[
          styles.knight,
          {
            left: knightX + 50 - 17,
            top: knightY + 50 - 17,
          },
        ]}
      >
        <FontAwesome5 name="chess-knight" size={26} color={COLORS.GOLD_YELLOW} />
      </View>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  knight: {
    position: 'absolute',
  },
});

export default ChessClock;
