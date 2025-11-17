import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import GradientHeader from "../components/GradientHeader";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";
import { LinearGradient } from "expo-linear-gradient";
import { useJobs } from "../context/JobsContext";
import { useJob } from "../context/JobContext";
import { usePickup } from "../context/PickupContext"; // ✅ เพิ่ม
import dayjs from "dayjs";

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { jobs, removeJob } = useJobs();
  const { jobCode } = useJob();
  const { points, pickupInfo } = usePickup(); // ✅ ดึงข้อมูลจาก context

  const latestJob = jobs.length > 0 ? jobs[jobs.length - 1] : null;

  // ✅ ฟังก์ชันลบงานเมื่อกดค้าง
  const handleLongPress = (jobId) => {
    Alert.alert("ลบงานนี้?", "แน่ใจหรือไม่ว่าต้องการลบงานนี้ออกจากรายการ?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ลบ",
        style: "destructive",
        onPress: () => {
          removeJob(jobId);
        },
      },
    ]);
  };

  // ✅ คำนวณวันเวลาเริ่ม และสิ้นสุด (เหมือนใน ExpenseScreen)
  const startDate = (() => {
    const pickupDates = points
      ?.filter((p) => p.type === "ขึ้นสินค้า")
      ?.map((p) => pickupInfo[p.id]?.pickupDatetime)
      ?.filter(Boolean)
      ?.map((d) => new Date(d));
    if (!pickupDates?.length) return "-";
    const earliest = new Date(Math.min(...pickupDates.map((d) => d.getTime())));
    return dayjs(earliest).format("DD/MM/YYYY HH:mm");
  })();

  const endDate = (() => {
    const dropoffDates = points
      ?.filter((p) => p.type === "ลงสินค้า")
      ?.map((p) => pickupInfo[p.id]?.dropoffDatetime)
      ?.filter(Boolean)
      ?.map((d) => new Date(d));
    if (!dropoffDates?.length) return "-";
    const latest = new Date(Math.max(...dropoffDates.map((d) => d.getTime())));
    return dayjs(latest).format("DD/MM/YYYY HH:mm");
  })();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        showMenu
        curved
        right={<Ionicons name="notifications-outline" size={35} color="#fff" />}
      />

      <View style={s.body}>
        {/* การ์ดสร้างงาน */}
        <View style={s.card}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate("PickPoint")}
          >
            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.cardContent}
            >
              <View style={s.iconBox}>
                <Ionicons name="cube-outline" size={42} color="#fff" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={s.cardSubtitle}>เริ่มต้น</Text>
                <Text style={s.cardTitle}>สร้างงานขนส่ง</Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={36} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Section งานที่สร้างแล้ว */}
        <View style={s.sectionHeader}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            งานที่กำลังดำเนินการ
          </Text>
          <TouchableOpacity>
            <Text style={{ color: colors.accent }}>ดูทั้งหมด &gt;</Text>
          </TouchableOpacity>
        </View>

        {latestJob ? (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("DeliverystatusScreen", {
                jobId: latestJob.id,
              })
            }
            onLongPress={() => handleLongPress(latestJob.id)}
            delayLongPress={600}
            style={[
              s.jobCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={s.jobIconBox}>
              <Ionicons
                name="cube-outline"
                size={36}
                color={colors.accent || "#FF7A00"}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[s.jobTitle, { color: colors.text }]}>
                รหัสงาน : {jobCode || latestJob.code || latestJob.id.slice(-5)}
              </Text>
              {/* ✅ สถานะ + วันเวลา */}
              <Text style={[s.jobStatus, { color: colors.subtext }]}>
                สถานะ : {latestJob.status || "สร้างงานแล้ว"}{" "}
                {latestJob.createdAt
                  ? new Date(latestJob.createdAt).toLocaleString("th-TH", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })
                  : ""}
              </Text>
              <Text style={[s.jobTime, { color: colors.subtext }]}>
                เริ่ม : {startDate}
              </Text>
              <Text style={[s.jobTime, { color: colors.subtext }]}>
                สิ้นสุด : {endDate}
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={s.emptyBox}>
            <Text style={{ color: colors.subtext }}>ยังไม่มีงานขนส่ง</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, padding: 16 },
  card: {
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 24,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  cardContent: { flexDirection: "row", alignItems: "center", padding: 20 },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardSubtitle: { fontSize: 14, marginBottom: 4, color: "#fff" },
  cardTitle: { fontSize: 20, fontWeight: "800", color: "#fff" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600" },
  emptyBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  jobCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  jobIconBox: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: "rgba(255, 122, 0, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  jobTitle: { fontWeight: "700", fontSize: 15 },
  jobStatus: { fontSize: 13, marginTop: 3 },
  jobTime: { fontSize: 12, marginTop: 3 },
});

// import React from "react";
// import { View, Text, StyleSheet, TouchableOpacity, Alert, Image } from "react-native";
// import GradientHeader from "../components/GradientHeader";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../theme/ThemeContext";
// import { LinearGradient } from "expo-linear-gradient";
// import { useJobs } from "../context/JobsContext";
// import { useJob } from "../context/JobContext";
// import { usePickup } from "../context/PickupContext"; // ✅ เพิ่ม
// import dayjs from "dayjs";

// export default function HomeScreen({ navigation }) {
//   const { colors } = useTheme();
//   const { jobs, removeJob } = useJobs();
//   const { jobCode } = useJob();
//   const { points, pickupInfo } = usePickup(); // ✅ ดึงข้อมูลจาก context

//   const latestJob = jobs.length > 0 ? jobs[jobs.length - 1] : null;

//   // ✅ ฟังก์ชันลบงานเมื่อกดค้าง
//   const handleLongPress = (jobId) => {
//     Alert.alert("ลบงานนี้?", "แน่ใจหรือไม่ว่าต้องการลบงานนี้ออกจากรายการ?", [
//       { text: "ยกเลิก", style: "cancel" },
//       {
//         text: "ลบ",
//         style: "destructive",
//         onPress: () => {
//           removeJob(jobId);
//         },
//       },
//     ]);
//   };

//   // ✅ คำนวณวันเวลาเริ่ม และสิ้นสุด (เหมือนใน ExpenseScreen)
//   const startDate = (() => {
//     const pickupDates = points
//       ?.filter((p) => p.type === "ขึ้นสินค้า")
//       ?.map((p) => pickupInfo[p.id]?.pickupDatetime)
//       ?.filter(Boolean)
//       ?.map((d) => new Date(d));
//     if (!pickupDates?.length) return "-";
//     const earliest = new Date(Math.min(...pickupDates.map((d) => d.getTime())));
//     return dayjs(earliest).format("DD/MM/YYYY HH:mm");
//   })();

//   const endDate = (() => {
//     const dropoffDates = points
//       ?.filter((p) => p.type === "ลงสินค้า")
//       ?.map((p) => pickupInfo[p.id]?.dropoffDatetime)
//       ?.filter(Boolean)
//       ?.map((d) => new Date(d));
//     if (!dropoffDates?.length) return "-";
//     const latest = new Date(Math.max(...dropoffDates.map((d) => d.getTime())));
//     return dayjs(latest).format("DD/MM/YYYY HH:mm");
//   })();

//   return (
//     <View style={{ flex: 1, backgroundColor: colors.background }}>
//       <GradientHeader
//         showMenu
//         curved
//         right={<Ionicons name="notifications-outline" size={35} color="#fff" />}
//       />

//       <View style={s.body}>
//         {/* การ์ดสร้างงาน */}
//         <View style={s.card}>
//           <TouchableOpacity
//             activeOpacity={0.9}
//             onPress={() => navigation.navigate("PickPoint")}
//           >
//             <LinearGradient
//               colors={["#FF7A00", "#C30092"]}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={s.cardContent}
//             >
//               <View style={s.iconBox}>
//                 <Ionicons name="cube-outline" size={42} color="#fff" />
//               </View>
//               <View style={{ flex: 1, marginLeft: 14 }}>
//                 <Text style={s.cardSubtitle}>เริ่มต้น</Text>
//                 <Text style={s.cardTitle}>สร้างงานขนส่ง</Text>
//               </View>
//               <Ionicons name="arrow-forward-circle" size={36} color="#fff" />
//             </LinearGradient>
//           </TouchableOpacity>
//         </View>

//         {/* Section งานที่สร้างแล้ว */}
//         <View style={s.sectionHeader}>
//           <Text style={[s.sectionTitle, { color: colors.text }]}>
//             งานที่กำลังดำเนินการ
//           </Text>
//           <TouchableOpacity>
//             <Text style={{ color: colors.accent }}>ดูทั้งหมด &gt;</Text>
//           </TouchableOpacity>
//         </View>

//         {latestJob ? (
//           <TouchableOpacity
//             onPress={() =>
//               navigation.navigate("DeliverystatusScreen", {
//                 jobId: latestJob.id,
//               })
//             }
//             onLongPress={() => handleLongPress(latestJob.id)}
//             delayLongPress={600}
//             style={[
//               s.jobCard,
//               { backgroundColor: colors.card, borderColor: colors.border },
//             ]}
//           >
//             <View style={s.jobIconBox}>
//               <Ionicons
//                 name="cube-outline"
//                 size={36}
//                 color={colors.accent || "#FF7A00"}
//               />
//             </View>

//             <View style={{ flex: 1 }}>
//               <Text style={[s.jobTitle, { color: colors.text }]}>
//                 รหัสงาน : {jobCode || latestJob.code || latestJob.id.slice(-5)}
//               </Text>
//               {/* ✅ สถานะ + วันเวลา */}
//               <Text style={[s.jobStatus, { color: colors.subtext }]}>
//                 สถานะ : {latestJob.status || "สร้างงานแล้ว"}{" "}
//                 {latestJob.createdAt
//                   ? new Date(latestJob.createdAt).toLocaleString("th-TH", {
//                       dateStyle: "short",
//                       timeStyle: "short",
//                     })
//                   : ""}
//               </Text>
//               <Text style={[s.jobTime, { color: colors.subtext }]}>
//                 เริ่ม : {startDate}
//               </Text>
//               <Text style={[s.jobTime, { color: colors.subtext }]}>
//                 สิ้นสุด : {endDate}
//               </Text>
//             </View>
//           </TouchableOpacity>
//         ) : (
//           <View style={s.emptyBox}>
//             <Text style={{ color: colors.subtext }}>ยังไม่มีงานขนส่ง</Text>
//           </View>
//         )}
//       </View>

//       {/* ✅ ริบบิ้นไว้ทุกข์มุมบนขวา */}
//       <Image
//         source={{
//           uri: "https://github.com/KongNontawatDev/Black-Mourning-Ribbon/blob/2150640c0e623c7fbcca07024287b597f7999a84/ribbon_top_right.png?raw=true",
//         }}
//         style={{
//           position: "absolute",
//           top: 0,
//           right: 0,
//           width: 80,
//           height: 80,
//           opacity: 0.9,
//           zIndex: 9999,
//         }}
//         pointerEvents="none"
//         resizeMode="contain"
//       />
//     </View>
//   );
// }

// const s = StyleSheet.create({
//   body: { flex: 1, padding: 16 },
//   card: {
//     borderRadius: 18,
//     overflow: "hidden",
//     marginBottom: 24,
//     elevation: 4,
//     shadowColor: "#000",
//     shadowOpacity: 0.2,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 3 },
//   },
//   cardContent: { flexDirection: "row", alignItems: "center", padding: 20 },
//   iconBox: {
//     width: 64,
//     height: 64,
//     borderRadius: 16,
//     backgroundColor: "rgba(255,255,255,0.25)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cardSubtitle: { fontSize: 14, marginBottom: 4, color: "#fff" },
//   cardTitle: { fontSize: 20, fontWeight: "800", color: "#fff" },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   sectionTitle: { fontSize: 16, fontWeight: "600" },
//   emptyBox: { flex: 1, alignItems: "center", justifyContent: "center" },
//   jobCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 14,
//     borderWidth: 1,
//     borderRadius: 12,
//     marginBottom: 10,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     shadowOffset: { width: 0, height: 1 },
//   },
//   jobIconBox: {
//     width: 60,
//     height: 60,
//     borderRadius: 12,
//     backgroundColor: "rgba(255, 122, 0, 0.1)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   jobTitle: { fontWeight: "700", fontSize: 15 },
//   jobStatus: { fontSize: 13, marginTop: 3 },
//   jobTime: { fontSize: 12, marginTop: 3 },
// });
