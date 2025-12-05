// src/screens/TimerScreen.js
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Play,
  Pause,
  Edit,
  AddCircle,
  Refresh,
} from "iconsax-react-native";
import { ThemeContext } from "../src/context/ThemeContext";
import { Audio } from "expo-av"; // ⬅ SOUND MODULE

export default function TimerScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);

  // inputs
  const [inpHours, setInpHours] = useState("");
  const [inpMins, setInpMins] = useState("");
  const [inpSecs, setInpSecs] = useState("");

  // timer state
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [timestamps, setTimestamps] = useState([]);

  // UI state
  const [showSetter, setShowSetter] = useState(true);

  // sound state
  const [sound, setSound] = useState();

  // cleanup sound
  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // 🔊 play sound
  async function playAlarm() {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/sounds/timer.mp3")
    );
    setSound(sound);
    await sound.playAsync();
  }

  // countdown logic
  useEffect(() => {
    let interval = null;

    if (running && remaining > 0) {
      interval = setInterval(() => setRemaining((p) => p - 1), 1000);
    }

    if (remaining === 1 && running) {
      playAlarm(); // 🔔 Play sound when reaching 0
    }

    if (remaining === 0 && running) {
      setRunning(false);
    }

    return () => clearInterval(interval);
  }, [running, remaining]);

  const clampNumber = (v, min, max) => {
    const n = Number.isNaN(Number(v)) ? min : Math.floor(Number(v));
    if (n < min) return min;
    if (n > max) return max;
    return n;
  };

  const formatTime = (t) => {
    if (!t || t < 0) t = 0;
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(
      2,
      "0"
    )}:${String(s).padStart(2, "0")}`;
  };

  const applyTime = () => {
    const h = clampNumber(inpHours, 0, 12);
    const m = clampNumber(inpMins, 0, 59);
    const s = clampNumber(inpSecs, 0, 59);

    const total = h * 3600 + m * 60 + s;
    if (total === 0) return;

    setRemaining(total);
    setRunning(false);
    setShowSetter(false);

    setInpHours(String(h).padStart(2, "0"));
    setInpMins(String(m).padStart(2, "0"));
    setInpSecs(String(s).padStart(2, "0"));
  };

  const toggleRunning = () => {
    if (remaining === 0) return;
    setRunning((p) => !p);
  };

  const resetTimer = () => {
    setRunning(false);
    setRemaining(0);
    setTimestamps([]);
  };

  const addTimestamp = () => {
    setTimestamps((p) => [formatTime(remaining), ...p]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
    >
      {/* HEADER */}
      <View style={styles.headerRow}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={26} color={colors.text} />
          </TouchableOpacity>

          <Text
            style={[
              styles.headerTitle,
              { color: colors.text, marginLeft: 10 },
            ]}
          >
            Timer
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        {/* TIMER DISPLAY */}
        <Text
          style={[
            styles.timeDisplay,
            { color: colors.text, fontFamily: "Digital7" },
          ]}
        >
          {formatTime(remaining)}
        </Text>

        {/* SETTER UI */}
        {showSetter ? (
          <View
            style={[
              styles.setterContainer,
              { borderColor: colors.border },
            ]}
          >
            <Text
              style={[styles.setterLabel, { color: colors.text }]}
            >
              Set Timer
            </Text>

            <View style={styles.inputsRow}>
              {/* Hours */}
              <View style={styles.inputCol}>
                <Text
                  style={[styles.inputLabel, { color: colors.text }]}
                >
                  Hours
                </Text>
                <TextInput
                  value={inpHours}
                  onChangeText={(t) =>
                    setInpHours(t.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="numeric"
                  maxLength={2}
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.text },
                  ]}
                  placeholder="00"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Minutes */}
              <View style={styles.inputCol}>
                <Text
                  style={[styles.inputLabel, { color: colors.text }]}
                >
                  Minutes
                </Text>
                <TextInput
                  value={inpMins}
                  onChangeText={(t) =>
                    setInpMins(t.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="numeric"
                  maxLength={2}
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.text },
                  ]}
                  placeholder="00"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Seconds */}
              <View style={styles.inputCol}>
                <Text
                  style={[styles.inputLabel, { color: colors.text }]}
                >
                  Seconds
                </Text>
                <TextInput
                  value={inpSecs}
                  onChangeText={(t) =>
                    setInpSecs(t.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="numeric"
                  maxLength={2}
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.text },
                  ]}
                  placeholder="00"
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            <View style={styles.setterButtons}>
              <TouchableOpacity
                style={[styles.applyBtn, { backgroundColor: colors.card }]}
                onPress={applyTime}
              >
                <Text
                  style={{ color: colors.text, fontWeight: "700" }}
                >
                  Set Timer
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.cancelBtn]}
                onPress={() => setShowSetter(false)}
              >
                <Text style={{ color: colors.text }}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.setterCollapsed}>
            <TouchableOpacity
              style={[
                styles.editRow,
                { borderColor: colors.border },
              ]}
              onPress={() => setShowSetter(true)}
            >
              <Text
                style={[styles.editText, { color: colors.text }]}
              >
                Edit timer ({inpHours}:{inpMins}:{inpSecs})
              </Text>

              <Edit size={18} color={colors.text} />
            </TouchableOpacity>
          </View>
        )}

        {/* CONTROLS */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[
              styles.controlBtn,
              { borderColor: colors.text },
            ]}
            onPress={resetTimer}
          >
            <Refresh size={24} color={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlBtn,
              { borderColor: colors.text },
            ]}
            onPress={toggleRunning}
          >
            {running ? (
              <Pause size={24} color={colors.text} />
            ) : (
              <Play size={24} color={colors.text} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlBtn,
              { borderColor: colors.text },
            ]}
            onPress={addTimestamp}
          >
            <AddCircle size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* TIMESTAMPS */}
        <View style={{ marginTop: 12, flex: 1 }}>
          <Text
            style={{
              color: colors.text,
              fontWeight: "600",
              marginBottom: 15,
            }}
          >
            Timestamps
          </Text>

          {timestamps.length === 0 ? (
            <Text style={{ color: colors.text + "99" }}>
              No timestamps yet
            </Text>
          ) : (
            <FlatList
              data={timestamps}
              keyExtractor={(_, i) => String(i)}
              renderItem={({ item, index }) => (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 6,
                  }}
                >
                  <Text style={{ color: colors.text }}>
                    #{timestamps.length - index}
                  </Text>
                  <Text style={{ color: colors.text }}>{item}</Text>
                </View>
              )}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "700" },

  timeDisplay: { fontSize: 56, textAlign: "center", marginBottom: 8 },

  setterContainer: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginVertical: 12,
  },
  setterLabel: { fontSize: 16, fontWeight: "700", marginBottom: 10 },

  inputsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  inputCol: { width: "30%", alignItems: "center" },
  inputLabel: { fontSize: 13, marginBottom: 6 },
  input: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    fontSize: 18,
    textAlign: "center",
  },

  setterButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  applyBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },

  setterCollapsed: { marginVertical: 12 },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    width: "100%",
  },
  editText: { fontWeight: "600" },

  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 6,
    marginBottom: 6,
  },
  controlBtn: {
    padding: 12,
    minWidth: 68,
    alignItems: "center",
  },
});
