// src/lib/theme.js — dark warm palette (v3)
export const colors = {
  bg: '#0E0C0A',
  bg2: '#14110E',
  panel: '#1A1614',
  panel2: '#221D1A',
  line: '#2F2924',
  lineBright: '#3D352E',
  ink: '#F4EFE6',
  inkSoft: '#D8CFBE',
  inkDim: '#8B8276',
  inkFaded: '#5C5449',
  accent: '#E8B98F',
  accentHot: '#FF8C5A',
  sage: '#A8C490',
  rust: '#FF7B5F',
  gold: '#F0C674',
  blue: '#8FB4D8',
  plum: '#C4A8D8',
  success: '#A8C490',
  danger: '#FF7B5F',
};

export const SUBJECT_COLORS = [
  '#E8B98F', '#A8C490', '#FF7B5F', '#F0C674',
  '#8FB4D8', '#C4A8D8', '#D8A77A', '#9CB890',
];

export const fonts = {
  serif: 'Fraunces_300Light',
  serifItalic: 'Fraunces_300Light_Italic',
  serifMedium: 'Fraunces_500Medium',
  serifMediumItalic: 'Fraunces_500Medium_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
};

export const radii = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };

export const QUOTES = [
  { text: 'It always seems impossible until it\'s done.', author: 'Nelson Mandela' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Robin Sharma' },
  { text: 'Focus is a matter of deciding what things you\'re not going to do.', author: 'John Carmack' },
  { text: 'Discipline is the bridge between goals and accomplishment.', author: 'Jim Rohn' },
  { text: 'You don\'t have to be great to start, but you have to start to be great.', author: 'Zig Ziglar' },
];

export function pickQuote(seed = Date.now()) {
  return QUOTES[Math.floor(seed % QUOTES.length)];
}
