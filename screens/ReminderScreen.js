import React, { useState, useEffect, useContext, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
  Animated,
  PanResponder,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../src/context/ThemeContext";
import { AddCircle, ArrowLeft, Edit } from "iconsax-react-native";

export default function ReminderScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);

  const [task, setTask] = useState("");
  const [reminders, setReminders] = useState([]);

  // Edit Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editText, setEditText] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => { loadReminders(); }, []);
  useEffect(() => { saveReminders(); }, [reminders]);

  const loadReminders = async () => {
    try {
      const saved = await AsyncStorage.getItem("REMINDERS");
      if (saved) setReminders(JSON.parse(saved));
    } catch (e) { console.log("Load error:", e); }
  };

  const saveReminders = async () => {
    try {
      await AsyncStorage.setItem("REMINDERS", JSON.stringify(reminders));
    } catch (e) { console.log("Save error:", e); }
  };

  const addTask = () => {
    if (!task.trim()) return;

    const newTask = { id: Date.now().toString(), title: task.trim(), done: false };
    setReminders((prev) => [newTask, ...prev].sort((a, b) => a.done - b.done));
    setTask("");
  };

  const toggleDone = (id) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
        .sort((a, b) => a.done - b.done)
    );
  };

  const deleteTask = (id) => setReminders((prev) => prev.filter((r) => r.id !== id));

  // Open edit modal
  const editTask = (id, currentText) => {
    setEditId(id);
    setEditText(currentText);
    setModalVisible(true);
  };

  const saveEdit = () => {
    if (!editText.trim()) return;
    setReminders((prev) =>
      prev.map((r) => (r.id === editId ? { ...r, title: editText.trim() } : r))
    );
    setModalVisible(false);
    setEditText("");
    setEditId(null);
  };

  const createSwipeResponder = (id) => {
    const translateX = new Animated.Value(0);
    const responder = PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10,
      onPanResponderMove: (_, g) => { if (g.dx < 0) translateX.setValue(g.dx); },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -120) deleteTask(id);
        else Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      },
    });
    return { translateX, responder };
  };

  const renderItem = ({ item }) => {
    const { translateX, responder } = createSwipeResponder(item.id);

    return (
      <Animated.View {...responder.panHandlers} style={{ transform: [{ translateX }], opacity: item.done ? 0.45 : 1 }}>
        <View style={[styles.reminderItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleDone(item.id)}>
            <Text style={[styles.reminderText, { color: colors.text, textDecorationLine: item.done ? "line-through" : "none" }]}>
              {item.title}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => editTask(item.id, item.title)}>
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              <Edit size={23} color={colors.text} />
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Reminders</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
      >

        <FlatList
          data={reminders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 10, paddingBottom: 70 }}
        />

        {/* INPUT BAR FIXED AT BOTTOM & MOVES ABOVE KEYBOARD */}
        <View style={[styles.inputWrapper]}>
          <View style={[styles.inputRow, { backgroundColor: colors.bg }]}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Add new reminder..."
              placeholderTextColor="#999"
              value={task}
              onChangeText={setTask}
            />
            <TouchableOpacity style={styles.addBtn} onPress={addTask}>
              <AddCircle size={30} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

      </KeyboardAvoidingView>


      {/* Edit Modal */}
      <Modal transparent visible={modalVisible} animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text, fontSize: 18, marginBottom: 10 }}>Edit Reminder</Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              style={[styles.modalInput, { backgroundColor: colors.bg, color: colors.text }]}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={{ color: colors.text, marginRight: 20 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveEdit}>
                <Text style={{ color: colors.text, fontWeight: "600" }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10, marginBottom: 10 },
  title: { fontSize: 20, fontWeight: "700" },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingHorizontal: 5 },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10, fontSize: 16 },
  addBtn: { padding: 4 },
  reminderItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderWidth: 1, borderRadius: 10, marginBottom: 12 },
  reminderText: { fontSize: 17, fontWeight: "500" },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContainer: { width: "85%", borderRadius: 12, padding: 20 },
  modalInput: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: 15 },
  modalButtons: { flexDirection: "row", justifyContent: "flex-end" },
  inputWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  }

});
