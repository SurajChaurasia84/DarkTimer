// screens/StopwatchScreen.js
import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet, AppState, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Play, Pause, Refresh } from "iconsax-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { ThemeContext } from "../src/context/ThemeContext";

/*
  IMPORTANT TESTING NOTE:
  - Notification action buttons (categories) *require* a standalone build or a custom dev client.
    They won't reliably trigger the response handler inside Expo Go.
  - To test fully: create an Expo dev client / standalone build (expo run:android / expo run:ios or eas build).
*/

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Simple toast replacement (replace with your app toast)
const showAppNotification = (msg) => {
  console.log("TOAST:", msg);
};

export default function StopwatchScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds
  const intervalRef = useRef(null);
  const appState = useRef(AppState.currentState);
  const notificationIdRef = useRef(null);
  const responseListenerRef = useRef(null);

  // ---- register actions & channel on mount ----
  useEffect(() => {
    (async () => {
      // request permission
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        showAppNotification("Notifications permission denied.");
      }

      // Android: create channel to ensure high importance
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("stopwatch-channel", {
          name: "Stopwatch",
          importance: Notifications.AndroidImportance.MAX,
          sound: null,
        });
      }

      // Register category with action identifiers
      // Note: setNotificationCategoryAsync is required for iOS action buttons and for
      // expo to map categories — still, action behavior depends on platform/build.
      await Notifications.setNotificationCategoryAsync("stopwatchActions", [
        {
          identifier: "PAUSE_RESUME",
          buttonTitle: "Pause/Resume",
          options: { opensAppToForeground: true },
        },
        {
          identifier: "RESET",
          buttonTitle: "Reset",
          options: { opensAppToForeground: true, isDestructive: true },
        },
      ]);
    })();
  }, []);

  // ---- load persisted elapsed on mount ----
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("stopwatchElapsed");
        if (saved) setElapsed(Number(saved));
      } catch (e) {
        console.log("Load saved elapsed error", e);
      }
    })();
  }, []);

  // ---- persist elapsed whenever it changes ----
  useEffect(() => {
    AsyncStorage.setItem("stopwatchElapsed", String(elapsed)).catch((e) =>
      console.log("save err", e)
    );
  }, [elapsed]);

  // ---- appstate save on background ----
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (appState.current.match(/active/) && next.match(/inactive|background/)) {
        AsyncStorage.setItem("stopwatchElapsed", String(elapsed)).catch(() =>
          null
        );
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, [elapsed]);

  // ---- notification response listener (actions) ----
  useEffect(() => {
    // add listener once
    responseListenerRef.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        try {
          const actionId = response.actionIdentifier; // e.g. "PAUSE_RESUME" or "RESET" or "default"
          console.log("Notification action pressed:", actionId, response);
          if (actionId === "PAUSE_RESUME") {
            setRunning((p) => !p);
          } else if (actionId === "RESET") {
            handleReset();
          } else {
            // tapped the notification body
            // bring app to foreground; optional handling
            console.log("Notification tapped (body)");
          }
        } catch (err) {
          console.log("response handler error", err);
        }
      });

    return () => {
      if (responseListenerRef.current) {
        responseListenerRef.current.remove?.();
        responseListenerRef.current = null;
      }
    };
  }, []);

  // ---- interval and notification updating ----
  useEffect(() => {
    if (running) {
      // start ticking
      intervalRef.current = setInterval(() => setElapsed((p) => p + 1), 1000);
    } else {
      // stop ticking
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // refresh notification each time running or elapsed changes
    refreshNotification().catch((e) => console.log("refresh notif err", e));

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running, elapsed]);

  // ---- format helpers ----
  const pad2 = (n) => String(n).padStart(2, "0");
  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(sec)}`;
  };

  // ---- create/update persistent notification ----
  const refreshNotification = async () => {
    try {
      // dismiss previous if exists (so we update the body/buttons)
      if (notificationIdRef.current) {
        try {
          await Notifications.dismissNotificationAsync(notificationIdRef.current);
        } catch (e) {
          // dismiss may fail on some platforms/SDK combos - ignore
          // console.log("dismiss err", e);
        }
        notificationIdRef.current = null;
      }

      // Schedule a new immediate notification with the category/actions
      const content = {
        title: running ? "Stopwatch — Running" : "Stopwatch — Paused",
        body: formatTime(elapsed), // <-- live time shown here
        categoryIdentifier: "stopwatchActions",
        // Android channel (ensure channelId exists)
        _displayInForeground: true,
      };

      // On Android, provide channelId explicitly
      if (Platform.OS === "android") {
        content.android = { channelId: "stopwatch-channel", sticky: true, priority: "max" };
      }

      const id = await Notifications.scheduleNotificationAsync({
        content,
        trigger: null,
      });

      notificationIdRef.current = id;
      // console.log("notif scheduled id", id);
    } catch (err) {
      console.log("refreshNotification error:", err);
    }
  };

  // ---- remove notification ----
  const removeNotification = async () => {
    if (notificationIdRef.current) {
      try {
        await Notifications.dismissNotificationAsync(notificationIdRef.current);
      } catch (e) {
        // ignore
      }
      notificationIdRef.current = null;
    }
  };

  // ---- button handlers ----
  const handleStartPause = () => setRunning((p) => !p);

  const handleReset = async () => {
    setRunning(false);
    setElapsed(0);
    try {
      await AsyncStorage.removeItem("stopwatchElapsed");
    } catch (e) {}
    await removeNotification();
  };

  // ---- UI render ----
  const { text } = colors || { text: "#fff" };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors?.bg }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={26} color={colors?.text} />
          <Text style={[styles.headerTitle, { color: colors?.text }]}>Stopwatch</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timerContainer}>
        <Text style={[styles.timerText, { color: colors?.text, fontFamily: "Digital7" }]}>
          {formatTime(elapsed)}
        </Text>
      </View>

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: colors?.card }]}
          onPress={handleStartPause}
        >
          {running ? <Pause size={32} color={colors?.text} /> : <Play size={32} color={colors?.text} />}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.controlBtn, { backgroundColor: colors?.card }]} onPress={handleReset}>
          <Refresh size={32} color={colors?.text} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 40 },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  timerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  timerText: { fontSize: 76 },
  controlsRow: { flexDirection: "row", justifyContent: "space-evenly", marginBottom: 40 },
  controlBtn: { padding: 22, borderRadius: 50, alignItems: "center", justifyContent: "center" },
});
