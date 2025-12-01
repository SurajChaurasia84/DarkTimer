import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Home, Setting2 } from "iconsax-react-native";

// Theme
import { ThemeProvider, ThemeContext } from "./src/context/ThemeContext";

// Screens
import HomeScreen from "./screens/HomeScreen";
import SettingsScreen from "./screens/SettingsScreen";
import TimerScreen from "./screens/TimerScreen";
import StopwatchScreen from "./screens/StopwatchScreen";
import ReminderScreen from "./screens/ReminderScreen";
import AlarmScreen from "./screens/AlarmScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// -----------------------------------------------------
//  BOTTOM TABS WITH SAFE AREA SUPPORT
// -----------------------------------------------------

function Tabs() {
  const { colors } = useContext(ThemeContext);
  const insets = useSafeAreaInsets(); // ⭐ Detect Android navbar / iOS home bar

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,

        tabBarStyle: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,

          // ⭐ Perfect dynamic height
          height: 60 + insets.bottom,

          // ⭐ Lift tab bar above navbar
          paddingBottom: insets.bottom,

          paddingTop: 10,
          paddingHorizontal: 20,
          backgroundColor: colors.bg,
          borderTopWidth: 0,
          elevation: 0,
        },

        tabBarIcon: ({ focused }) => {
          let Icon = route.name === "HomeTab" ? Home : Setting2;

          return (
            <Icon
              size={focused ? 32 : 26}
              variant={focused ? "Bold" : "Outline"}
              color={colors.text}
            />
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// -----------------------------------------------------
//  FADE TRANSITION
// -----------------------------------------------------

const fadeTransition = ({ current }) => ({
  cardStyle: { opacity: current.progress },
});

// -----------------------------------------------------
//  APP MAIN CONTAINER
// -----------------------------------------------------

export default function App() {
  const [loaded] = useFonts({
    Digital7: require("./assets/fonts/digital-7(mono).ttf"),
  });

  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animation: "fade",
            }}
          >
            {/* Tabs */}
            <Stack.Screen name="Tabs" component={Tabs} />

            {/* fade screens */}
            <Stack.Screen
              name="Timer"
              component={TimerScreen}
              options={{ cardStyleInterpolator: fadeTransition }}
            />
            <Stack.Screen
              name="Stopwatch"
              component={StopwatchScreen}
              options={{ cardStyleInterpolator: fadeTransition }}
            />
            <Stack.Screen
              name="Reminder"
              component={ReminderScreen}
              options={{ cardStyleInterpolator: fadeTransition }}
            />
            <Stack.Screen
              name="Alarm"
              component={AlarmScreen}
              options={{ cardStyleInterpolator: fadeTransition }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
