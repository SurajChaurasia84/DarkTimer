// components/FlipUnit.js
import React, { useEffect, useRef, useState } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

/*
  FlipUnit displays a two-digit value like "05" and animates a flip
  when the value changes. It performs a classic top->bottom flip using
  two animated halves (front/back). Use with monospace-looking font.
*/

export default function FlipUnit({ value, size = 90, background, foreground }) {
  const prev = useRef(value);
  const anim = useRef(new Animated.Value(0)).current;
  const [flipping, setFlipping] = useState(false);
  const [upperVal, setUpperVal] = useState(value);
  const [lowerVal, setLowerVal] = useState(value);

  useEffect(() => {
    if (prev.current === value) return;
    // start flip: upper shows prev, lower shows new
    setUpperVal(prev.current);
    setLowerVal(value);
    setFlipping(true);
    anim.setValue(0);

    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      // finish
      setFlipping(false);
      prev.current = value;
      setUpperVal(value);
      setLowerVal(value);
      anim.setValue(0);
    });
  }, [value, anim]);

  // Interpolate transforms
  const rotateTop = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["0deg", "-90deg", "-180deg"],
    extrapolate: "clamp",
  });

  const rotateBottom = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["180deg", "90deg", "0deg"],
    extrapolate: "clamp",
  });

  const halfHeight = size * 0.5;

  return (
    <View style={[{ width: size, height: size, marginHorizontal: 6 }]}>
      {/* Top static (shows current upper when not flipping) */}
      <View
        style={[
          styles.half,
          {
            height: halfHeight,
            backgroundColor: background,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
          },
        ]}
      >
        <Text style={[styles.digit, { color: foreground, fontSize: size * 0.4 }]}>
          {flipping ? upperVal : value}
        </Text>
      </View>

      {/* Bottom static */}
      <View
        style={[
          styles.half,
          {
            height: halfHeight,
            backgroundColor: background,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            borderTopWidth: 1,
            borderTopColor: "#00000020",
            justifyContent: "flex-start",
            paddingTop: 6,
          },
        ]}
      >
        <Text style={[styles.digit, { color: foreground, fontSize: size * 0.4 }]}>
          {value}
        </Text>
      </View>

      {/* Animated top flip - front */}
      {flipping && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.half,
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: halfHeight,
              backgroundColor: background,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              transform: [
                { perspective: 1000 },
                { rotateX: rotateTop },
              ],
            },
          ]}
        >
          <Text style={[styles.digit, { color: foreground, fontSize: size * 0.4 }]}>
            {upperVal}
          </Text>
        </Animated.View>
      )}

      {/* Animated bottom flip - back */}
      {flipping && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.half,
            {
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: halfHeight,
              backgroundColor: background,
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              justifyContent: "flex-start",
              paddingTop: 6,
              transform: [
                { perspective: 1000 },
                { rotateX: rotateBottom },
              ],
            },
          ]}
        >
          <Text style={[styles.digit, { color: foreground, fontSize: size * 0.4 }]}>
            {lowerVal}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  half: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  digit: {
    fontWeight: "700",
    letterSpacing: 1,
  },
});
