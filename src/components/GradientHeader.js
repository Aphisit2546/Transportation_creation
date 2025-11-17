import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT, TEXT } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function GradientHeader({ title, right, canGoBack, showMenu, curved }) {
  const navigation = useNavigation();

  return (
    <LinearGradient
      colors={GRADIENT}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.wrap, curved && s.curved]}
    >
      <View style={s.row}>
        {/* ปุ่มกลับ 🔙 */}
        {canGoBack && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
            <Ionicons name="arrow-back" size={24} color={TEXT} />
          </TouchableOpacity>
        )}

        {/* ปุ่มเมนู ☰ */}
        {showMenu && (
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={{ marginRight: 12 }}>
            <Ionicons name="menu" size={35} color={TEXT} />
          </TouchableOpacity>
        )}

        <Text style={s.title}>{title}</Text>
        <View style={{ flex: 1 }} />
        {right}
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  wrap: {
    paddingTop: '16%',
    paddingBottom: '8%',
    paddingHorizontal: 16,
  },
  curved: {
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 12,
  },
});
