// src/screens/AlarmScreen.js
import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../src/context/ThemeContext";

export default function AlarmScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);

  // Sample alarm data
  const [alarms, setAlarms] = useState([
    { id: "1", time: "07:00 AM" },
    { id: "2", time: "12:30 PM" },
    { id: "3", time: "06:45 PM" },
  ]);

  const renderItem = ({ item }) => (
    <View
      style={[styles.alarmItem, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Text style={[styles.alarmText, { color: colors.text }]}>{item.time}</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      
      <Text style={[styles.title, { color: colors.text }]}>Alarms</Text>

      <FlatList
        data={alarms}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 20 }}
      />

      <TouchableOpacity
        style={[styles.closeButton, { borderColor: colors.text }]}
        onPress={() => navigation.goBack()}
      >
        <Text style={{ color: colors.text }}>Close</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },
  alarmItem: {
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 15,
  },
  alarmText: {
    fontSize: 18,
    fontWeight: "500",
  },
  closeButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderWidth: 1,
    borderRadius: 12,
    alignSelf: "center",
  },
});
