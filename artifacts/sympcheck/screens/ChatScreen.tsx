import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useApp, Symptom } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Question {
  text: string;
  options: { label: string; value: string }[];
  hasTextInput?: boolean;
}

const QUESTIONS: Record<Symptom, Question[]> = {
  fever: [
    {
      text: "How old is your child?",
      options: [
        { label: "Infant (under 3 months)", value: "infant baby months old" },
        { label: "3–12 months", value: "baby months old" },
        { label: "1–5 years", value: "toddler" },
        { label: "Over 5 years", value: "older child" },
      ],
    },
    {
      text: "What is the temperature and do they have other symptoms?",
      options: [
        { label: "Below 38.5°C — mild, no other symptoms", value: "mild fever 38" },
        { label: "38.5–39.5°C — moderate fever", value: "moderate high fever 39" },
        { label: "Above 39.5°C — high fever", value: "high fever 40" },
        { label: "Fever with rash or vomiting", value: "high fever rash vomiting" },
        { label: "Fever with seizure or loss of consciousness", value: "seizure unconscious" },
      ],
    },
  ],
  cough: [
    {
      text: "How long has the cough lasted?",
      options: [
        { label: "Started today", value: "just started today" },
        { label: "2–3 days", value: "couple days" },
        { label: "4–7 days", value: "several days persist" },
        { label: "More than a week", value: "over a week persist long days" },
      ],
    },
    {
      text: "Are there any additional symptoms?",
      options: [
        { label: "Runny nose only — no fever", value: "runny nose mild" },
        { label: "Mild fever alongside the cough", value: "mild fever" },
        { label: "Breathing difficulty or wheezing", value: "breathing difficulty wheezing" },
        { label: "High fever above 39°C", value: "high fever 39 40" },
      ],
    },
  ],
  diarrhea: [
    {
      text: "How frequent are the loose motions?",
      options: [
        { label: "1–3 times today — mild", value: "mild once twice today" },
        { label: "4–7 times today — moderate", value: "moderate frequent diarrhea loose" },
        { label: "More than 8 times — severe", value: "very frequent severe diarrhea loose" },
        { label: "Also vomiting alongside diarrhea", value: "vomiting diarrhea loose" },
      ],
    },
    {
      text: "Any signs of dehydration?",
      options: [
        { label: "No — drinking and urinating normally", value: "normal drinking hydrated" },
        { label: "Slightly less urine than usual", value: "less urine mild" },
        { label: "Dry mouth, no tears when crying", value: "dehydration dry mouth no tears" },
        { label: "Very lethargic, sunken eyes", value: "dehydration severe lethargic" },
      ],
    },
  ],
  pain: [
    {
      text: "Where is the pain?",
      options: [
        { label: "Headache", value: "headache head pain" },
        { label: "Stomach / tummy pain", value: "stomach abdominal pain" },
        { label: "Ear pain", value: "ear pain earache" },
        { label: "Throat / neck pain", value: "throat neck pain" },
        { label: "Limb, back, or other pain", value: "limb back general pain" },
      ],
    },
    {
      text: "How severe is the pain and any other symptoms?",
      options: [
        { label: "Mild — child is still playing and eating", value: "mild pain manageable" },
        { label: "Moderate — child is uncomfortable", value: "moderate pain" },
        { label: "Severe — child can't be distracted from it", value: "severe intense pain" },
        { label: "Pain with high fever above 39°C", value: "pain high fever 39 40" },
        { label: "Severe pain with breathing difficulty", value: "severe pain breathing difficulty" },
      ],
    },
  ],
  other: [
    {
      text: "What is your child experiencing?",
      options: [
        { label: "Rash — small spots or patches", value: "rash spots" },
        { label: "Rash — widespread or dengue-like", value: "rash dengue widespread severe" },
        { label: "Unusual irritability or crying", value: "irritable crying upset" },
        { label: "Not eating / refusing fluids", value: "not eating refusing fluid mild" },
        { label: "Unresponsive or very lethargic", value: "unconscious unresponsive lethargic" },
      ],
    },
    {
      text: "Does the child have any other symptoms?",
      options: [
        { label: "No fever — child is alert", value: "no fever alert normal" },
        { label: "Mild fever below 38.5°C", value: "mild fever 38" },
        { label: "High fever with vomiting", value: "high fever vomiting 39 40" },
        { label: "Breathing difficulty or chest pain", value: "breathing difficulty chest pain" },
      ],
    },
  ],
};

const SYMPTOM_LABELS: Record<Symptom, string> = {
  fever: "Fever",
  cough: "Cough & Cold",
  diarrhea: "Vomiting / Diarrhea",
  pain: "Pain",
  other: "Other Symptoms",
};

const SYMPTOM_COLORS: Record<Symptom, string> = {
  fever: "#FF6B6B",
  cough: "#4ECDC4",
  diarrhea: "#45B7D1",
  pain: "#F7B731",
  other: "#A29BFE",
};

export default function ChatScreen() {
  const { state, answerQuestion, restart } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const symptom = state.selectedSymptom!;
  const questions = QUESTIONS[symptom];
  const currentQ = questions[state.currentQuestion];
  const progress = (state.currentQuestion + 1) / questions.length;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [state.currentQuestion]);

  const symptomColor = SYMPTOM_COLORS[symptom];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.header,
            { paddingTop: topPadding + 12, backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={restart} style={styles.backButton}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
            <View style={[styles.symptomBadge, { backgroundColor: symptomColor + "20" }]}>
              <Text style={[styles.symptomBadgeText, { color: symptomColor }]}>
                {SYMPTOM_LABELS[symptom]}
              </Text>
            </View>
            <View style={{ width: 36 }} />
          </View>

          <View style={[styles.progressBarBg, { backgroundColor: colors.muted }]}>
            <Animated.View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: symptomColor,
                  width: `${progress * 100}%` as any,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
            Question {state.currentQuestion + 1} of {questions.length}
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottomPadding + 20 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          >
            <View
              style={[
                styles.questionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.questionIcon,
                  { backgroundColor: symptomColor + "15" },
                ]}
              >
                <Feather name="help-circle" size={22} color={symptomColor} />
              </View>
              <Text style={[styles.questionText, { color: colors.foreground }]}>
                {currentQ.text}
              </Text>
            </View>

            <Text style={[styles.chooseLabel, { color: colors.mutedForeground }]}>
              CHOOSE ONE
            </Text>

            {currentQ.options.map((option, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.optionButton,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => answerQuestion(option.value)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.optionCircle,
                    { borderColor: symptomColor + "60", backgroundColor: symptomColor + "10" },
                  ]}
                >
                  <Text style={[styles.optionLetter, { color: symptomColor }]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>
                <Text style={[styles.optionText, { color: colors.foreground }]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  symptomBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  symptomBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 10,
  },
  questionCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 14,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  questionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  questionText: {
    flex: 1,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 26,
  },
  chooseLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
    marginLeft: 4,
    marginBottom: 8,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  optionCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionLetter: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 21,
  },
});
