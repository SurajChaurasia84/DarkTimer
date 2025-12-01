import { Alert } from "react-native";

export const showAppAlert = (title, message, onConfirm = null) => {
  Alert.alert(
    title,
    message,
    [
      { text: "Cancel", style: "cancel" },
      onConfirm ? { text: "OK", onPress: onConfirm } : undefined,
    ].filter(Boolean)
  );
};
