import React, { useState } from 'react';
import { StyleSheet, View, TextInput, TextInputProps, ViewStyle, StyleProp } from 'react-native';
import { BrutalColors } from '../constants/colors';
import { BrutalText } from './BrutalText';

interface BrutalInputProps extends TextInputProps {
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
  backgroundColor?: string;
  shadowOffset?: number;
}

export const BrutalInput: React.FC<BrutalInputProps> = ({
  label,
  containerStyle,
  backgroundColor = BrutalColors.white,
  shadowOffset = 3,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && (
        <BrutalText variant="bold" style={styles.label}>
          {label}
        </BrutalText>
      )}
      <View
        style={[
          styles.container,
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
              backgroundColor: isFocused ? BrutalColors.accentYellow : BrutalColors.inkBlack,
              borderRadius: 12,
              top: shadowOffset,
              left: shadowOffset,
              right: 0,
              bottom: 0,
            }
          ]}
        />
        
        {/* Input layer */}
        <TextInput
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor="#777777"
          style={[
            styles.input,
            style,
            {
              backgroundColor,
              borderColor: BrutalColors.inkBlack,
              fontFamily: 'PlusJakartaSans_500Medium',
            }
          ]}
          {...props}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    marginBottom: 6,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  container: {
    position: 'relative',
    width: '100%',
  },
  shadow: {
    position: 'absolute',
  },
  input: {
    borderWidth: 3,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: BrutalColors.inkBlack,
  }
});
