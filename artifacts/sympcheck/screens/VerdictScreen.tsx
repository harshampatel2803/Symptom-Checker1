import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useApp, VerdictData } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const VERDICT_CONFIG = {
  green: {
    icon: "check-circle" as const,
    bg: "#DCFCE7",
    iconColor: "#16A34A",
    titleColor: "#14532D",
    textColor: "#166534",
    borderColor: "#86EFAC",
    label: "Home Care Tonight",
  },
  yellow: {
    icon: "clock" as const,
    bg: "#FEF3C7",
    iconColor: "#D97706",
    titleColor: "#78350F",
    textColor: "#92400E",
    borderColor: "#FCD34D",
    label: "See a Doctor Tomorrow",
  },
  red: {
    icon: "alert-triangle" as const,
    bg: "#FEE2E2",
    iconColor: "#DC2626",
    titleColor: "#7F1D1D",
    textColor: "#991B1B",
    borderColor: "#FCA5A5",
    label: "Go to ER Now",
  },
};

export default function VerdictScreen() {
  const { state, restart } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const verdict = state.verdict!;
  const config = VERDICT_CONFIG[verdict.level];

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPadding + 12,
            backgroundColor: config.bg,
            borderBottomColor: config.borderColor,
          },
        ]}
      >
        <Text style={[styles.headerLabel, { color: config.textColor }]}>
          SympCheck Results
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomPadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.verdictCard,
            {
              backgroundColor: config.bg,
              borderColor: config.borderColor,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View
            style={[
              styles.verdictIconBg,
              { backgroundColor: config.iconColor + "20" },
            ]}
          >
            <Feather name={config.icon} size={44} color={config.iconColor} />
          </View>
          <Text style={[styles.verdictTitle, { color: config.titleColor }]}>
            {verdict.title}
          </Text>
          <Text style={[styles.verdictSubtitle, { color: config.textColor }]}>
            {verdict.subtitle}
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.section,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconBg,
                { backgroundColor: config.iconColor + "15" },
              ]}
            >
              <Feather name="check-square" size={18} color={config.iconColor} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              What to Do
            </Text>
          </View>
          {verdict.whatToDo.map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <View
                style={[styles.bullet, { backgroundColor: config.iconColor }]}
              />
              <Text style={[styles.bulletText, { color: colors.foreground }]}>
                {item}
              </Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View
          style={[
            styles.section,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIconBg,
                { backgroundColor: "#F7B731" + "15" },
              ]}
            >
              <Feather name="eye" size={18} color="#D97706" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Watch For
            </Text>
          </View>
          {verdict.watchFor.map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={[styles.bullet, { backgroundColor: "#D97706" }]} />
              <Text style={[styles.bulletText, { color: colors.foreground }]}>
                {item}
              </Text>
            </View>
          ))}
        </Animated.View>

        {verdict.calmMessage && (
          <Animated.View
            style={[
              styles.calmCard,
              {
                backgroundColor: colors.secondary,
                borderColor: colors.primary + "40",
                opacity: fadeAnim,
              },
            ]}
          >
            <Feather name="heart" size={18} color={colors.primary} />
            <Text style={[styles.calmText, { color: colors.primary }]}>
              {verdict.calmMessage}
            </Text>
          </Animated.View>
        )}

        <Animated.View style={{ opacity: fadeAnim }}>
          <TouchableOpacity
            style={[
              styles.restartButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={restart}
            activeOpacity={0.85}
          >
            <Feather name="refresh-cw" size={18} color="#FFFFFF" />
            <Text style={styles.restartButtonText}>Check Another Symptom</Text>
          </TouchableOpacity>

          <Text style={[styles.disclaimerText, { color: colors.mutedForeground }]}>
            This guidance is informational only. Always consult a qualified
            healthcare professional for medical advice.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerLabel: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  verdictCard: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  verdictIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  verdictTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  verdictSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  section: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionIconBg: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 7,
    flexShrink: 0,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  calmCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  calmText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
    fontStyle: "italic",
  },
  restartButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 17,
    borderRadius: 16,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  restartButtonText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  disclaimerText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 14,
    lineHeight: 18,
  },
});
