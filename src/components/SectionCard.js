import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CARD, BORDER, TEXT, MUTED } from '../theme/colors';

export default function SectionCard({ title, subtitle, children }) {
  return (
    <View style={s.card}>
      {title ? <Text style={s.title}>{title}</Text> : null}
      {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
      <View style={{marginTop:8}}>{children}</View>
    </View>
  );
}
const s = StyleSheet.create({
  card:{ backgroundColor:CARD, borderRadius:16, padding:12, borderWidth:1, borderColor:BORDER, marginBottom:12 },
  title:{ color:TEXT, fontSize:16, fontWeight:'700', marginBottom:4 },
  sub:{ color:MUTED, fontSize:12 },
});
