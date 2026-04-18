import React, { createContext, useContext, useState } from "react";

export type Symptom = "fever" | "cough" | "diarrhea" | "pain" | "other";

export type VerdictLevel = "green" | "yellow" | "red";

export interface VerdictData {
  level: VerdictLevel;
  title: string;
  subtitle: string;
  whatToDo: string[];
  watchFor: string[];
  calmMessage?: string;
}

export interface AppState {
  screen: "welcome" | "dashboard" | "chat" | "verdict";
  selectedSymptom: Symptom | null;
  answers: string[];
  currentQuestion: number;
  verdict: VerdictData | null;
}

interface AppContextType {
  state: AppState;
  goToDashboard: () => void;
  selectSymptom: (symptom: Symptom) => void;
  answerQuestion: (answer: string) => void;
  restart: () => void;
}

const initialState: AppState = {
  screen: "welcome",
  selectedSymptom: null,
  answers: [],
  currentQuestion: 0,
  verdict: null,
};

const AppContext = createContext<AppContextType | null>(null);

function computeVerdict(symptom: Symptom, answers: string[]): VerdictData {
  const combined = answers.join(" ").toLowerCase();
  const isInfant =
    combined.includes("infant") ||
    combined.includes("baby") ||
    combined.includes("newborn") ||
    combined.includes("month") ||
    combined.includes("weeks old");

  const hasBreathingDifficulty =
    combined.includes("breath") ||
    combined.includes("breathing difficulty") ||
    combined.includes("short of breath");
  const hasSeizure = combined.includes("seizure") || combined.includes("convuls");
  const isUnconscious =
    combined.includes("unconscious") ||
    combined.includes("unresponsive") ||
    combined.includes("not responding");

  const hasHighFever =
    combined.includes("39") ||
    combined.includes("40") ||
    combined.includes("high") ||
    combined.includes("104") ||
    combined.includes("103") ||
    combined.includes("102");

  const hasRash = combined.includes("rash");
  const hasVomiting =
    combined.includes("vomit") || combined.includes("throw");
  const hasDiarrhea =
    combined.includes("loose") ||
    combined.includes("diarrhea") ||
    combined.includes("frequent");
  const hasDehydration =
    combined.includes("dehydr") ||
    combined.includes("dry mouth") ||
    combined.includes("no tears");
  const hasPersistentCough =
    combined.includes("week") ||
    combined.includes("days") ||
    combined.includes("persist") ||
    combined.includes("long");
  const hasEarPain = combined.includes("ear");

  if (
    hasBreathingDifficulty ||
    hasSeizure ||
    isUnconscious ||
    (isInfant && symptom === "fever")
  ) {
    return {
      level: "red",
      title: "Go to ER Now",
      subtitle: "This needs immediate medical attention.",
      whatToDo: [
        "Head to the nearest emergency room immediately",
        "Call emergency services (911) if condition worsens en route",
      ],
      watchFor: [
        "Rapid deterioration in alertness or responsiveness",
        "Any change in skin color (turning blue or very pale)",
      ],
    };
  }

  if (
    hasHighFever ||
    hasRash ||
    hasVomiting ||
    (hasDiarrhea && hasDehydration) ||
    hasPersistentCough ||
    hasEarPain
  ) {
    return {
      level: "yellow",
      title: "See a Doctor Tomorrow",
      subtitle: "Schedule a visit within 24 hours.",
      whatToDo: [
        "Call your pediatrician first thing in the morning",
        "Keep your child comfortable and monitor symptoms through the night",
      ],
      watchFor: [
        "Fever rising above 39.5°C (103°F) or lasting more than 3 days",
        "New symptoms appearing or existing symptoms worsening",
      ],
      calmMessage:
        "You're doing great. Watching and acting early is the best care you can give.",
    };
  }

  let greenToDo: string[] = [];
  let greenWatch: string[] = [];

  switch (symptom) {
    case "fever":
      greenToDo = [
        "Give age-appropriate fever reducer (paracetamol/ibuprofen) as directed",
        "Ensure plenty of fluids and rest in a cool, comfortable environment",
      ];
      greenWatch = [
        "If fever rises above 39°C (102.2°F) or lasts more than 48 hours",
        "Any new symptoms like rash, stiff neck, or difficulty breathing",
      ];
      break;
    case "cough":
      greenToDo = [
        "Use a cool-mist humidifier in the room and elevate the head slightly",
        "Honey (for children over 1 year) can soothe a cough before bed",
      ];
      greenWatch = [
        "Cough lasting more than 10 days or becoming worse at night",
        "Any wheezing, labored breathing, or persistent high fever",
      ];
      break;
    case "diarrhea":
      greenToDo = [
        "Offer small, frequent sips of oral rehydration solution (ORS)",
        "Continue feeding normally — bland foods like banana, rice, toast",
      ];
      greenWatch = [
        "Signs of dehydration: no tears, dry mouth, no wet diaper in 8 hours",
        "More than 8 loose stools in a day or blood in stool",
      ];
      break;
    case "pain":
      greenToDo = [
        "Give appropriate pain relief and apply warm compress if helpful",
        "Keep your child calm, comfortable, and resting",
      ];
      greenWatch = [
        "Pain that is severe, getting worse, or not responding to pain relief",
        "Pain accompanied by swelling, fever above 38.5°C, or changes in movement",
      ];
      break;
    default:
      greenToDo = [
        "Monitor symptoms closely and keep your child rested and hydrated",
        "Ensure good nutrition and maintain normal daily routine if possible",
      ];
      greenWatch = [
        "Any symptoms worsening or not improving within 48 hours",
        "New symptoms developing, especially fever, rash, or breathing changes",
      ];
  }

  return {
    level: "green",
    title: "Home Care Tonight",
    subtitle: "You can manage this safely at home.",
    whatToDo: greenToDo,
    watchFor: greenWatch,
    calmMessage:
      "Your child is in good hands. Trust your instincts — you noticed and you acted.",
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);

  const goToDashboard = () => {
    setState((s) => ({ ...s, screen: "dashboard" }));
  };

  const selectSymptom = (symptom: Symptom) => {
    setState((s) => ({
      ...s,
      screen: "chat",
      selectedSymptom: symptom,
      answers: [],
      currentQuestion: 0,
      verdict: null,
    }));
  };

  const answerQuestion = (answer: string) => {
    setState((s) => {
      const newAnswers = [...s.answers, answer];
      const totalQuestions = 2;
      if (newAnswers.length >= totalQuestions) {
        const verdict = computeVerdict(s.selectedSymptom!, newAnswers);
        return {
          ...s,
          answers: newAnswers,
          currentQuestion: s.currentQuestion + 1,
          screen: "verdict",
          verdict,
        };
      }
      return {
        ...s,
        answers: newAnswers,
        currentQuestion: s.currentQuestion + 1,
      };
    });
  };

  const restart = () => {
    setState(initialState);
  };

  return (
    <AppContext.Provider value={{ state, goToDashboard, selectSymptom, answerQuestion, restart }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
