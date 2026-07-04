import React from 'react';
import { Text, TextStyle, StyleProp, StyleSheet } from 'react-native';
import { BrutalColors } from '../constants/colors';

interface BrutalTextProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'bold' | 'mono';
  color?: string;
  style?: StyleProp<TextStyle>;
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
}

export const BrutalText: React.FC<BrutalTextProps> = ({
  children,
  variant = 'body',
  color = BrutalColors.inkBlack,
  style,
  align = 'left',
  numberOfLines,
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'h1':
        return styles.h1;
      case 'h2':
        return styles.h2;
      case 'h3':
        return styles.h3;
      case 'bold':
        return styles.bold;
      case 'mono':
        return styles.mono;
      case 'body':
      default:
        return styles.body;
    }
  };

  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        getVariantStyle(),
        { color, textAlign: align },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  h1: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  h2: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  h3: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  body: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  bold: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  mono: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },
});
