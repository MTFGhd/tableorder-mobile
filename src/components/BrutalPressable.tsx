import React, { useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BrutalColors } from '../constants/colors';

interface BrutalPressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  backgroundColor?: string;
  shadowColor?: string;
  borderRadius?: number;
  strokeWidth?: number;
  shadowOffset?: number;
  disabled?: boolean;
}

export const BrutalPressable: React.FC<BrutalPressableProps> = ({
  children,
  onPress,
  style,
  contentStyle,
  backgroundColor = BrutalColors.white,
  shadowColor = BrutalColors.inkBlack,
  borderRadius = 12,
  strokeWidth = 3,
  shadowOffset = 4,
  disabled = false,
}) => {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => !disabled && setIsPressed(true)}
      onPressOut={() => !disabled && setIsPressed(false)}
      disabled={disabled}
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
            backgroundColor: disabled ? '#CCCCCC' : shadowColor,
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
            backgroundColor: disabled ? '#EAEAE6' : backgroundColor,
            borderRadius,
            borderWidth: strokeWidth,
            borderColor: BrutalColors.inkBlack,
            transform: isPressed && !disabled
              ? [{ translateX: shadowOffset }, { translateY: shadowOffset }]
              : [{ translateX: 0 }, { translateY: 0 }],
          }
        ]}
      >
        {children}
      </View>
    </Pressable>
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
    padding: 12,
  }
});
