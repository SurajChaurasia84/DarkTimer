import React, { createContext, useState, useEffect } from "react";
import { Appearance, StatusBar } from "react-native";

export const ThemeContext = createContext();

const lightColors = {
  bg: "#ffffff",
  card: "#f2f2f2",
  text: "#000000",
  subText: "#000000",
  border: "#dcdcdc",
};

const darkColors = {
  bg: "#000000",
  card: "#111111",
  text: "#ffffff",
  subText: "#ffffff",
  border: "#222222",
};

export function ThemeProvider({ children }) {
  const systemColorScheme = Appearance.getColorScheme(); // light | dark

  const [themeMode, setThemeMode] = useState("system"); // system default
  const [colors, setColors] = useState(
    systemColorScheme === "dark" ? darkColors : lightColors
  );

  // Update colors whenever themeMode or system theme changes
  useEffect(() => {
    if (themeMode === "system") {
      setColors(systemColorScheme === "dark" ? darkColors : lightColors);
    } else {
      setColors(themeMode === "dark" ? darkColors : lightColors);
    }
  }, [themeMode, systemColorScheme]);

  // Listen to system theme changes
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      if (themeMode === "system") {
        setColors(colorScheme === "dark" ? darkColors : lightColors);
      }
    });
    return () => sub.remove();
  }, [themeMode]);

  // Automatically set StatusBar
 useEffect(() => {
  const isDark =
    themeMode === "dark" ||
    (themeMode === "system" && Appearance.getColorScheme() === "dark");

  StatusBar.setBarStyle(isDark ? "light-content" : "dark-content");
  StatusBar.setBackgroundColor(colors.bg, true);
}, [themeMode, colors.bg]);


  // Toggle function (optional)
  const toggleTheme = () => {
    setThemeMode((prev) =>
      prev === "dark" ? "light" : prev === "light" ? "system" : "dark"
    );
  };

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}
