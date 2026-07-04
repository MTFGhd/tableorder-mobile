import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BrutalColors } from '../constants/colors';

interface BrutalCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  backgroundColor?: string;
  shadowColor?: string;
  borderRadius?: number;
  strokeWidth?: number;
  shadowOffset?: number;
}

export const BrutalCard: React.FC<BrutalCardProps> = ({
  children,
  style,
  contentStyle,
  backgroundColor = BrutalColors.white,
  shadowColor = BrutalColors.inkBlack,
  borderRadius = 12,
  strokeWidth = 3,
  shadowOffset = 4,
}) => {
  return (
    <View
      style={[
        styles.container,
        style,
        {
          paddingBottom: shadowOffset,
          paddingRight: shadowOffset,
        }
      ]}
    >
      {/* Shadow layer */}
      <View
        style={[
          styles.shadow,
          {
            backgroundColor: shadowColor,
            borderRadius,
            top: shadowOffset,
            left: shadowOffset,
            right: 0,
            bottom: 0,
          }
        ]}
      />
      
      {/* Content layer */}
      <View
        style={[
          styles.content,
          contentStyle,
          {
            backgroundColor,
            borderRadius,
            borderWidth: strokeWidth,
            borderColor: BrutalColors.inkBlack,
          }
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  shadow: {
    position: 'absolute',
  },
  content: {
    padding: 16,
  }
});
