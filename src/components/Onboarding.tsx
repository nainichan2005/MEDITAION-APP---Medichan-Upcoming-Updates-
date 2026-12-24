import { useColors } from "../constants/colors";
import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { theme } from "../constants/theme";
import ProgressBar from "./ProgressBar";
import { analyse, GOALS, STATES, TIMES, type Profile } from "../utils/challenges";

const QUESTIONS = [
  { key: "state", title: "How do you describe your current state of mind?", options: STATES },
  { key: "goal", title: "What is your goal?", options: GOALS },
  { key: "time", title: "How much time can you give daily?", options: TIMES },
] as const;

const ICONS: Record<Profile["state"] | Profile["goal"] | Profile["time"], string> = {
  "Monkey mind": "🐒",
  Restlessness: "🌪️",
  Mindfulness: "🧘",
  "Achieve mindfulness": "🪷",
  "Stress control": "🌿",
  "Self-awareness": "🪞",
  "Better focus": "🎯",
  "Emotional balance": "⚖️",
  "Anxiety relief": "🫶",
  "Better sleep": "🌙",
  "Spiritual growth": "✨",
  "2–5 minutes": "⚡",
  "10–15 minutes": "⏳",
  "20+ minutes": "🕰️",
};

export default function Onboarding({ onDone }: { onDone: (profile: Profile) => void }) {
  const colors = useColors();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Profile>>({});
  const [count, setCount] = useState(3);

  const total = QUESTIONS.length + 1;
  const question = QUESTIONS[step];
  const answered = question ? answers[question.key] !== undefined : true;
  const profile = { ...answers, count } as Profile;

  const button = (label: string, onPress: () => void, primary: boolean, disabled = false) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1,
        paddingVertical: 18,
        borderRadius: theme.radius,
        alignItems: "center",
        borderWidth: 2,
        borderColor: primary ? colors.accent : colors.border,
        backgroundColor: primary ? colors.accentSoft : "transparent",
        opacity: disabled ? 0.4 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <Text style={{ color: primary ? colors.accent : colors.text, fontSize: 16, fontWeight: "800" }}>{label}</Text>
    </Pressable>
  );

  if (step === total) {
    return (
      <View style={{ flexGrow: 1, gap: 16, paddingTop: theme.spacing.md }}>
        <View style={{ flexGrow: 1, justifyContent: "center", backgroundColor: colors.panel, borderRadius: theme.radius, padding: theme.spacing.lg }}>
          <Text style={{ color: colors.text, fontSize: 30, fontWeight: "900", marginBottom: theme.spacing.md }}>Your analysis</Text>
          <Text style={{ color: colors.text, fontSize: 18, lineHeight: 28 }}>{analyse(profile)}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 12 }}>
          {button("Back", () => setStep(step - 1), false)}
          {button("Show my challenges", () => onDone(profile), true)}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flexGrow: 1, gap: 16, paddingTop: theme.spacing.md }}>
      <ProgressBar value={(step + 1) / total} color={colors.accent} />
      <View>
        <Text style={{ color: colors.muted, fontSize: 13 }}>{`Question ${step + 1} of ${total}`}</Text>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: "900", marginTop: 6 }}>
          {question ? question.title : "How many challenges can you do daily?"}
        </Text>
      </View>

      {question ? (
        <View style={{ flexGrow: 1, gap: 10 }}>
          {question.options.map((option) => {
            const selected = answers[question.key] === option;
            return (
              <Pressable
                key={option}
                onPress={() => setAnswers((prev) => ({ ...prev, [question.key]: option }))}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={({ pressed }) => ({
                  flexGrow: 1,
                  minHeight: 52,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 14,
                  paddingHorizontal: theme.spacing.lg,
                  borderRadius: theme.radius,
                  borderWidth: 2,
                  borderColor: selected ? colors.accent : colors.border,
                  backgroundColor: selected ? colors.accentSoft : colors.panel,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <Text style={{ fontSize: 24 }} accessibilityElementsHidden importantForAccessibility="no">
                  {ICONS[option]}
                </Text>
                <Text style={{ flex: 1, color: colors.text, fontSize: 17, fontWeight: "700" }}>{option}</Text>
                <Text style={{ color: colors.accent, fontSize: 20 }}>{selected ? "✓" : ""}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={{ flexGrow: 1, justifyContent: "center" }}>
          <Text style={{ color: colors.accent, fontSize: 96, fontWeight: "900", textAlign: "center" }}>{count}</Text>
          <View style={{ flexDirection: "row", gap: 4, marginTop: 24 }}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <Pressable
                key={n}
                onPress={() => setCount(n)}
                accessibilityRole="button"
                accessibilityLabel={`${n} challenges`}
                accessibilityState={{ selected: n === count }}
                style={{ flex: 1, paddingVertical: 16, alignItems: "center" }}
              >
                <View style={{ alignSelf: "stretch", height: 48, borderRadius: 8, backgroundColor: n <= count ? colors.accent : colors.border }} />
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={{ flexDirection: "row", gap: 12 }}>
        {button("Back", () => setStep(step - 1), false, step === 0)}
        {button("Next", () => setStep(step + 1), answered, !answered)}
      </View>
    </View>
  );
}
