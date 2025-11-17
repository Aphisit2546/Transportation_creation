import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT, TEXT } from '../theme/colors';

export default function GradientButton({ label, children, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[style]}>
      <LinearGradient
        colors={['#FF7A00', '#C30092']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.btn}
      >
        {children ? children : <Text style={s.label}>{label}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  btn: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});