// screens/StopwatchScreen.js
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { ThemeContext } from "../src/context/ThemeContext";
import { SafeAreaView } from "react-native-safe-area-context";
import FlipUnit from "../src/components/FlipUnit";

export default function StopwatchScreen() {
  const { colors } = useContext(ThemeContext);

  const startRef = useRef(null);
  const elapsedRef = useRef(0);
  const rafRef = useRef(null);

  const [running, setRunning] = useState(false);
  const [display, setDisplay] = useState({ h: "00", m: "00", s: "00" });
  const [laps, setLaps] = useState([]);

  const pad2 = (n) => String(n).padStart(2, "0");

  const updateDisplayFromMs = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const s = totalSec % 60;
    const m = Math.floor((totalSec / 60) % 60);
    const h = Math.floor(totalSec / 3600);

    setDisplay({ h: pad2(h), m: pad2(m), s: pad2(s) });
  };

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const elapsed = (now - startRef.current) + elapsedRef.current;
      updateDisplayFromMs(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };

    if (running) {
      startRef.current = Date.now();
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }

    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [running]);

  const handleStartPause = () => {
    if (running) {
      const now = Date.now();
      elapsedRef.current = (now - startRef.current) + elapsedRef.current;
      setRunning(false);
    } else {
      startRef.current = Date.now();
      setRunning(true);
    }
  };

  const handleReset = () => {
    setRunning(false);
    elapsedRef.current = 0;
    updateDisplayFromMs(0);
    setLaps([]);
  };

  const handleLap = () => {
    const now = running
      ? (Date.now() - startRef.current) + elapsedRef.current
      : elapsedRef.current;

    const totalSec = Math.floor(now / 1000);
    const s = totalSec % 60;
    const m = Math.floor((totalSec / 60) % 60);
    const h = Math.floor(totalSec / 3600);

    const label = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    setLaps((prev) => [{ id: String(Date.now()), label }, ...prev]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.center}>
        <Text style={[styles.title, { color: colors.text }]}>Stopwatch</Text>

        {/* Flip clock */}
        <View style={styles.flipRow}>
          <FlipUnit value={display.h} size={86} background={colors.card} foreground={colors.text} />
          <Text style={[styles.sep, { color: colors.text }]}>:</Text>

          <FlipUnit value={display.m} size={86} background={colors.card} foreground={colors.text} />
          <Text style={[styles.sep, { color: colors.text }]}>:</Text>

          <FlipUnit value={display.s} size={86} background={colors.card} foreground={colors.text} />
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlBtn, { borderColor: colors.border }]}
            onPress={handleStartPause}
          >
            <Text style={[styles.controlText, { color: colors.text }]}>
              {running ? "Pause" : "Start"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { borderColor: colors.border }]}
            onPress={handleLap}
            disabled={!running}
          >
            <Text style={[styles.controlText, { color: colors.text }]}>Lap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { borderColor: colors.border }]}
            onPress={handleReset}
          >
            <Text style={[styles.controlText, { color: colors.text }]}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* LAP LIST */}
      <View style={[styles.lapContainer, { borderTopColor: colors.border }]}>
        <Text style={[styles.lapTitle, { color: colors.subText }]}>Laps</Text>

        <FlatList
          data={laps}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.lapRow,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                },
              ]}
            >
              <Text style={[styles.lapIndex, { color: colors.text }]}>
                {laps.length - index}
              </Text>
              <Text style={[styles.lapLabel, { color: colors.text }]}>
                {item.label}
              </Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  center: {
    alignItems: "center",
    paddingTop: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 18,
  },

  flipRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  sep: {
    fontSize: 38,
    fontWeight: "700",
    paddingHorizontal: 6,
  },

  controls: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },

  controlBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 12,
  },

  controlText: {
    fontSize: 16,
    fontWeight: "600",
  },

  /* LAP SECTION */
  lapContainer: {
    flex: 1,
    marginTop: 20,
    borderTopWidth: 1,
    paddingHorizontal: 20,
  },

  lapTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 10,
  },

  lapRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 10,
  },

  lapIndex: {
    fontSize: 16,
    fontWeight: "700",
  },

  lapLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
});
