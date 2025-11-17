import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export function Field({ label, placeholder, value, onChangeText, rightIcon, keyboardType }) {
  const { colors } = useTheme();

  return (
    <View style={{ marginBottom: 10 }}>
      {label ? <Text style={[s.label, { color: colors.text }]}>{label}</Text> : null}
      <View style={[s.row, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <TextInput
          style={[s.input, { color: colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={colors.subtext}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
        />
        {/* ✅ บังคับให้ rightIcon แสดงผลเป็น React element เท่านั้น */}
        {typeof rightIcon === "string" ? <Text>{rightIcon}</Text> : rightIcon}
      </View>
    </View>
  );
}

export function SelectField({ label, placeholder = 'เลือก', onPress, value }) {
  const { colors } = useTheme();

  return (
    <View style={{ marginBottom: 10 }}>
      {label ? <Text style={[s.label, { color: colors.text }]}>{label}</Text> : null}
      <TouchableOpacity
        style={[s.row, { borderColor: colors.border, backgroundColor: colors.card }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {/* ✅ แปลง value ให้เป็น string ชัวร์ */}
        <Text style={[s.value, { color: value ? colors.text : colors.subtext }]}>
          {value ? String(value) : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.subtext} />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: 0,
    margin: 0,
  },
  value: { flex: 1 },
  label: { marginBottom: 6, fontWeight: '600' },
});
