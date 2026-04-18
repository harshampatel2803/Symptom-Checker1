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

import { useApp, Symptom } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface SymptomCard {
  id: Symptom;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  description: string;
  color: string;
}

const SYMPTOMS: SymptomCard[] = [
  {
    id: "fever",
    label: "Fever",
    icon: "thermometer",
    description: "High temperature, hot skin, chills",
    color: "#FF6B6B",
  },
  {
    id: "cough",
    label: "Cough & Cold",
    icon: "wind",
    description: "Persistent cough, runny nose, congestion",
    color: "#4ECDC4",
  },
  {
    id: "diarrhea",
    label: "Vomiting / Diarrhea",
    icon: "droplet",
    description: "Upset stomach, loose stools, nausea",
    color: "#45B7D1",
  },
  {
    id: "pain",
    label: "Pain",
    icon: "alert-circle",
    description: "Headache, stomach pain, ear pain",
    color: "#F7B731",
  },
  {
    id: "other",
    label: "Other",
    icon: "help-circle",
    description: "Rash, irritability, or other concerns",
    color: "#A29BFE",
  },
];

function SymptomCardItem({
  card,
  index,
  onPress,
}: {
  card: SymptomCard;
  index: number;
  onPress: () => void;
}) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      <TouchableOpacity
        style={[
          styles.symptomCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.cardIconBg,
            { backgroundColor: card.color + "20" },
          ]}
        >
          <Feather name={card.icon} size={28} color={card.color} />
        </View>
        <View style={styles.cardTextContainer}>
          <Text style={[styles.cardLabel, { color: colors.foreground }]}>
            {card.label}
          </Text>
          <Text style={[styles.cardDescription, { color: colors.mutedForeground }]}>
            {card.description}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const { selectSymptom } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: topPadding + 16,
            backgroundColor: colors.primary,
          },
        ]}
      >
        <Text style={styles.headerTitle}>SympCheck</Text>
        <Text style={styles.headerQuestion}>
          What is your child experiencing?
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
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          SELECT A SYMPTOM
        </Text>

        {SYMPTOMS.map((card, i) => (
          <SymptomCardItem
            key={card.id}
            card={card}
            index={i}
            onPress={() => selectSymptom(card.id)}
          />
        ))}

        <View
          style={[
            styles.noteCard,
            { backgroundColor: colors.secondary, borderColor: colors.primary + "30" },
          ]}
        >
          <Feather name="info" size={16} color={colors.primary} />
          <Text style={[styles.noteText, { color: colors.primary }]}>
            For emergencies, call 911 immediately. This app is a guide, not a
            substitute for emergency care.
          </Text>
        </View>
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
    paddingBottom: 28,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.8)",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  headerQuestion: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    lineHeight: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
    marginBottom: 4,
    marginLeft: 4,
  },
  symptomCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIconBg: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTextContainer: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 3,
  },
  cardDescription: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  noteCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginTop: 4,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
