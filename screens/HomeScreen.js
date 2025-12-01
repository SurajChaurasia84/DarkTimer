import React, { useContext, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Timer1, Clock, Alarm, Notification, Calendar } from "iconsax-react-native";
import { ThemeContext } from "../src/context/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HomeScreen() {
  const { colors } = useContext(ThemeContext);
  const navigation = useNavigation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [recentReminders, setRecentReminders] = useState([]);

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Function to load recent reminders
  const loadRecentReminders = async () => {
    try {
      const saved = await AsyncStorage.getItem("REMINDERS");
      if (saved) {
        const reminders = JSON.parse(saved);
        const recent = reminders.filter(r => !r.done).slice(0, 3);
        setRecentReminders(recent);
      }
    } catch (e) {
      console.log("Error loading reminders:", e);
    }
  };

  // Load reminders initially and whenever screen is focused
  useEffect(() => {
    loadRecentReminders(); // initial load
    const unsubscribe = navigation.addListener("focus", () => {
      loadRecentReminders(); // reload when returning to Home
    });
    return unsubscribe;
  }, [navigation]);

  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const seconds = date.getSeconds().toString().padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const formatDate = (date) => {
    const options = { weekday: "long", year: "numeric", month: "short", day: "numeric" };
    return date.toLocaleDateString(undefined, options);
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 16) return "Good Afternoon";
    return "Good Evening";
  };

  const renderReminderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.recentReminderItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => navigation.navigate("Reminder")}
    >
      <Text style={[styles.recentReminderText, { color: colors.text }]}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      
      {/* App Name */}
      <View style={styles.header}>
        <Text style={[styles.appName, { color: colors.text }]}>DarkTimer</Text>
      </View>

      {/* Date & Time Dashboard */}
      <View style={styles.dateTimeContainer}>
        <Text style={[styles.greetingText, { color: colors.text }]}>{getGreeting()}</Text>
        <View style={styles.dateRow}>
          <Calendar size={20} color={colors.text} />
          <Text style={[styles.dateText, { color: colors.text }]}>{formatDate(currentTime)}</Text>
        </View>
        <Text style={[styles.timeTextDigital, { color: colors.text }]}>{formatTime(currentTime)}</Text>
      </View>

      {/* Recent Reminders */}
      {recentReminders.length > 0 && (
        <View style={styles.recentRemindersContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Reminders</Text>
          <FlatList
            data={recentReminders}
            keyExtractor={(item) => item.id}
            renderItem={renderReminderItem}
            scrollEnabled={false}
          />
        </View>
      )}

      {/* Quick Actions */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
      <View style={styles.grid}>
        <ActionBox
          title="Timer"
          icon={<Timer1 size={32} color={colors.text} />}
          colors={colors}
          onPress={() => navigation.navigate("Timer")}
        />
        <ActionBox
          title="Stopwatch"
          icon={<Clock size={32} color={colors.text} />}
          colors={colors}
          onPress={() => navigation.navigate("Stopwatch")}
        />
        <ActionBox
          title="Reminder"
          icon={<Notification size={32} color={colors.text} />}
          colors={colors}
          onPress={() => navigation.navigate("Reminder")}
        />
        <ActionBox
          title="Alarm"
          icon={<Alarm size={32} color={colors.text} />}
          colors={colors}
          onPress={() => navigation.navigate("Alarm")}
        />
      </View>
    </SafeAreaView>
  );
}

// Reusable Action Box Component
const ActionBox = ({ title, icon, colors, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.actionBox, { backgroundColor: colors.card, borderColor: colors.border }]}
  >
    {icon}
    <Text style={[styles.actionText, { color: colors.text }]}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: { marginTop: 10 },
  appName: { fontSize: 28, fontWeight: "700" },
  dateTimeContainer: { marginTop: 10, alignItems: "center" },
  greetingText: { fontSize: 16, fontWeight: "500", marginBottom: 4 },
  dateRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  dateText: { fontSize: 16, marginLeft: 6 },
  timeTextDigital: { fontSize: 36, fontFamily: "Digital7" },
  sectionTitle: { marginTop: 20, marginBottom: 8, fontSize: 16, fontWeight: "400" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  actionBox: { width: "48%", paddingVertical: 25, borderRadius: 16, marginBottom: 18, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  actionText: { marginTop: 10, fontSize: 16, fontWeight: "500" },
  recentReminderItem: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 8 },
  recentReminderText: { fontSize: 16, fontWeight: "500" },
});
