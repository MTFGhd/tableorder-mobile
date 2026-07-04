import React from 'react';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { BrutalColors } from '../constants/colors';
import { BrutalText } from './BrutalText';

interface DecorativeCrosshairProps {
  style?: StyleProp<ViewStyle>;
  color?: string;
  size?: number;
}

export const DecorativeCrosshair: React.FC<DecorativeCrosshairProps> = ({
  style,
  color = BrutalColors.inkBlack,
  size = 20,
}) => {
  const lineThickness = 2.5;

  return (
    <View style={[styles.crosshairContainer, { width: size, height: size }, style]}>
      {/* Horizontal line */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: (size - lineThickness) / 2,
          height: lineThickness,
          backgroundColor: color,
        }}
      />
      {/* Vertical line */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: (size - lineThickness) / 2,
          width: lineThickness,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

interface MathematicalPlusesProps {
  style?: StyleProp<ViewStyle>;
  color?: string;
}

export const MathematicalPluses: React.FC<MathematicalPlusesProps> = ({
  style,
  color = '#D1CDC5',
}) => {
  return (
    <View style={[StyleSheet.absoluteFill, styles.pointerEventsNone, style]} pointerEvents="none">
      <BrutalText variant="mono" color={color} style={{ position: 'absolute', top: 60, left: 20, fontSize: 24 }}>+</BrutalText>
      <BrutalText variant="mono" color={color} style={{ position: 'absolute', top: 140, right: 40, fontSize: 20 }}>+</BrutalText>
      <BrutalText variant="mono" color={color} style={{ position: 'absolute', top: 320, left: 50, fontSize: 22 }}>+</BrutalText>
      <BrutalText variant="mono" color={color} style={{ position: 'absolute', top: 480, right: 25, fontSize: 24 }}>+</BrutalText>
      <BrutalText variant="mono" color={color} style={{ position: 'absolute', top: 600, left: 30, fontSize: 20 }}>+</BrutalText>
    </View>
  );
};

const styles = StyleSheet.create({
  crosshairContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointerEventsNone: {
    zIndex: -1,
  },
});
