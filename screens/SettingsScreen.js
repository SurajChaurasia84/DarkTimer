import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  Switch,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Sun1,
  Moon,
  Notification,
  Refresh,
  InfoCircle,
  Monitor,
} from "iconsax-react-native";

import { ThemeContext } from "../src/context/ThemeContext";
import { showAppAlert } from "../utils/appAlert";
import pkg from "../package.json"

export default function SettingsScreen() {

  // THEME CONTEXT
  const { themeMode, setThemeMode, colors } = useContext(ThemeContext);

  const [notifications, setNotifications] = useState(true);
  const [themeModal, setThemeModal] = useState(false);

  // Close modal when back button pressed
  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (themeModal) {
        setThemeModal(false);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [themeModal]);

  const handleReset = () => {
    showAppAlert("Reset App", "All app data will be cleared.", () =>
      console.log("App Reset Done!")
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.header, { color: colors.text }]}>Settings</Text>

      {/* THEME OPTION */}
      <TouchableOpacity
        style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => setThemeModal(true)}
      >
        <View style={styles.rowLeft}>
          {themeMode === "dark" ? (
            <Moon size={26} color={colors.text} variant="Bold" />
          ) : themeMode === "light" ? (
            <Sun1 size={26} color={colors.text} variant="Bold" />
          ) : (
            <Monitor size={26} color={colors.text} variant="Bold" />
          )}

          <Text style={[styles.rowText, { color: colors.text }]}>Theme</Text>
        </View>

        <Text style={[styles.valueText, { color: colors.subText }]}>
          {themeMode === "dark"
            ? "Dark"
            : themeMode === "light"
            ? "Light"
            : "System"}
        </Text>
      </TouchableOpacity>

      {/* NOTIFICATIONS */}
      <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.rowLeft}>
          <Notification size={26} color={colors.text} variant="Bold" />
          <Text style={[styles.rowText, { color: colors.text }]}>Notifications</Text>
        </View>

        <Switch
          value={notifications}
          onValueChange={setNotifications}
          thumbColor={notifications ? "#fff" : "#777"}
          trackColor={{ true: colors.border, false: colors.card }}
        />
      </View>

      {/* RESET APP */}
      <TouchableOpacity
        style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={handleReset}
      >
        <View style={styles.rowLeft}>
          <Refresh size={26} color="#ff4444" variant="Bold" />
          <Text style={[styles.rowText, { color: "#ff4444" }]}>Reset App</Text>
        </View>
      </TouchableOpacity>

      {/* VERSION */}
      <View style={styles.versionBox}>
        <InfoCircle size={16} color={colors.subText} />
        <Text style={[styles.versionText, { color: colors.subText }]}>
          Version {pkg.version}
        </Text>
      </View>

      {/* THEME MODAL */}
      <Modal visible={themeModal} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setThemeModal(false)}
        />

        <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Choose Theme</Text>

          {/* DARK */}
          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setThemeMode("dark");
              setThemeModal(false);
            }}
          >
            <Moon size={24} color={colors.text} />
            <Text style={[styles.modalText, { color: colors.text }]}>Dark</Text>
          </TouchableOpacity>

          {/* LIGHT */}
          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setThemeMode("light");
              setThemeModal(false);
            }}
          >
            <Sun1 size={24} color={colors.text} />
            <Text style={[styles.modalText, { color: colors.text }]}>Light</Text>
          </TouchableOpacity>

          {/* SYSTEM */}
          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setThemeMode("system");
              setThemeModal(false);
            }}
          >
            <Monitor size={24} color={colors.text} />
            <Text style={[styles.modalText, { color: colors.text }]}>System Default</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },

  header: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 30,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 15,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
  },

  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  rowText: {
    fontSize: 17,
    fontWeight: "500",
  },

  valueText: {
    fontSize: 15,
  },

  versionBox: {
    position: "absolute",
    bottom: 100,
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  versionText: {
    fontSize: 14,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  modalBox: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopWidth: 1,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 30,
  },

  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
    bottom: 15,
  },

  modalText: {
    fontSize: 16,
  },
});
