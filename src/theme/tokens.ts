import { Platform } from 'react-native';

export const editorial = Platform.select({ ios: 'Avenir Next', android: 'sans-serif', default: 'sans-serif' });
export const coverScrim = '#173E32';
export const coverInk = '#F5F8EF';
export const lightColors = {
  paper: '#F3F6F0',
  wash: '#E4ECE1',
  ink: '#19342B',
  accent: '#176149',
  rule: '#CCD8CD',
  muted: '#62766A',
  surface: '#FFFFFF',
  error: '#A63838',
  highlight: '#D9EF7A',
};
export const darkColors = {
  paper: '#101A16',
  wash: '#1F3027',
  ink: '#F0F5EC',
  accent: '#9BD47B',
  rule: '#3A5144',
  muted: '#B2C2B5',
  surface: '#18251E',
  error: '#FF9B91',
  highlight: '#D9EF7A',
};
export const spacing = { small: 8, medium: 16, page: 24, section: 32 };
export const type = { title: 38, lead: 19, body: 16, caption: 14 };
