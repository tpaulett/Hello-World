import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#F4F6F5',
  card: '#FFFFFF',
  text: '#16211C',
  muted: '#68756F',
  border: '#E1E6E3',
  primary: '#1F8A5B',
  primarySoft: '#E3F3EB',
  danger: '#C2410C',
  protein: '#2563EB',
  carbs: '#D97706',
  fat: '#9333EA',
};

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  h2: { fontSize: 17, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted, fontSize: 13 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontWeight: '700', fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
