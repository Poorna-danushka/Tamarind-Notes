import { Platform } from 'react-native';

export const editorial = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
export const coverScrim = 'rgba(25, 19, 11, 0.54)';
export const coverInk = '#FFFBEC';
export const lightColors = {
  paper: '#FAF7F0',
  wash: '#F2E8D8',
  ink: '#33251F',
  accent: '#783B27',
  rule: '#B99A83',
  muted: '#75665E',
  surface: '#FFFDF8',
  error: '#A52A2A',
};
export const darkColors = {
  paper: '#171411',
  wash: '#342B25',
  ink: '#F4EBDD',
  accent: '#D89A75',
  rule: '#665447',
  muted: '#C0B1A3',
  surface: '#26211D',
  error: '#FF9B91',
};
export const spacing = { small: 8, medium: 16, page: 24, section: 32 };
export const type = { title: 38, lead: 19, body: 16, caption: 14 };
