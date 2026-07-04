export const BrutalColors = {
  canvasLight: '#FDFBF7',
  canvasDark: '#0A5C2C', // Brand Green
  inkBlack: '#000000',
  accentPink: '#FF5A8D',
  accentBlue: '#5DADE2',
  accentGreen: '#2ECC71',
  accentYellow: '#F4D03F',
  accentOrange: '#E67E22',
  white: '#FFFFFF',
  
  // Secondary background highlights
  mintGreen: '#E2FBE9',
  lavender: '#EAE6FF',
  peach: '#FFE7D9',
} as const;

export type BrutalColorType = keyof typeof BrutalColors;
