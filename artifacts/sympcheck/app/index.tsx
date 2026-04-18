import React from "react";
import { View, StyleSheet } from "react-native";

import { useApp } from "@/context/AppContext";
import WelcomeScreen from "@/screens/WelcomeScreen";
import DashboardScreen from "@/screens/DashboardScreen";
import ChatScreen from "@/screens/ChatScreen";
import VerdictScreen from "@/screens/VerdictScreen";

export default function MainScreen() {
  const { state } = useApp();

  return (
    <View style={styles.container}>
      {state.screen === "welcome" && <WelcomeScreen />}
      {state.screen === "dashboard" && <DashboardScreen />}
      {state.screen === "chat" && <ChatScreen />}
      {state.screen === "verdict" && <VerdictScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
