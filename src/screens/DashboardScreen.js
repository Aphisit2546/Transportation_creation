import React from "react";
import { View, Text, StyleSheet } from "react-native";
import GradientHeader from "../components/GradientHeader";
import { useTheme } from "../theme/ThemeContext";

function Stat({ label, value, progress = 0.4, bgColor }) {
  const { colors } = useTheme();

  return (
    <View style={[s.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* label */}
      <Text style={[s.label, { color: colors.subtext }]}>{label}</Text>

      {/* value */}
      <Text style={[s.value, { color: colors.text }]}>{value}</Text>

      {/* progress bar */}
      <View style={[s.progressBg, { backgroundColor: colors.border }]}>
        <View
          style={[
            s.progressFill,
            { width: `${progress * 100}%`, backgroundColor: bgColor || colors.accent },
          ]}
        />
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="Dashboard" curved />


      <View style={s.wrap}>
        <Stat
          label="คนขับกำลังทำงาน (วัน)"
          value="0/0"
          progress={0.2}
          bgColor="#5e5eff"
        />
        <Stat
          label="รถกำลังทำงาน (วัน)"
          value="0/0"
          progress={0.3}
          bgColor="#5e5eff"
        />
        <Stat label="งานคงเหลือ" value="0" progress={0.8} bgColor="#ff0000ff" />
        <Stat label="งานสำเร็จ" value="0" progress={0.8} bgColor="#5eff5e" />
      </View>

      {/* ✅ ข้อความนี้ใส่ใน <Text> แล้ว */}
      <Text style={[s.footer, { color: colors.subtext }]}>ปฏิทินงาน</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    padding: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  stat: {
    width: "48%",
    padding: 16,
    borderRadius: 16,     // ✅ โค้งมนขึ้น
    borderWidth: 1,
    elevation: 3,         // ✅ เงาเบา ๆ (Android)
    shadowColor: "#000",  // ✅ เงาเบา ๆ (iOS)
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 12,
  },
  value: {
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 12,
  },
  progressBg: {
    height: 6,
    borderRadius: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    borderRadius: 6,
  },
  footer: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 16,
  },
});
