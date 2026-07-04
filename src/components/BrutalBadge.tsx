import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BrutalColors } from '../constants/colors';
import { BrutalText } from './BrutalText';

interface BrutalBadgeProps {
  text: string;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  pill?: boolean;
}

export const BrutalBadge: React.FC<BrutalBadgeProps> = ({
  text,
  backgroundColor = BrutalColors.accentPink,
  style,
  pill = true,
}) => {
  const borderRadius = pill ? 9999 : 8;
  const shadowOffset = 2;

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
            backgroundColor: BrutalColors.inkBlack,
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
          {
            backgroundColor,
            borderRadius,
            borderWidth: 2,
            borderColor: BrutalColors.inkBlack,
          }
        ]}
      >
        <BrutalText variant="mono" style={styles.text}>
          {text}
        </BrutalText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  shadow: {
    position: 'absolute',
  },
  content: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  }
});
