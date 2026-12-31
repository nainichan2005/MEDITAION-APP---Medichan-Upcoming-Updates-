import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SECTIONS,
  OPTION_EMOJIS,
  TOTAL_QUESTIONS,
  type AssessmentAnswers,
  type AssessmentQuestion,
} from "../constants/assessment";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import ProgressBar from "./ProgressBar";

const SCALE_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const SECTION_BY_ID = new Map(ASSESSMENT_SECTIONS.map((s) => [s.id, s]));

function scaleMoodEmoji(value: number | undefined): string {
  if (typeof value !== "number") return "🎚️";
  if (value <= 2) return "😌";
  if (value <= 4) return "🙂";
  if (value <= 6) return "😐";
  if (value <= 8) return "😟";
  return "😣";
}

function OptionItem({
  label,
  emoji,
  selected,
  kind,
  onPress,
}: {
  label: string;
  emoji: string;
  selected: boolean;
  kind: "single" | "multi";
  onPress: () => void;
}) {
  const colors = useColors();
  const bounce = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    bounce.setValue(0.95);
    Animated.spring(bounce, {
      toValue: 1,
      friction: 4,
      tension: 180,
      useNativeDriver: true,
    }).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: bounce }] }}>
      <Pressable
        onPress={handlePress}
        accessibilityRole={kind === "single" ? "radio" : "checkbox"}
        accessibilityState={{ checked: selected }}
        style={({ pressed }) => [
          styles.optionCard,
          {
            borderColor: selected ? colors.accent : colors.border,
            backgroundColor: selected ? colors.accentSoft : colors.panel,
          },
          pressed && styles.pressedSoft,
        ]}
      >
        <Text
          style={styles.optionEmoji}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          {emoji}
        </Text>
        <Text
          style={[
            styles.optionText,
            { color: colors.text },
            selected && styles.optionSelectedText,
          ]}
        >
          {label}
        </Text>
        <Text style={[styles.checkMark, { color: colors.accent }]}>
          {selected ? "✓" : kind === "multi" ? "○" : ""}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Progressive equalizer-style level bar for 0–10 numeric scale questions (Q6, Q13, Q18).
 */
function ScaleLevelBar({
  value,
  minLabel,
  maxLabel,
  onChange,
}: {
  value: number | undefined;
  minLabel?: string;
  maxLabel?: string;
  onChange: (n: number) => void;
}) {
  const colors = useColors();
  const pop = useRef(new Animated.Value(1)).current;

  const pick = (n: number) => {
    const clamped = Math.max(0, Math.min(10, n));
    onChange(clamped);
    pop.setValue(0.82);
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      tension: 160,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.scaleWrap}>
      <Animated.View
        style={[styles.scaleDisplayRow, { transform: [{ scale: pop }] }]}
      >
        <Text style={styles.scaleMood}>{scaleMoodEmoji(value)}</Text>
        <Text style={[styles.scaleBig, { color: colors.accent }]}>
          {typeof value === "number" ? value : "—"}
        </Text>
        <Text style={[styles.scaleOutOf, { color: colors.muted }]}>/ 10</Text>
      </Animated.View>

      <View style={styles.barsTrackRow}>
        <Pressable
          onPress={() => pick(typeof value === "number" ? value - 1 : 0)}
          disabled={value === 0}
          accessibilityRole="button"
          accessibilityLabel="Decrease level"
          style={({ pressed }) => [
            styles.nudgeBtn,
            {
              borderColor: colors.border,
              backgroundColor: colors.card,
              opacity: value === 0 ? 0.35 : 1,
            },
            pressed && value !== 0 && styles.pressedSoft,
          ]}
        >
          <Text style={[styles.nudgeText, { color: colors.text }]}>−</Text>
        </Pressable>

        <View style={styles.meterBarsWrap}>
          {SCALE_VALUES.map((n) => {
            const filled = typeof value === "number" && n <= value;
            const exact = value === n;
            const heightPct = 34 + (n / 10) * 66;
            return (
              <Pressable
                key={n}
                onPress={() => pick(n)}
                hitSlop={4}
                accessibilityRole="button"
                accessibilityLabel={`Level ${n} out of 10`}
                accessibilityState={{ selected: exact }}
                style={styles.meterBarCol}
              >
                <View style={styles.meterBarSlot}>
                  <View
                    style={[
                      styles.meterBar,
                      {
                        height: `${heightPct}%`,
                        backgroundColor: filled ? colors.accent : colors.border,
                        borderWidth: exact ? 2 : 0,
                        borderColor: colors.text,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.meterNum,
                    { color: exact ? colors.accent : colors.muted },
                    exact && styles.optionSelectedText,
                  ]}
                >
                  {n}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => pick(typeof value === "number" ? value + 1 : 5)}
          disabled={value === 10}
          accessibilityRole="button"
          accessibilityLabel="Increase level"
          style={({ pressed }) => [
            styles.nudgeBtn,
            {
              borderColor: colors.border,
              backgroundColor: colors.card,
              opacity: value === 10 ? 0.35 : 1,
            },
            pressed && value !== 10 && styles.pressedSoft,
          ]}
        >
          <Text style={[styles.nudgeText, { color: colors.text }]}>+</Text>
        </Pressable>
      </View>

      <View style={styles.scaleLabels}>
        <Text style={[styles.scaleEnd, { color: colors.muted }]}>
          0 = {minLabel}
        </Text>
        <Text style={[styles.scaleEnd, styles.scaleEndRight, { color: colors.muted }]}>
          10 = {maxLabel}
        </Text>
      </View>
    </View>
  );
}

export default function AssessmentModal({
  visible,
  initialAnswers,
  cancelLabel = "Cancel",
  onSave,
  onClose,
}: {
  visible: boolean;
  initialAnswers: AssessmentAnswers | null;
  cancelLabel?: string;
  onSave: (answers: AssessmentAnswers) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AssessmentAnswers>(initialAnswers ?? {});
  const directionRef = useRef<1 | -1>(1);

  // GPU-composited transition values for smooth question slides & emoji pops.
  const slideX = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const emojiScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      directionRef.current = 1;
      setStep(0);
      setDraft(initialAnswers ?? {});
    }
  }, [visible, initialAnswers]);

  // Animate each question transition smoothly.
  useEffect(() => {
    if (!visible) return;
    slideX.setValue(directionRef.current * 28);
    fade.setValue(0);
    emojiScale.setValue(0.6);

    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(emojiScale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step, visible, slideX, fade, emojiScale]);

  const question: AssessmentQuestion = ASSESSMENT_QUESTIONS[step];
  const section = SECTION_BY_ID.get(question.section) ?? ASSESSMENT_SECTIONS[0];
  const isLast = step === TOTAL_QUESTIONS - 1;
  const rawValue = draft[question.id];

  const isAnswered = useMemo(() => {
    if (question.kind === "text") return true; // optional short answer
    if (question.kind === "scale") return typeof rawValue === "number";
    if (question.kind === "multi") return Array.isArray(rawValue) && rawValue.length > 0;
    return typeof rawValue === "string" && rawValue.length > 0;
  }, [question.kind, rawValue]);

  const setSingle = (value: string) => {
    setDraft((prev) => ({ ...prev, [question.id]: value }));
  };

  const setScale = (value: number) => {
    setDraft((prev) => ({ ...prev, [question.id]: value }));
  };

  const toggleMulti = (option: string) => {
    setDraft((prev) => {
      const current = Array.isArray(prev[question.id])
        ? [...(prev[question.id] as string[])]
        : [];
      const exclusive = question.exclusiveOption;

      if (exclusive && option === exclusive) {
        return {
          ...prev,
          [question.id]: current.includes(exclusive) ? [] : [exclusive],
        };
      }

      const cleaned = exclusive ? current.filter((x) => x !== exclusive) : current;
      const next = cleaned.includes(option)
        ? cleaned.filter((x) => x !== option)
        : [...cleaned, option];
      return { ...prev, [question.id]: next };
    });
  };

  const handleNext = () => {
    if (!isAnswered) return;
    if (isLast) {
      onSave(draft);
      return;
    }
    directionRef.current = 1;
    setStep((s) => Math.min(TOTAL_QUESTIONS - 1, s + 1));
  };

  const handleBack = () => {
    if (step === 0) {
      onClose();
      return;
    }
    directionRef.current = -1;
    setStep((s) => Math.max(0, s - 1));
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Top header */}
          <View style={styles.topBar}>
            <View style={styles.sectionMeta}>
              <Text style={[styles.sectionTitle, { color: colors.accent }]}>
                {section.emoji} {section.title}
              </Text>
              <Text style={[styles.sectionRange, { color: colors.muted }]}>
                {section.range} · Q{question.number} of {TOTAL_QUESTIONS}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              style={({ pressed }) => [
                styles.closeBtn,
                { borderColor: colors.border, backgroundColor: colors.card },
                pressed && styles.pressedSoft,
              ]}
            >
              <Text style={[styles.closeLabel, { color: colors.text }]}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.progressWrap}>
            <ProgressBar value={(step + 1) / TOTAL_QUESTIONS} color={colors.accent} />
          </View>

          {/* Animated question body */}
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View
              style={[
                styles.animatedBody,
                {
                  opacity: fade,
                  transform: [{ translateX: slideX }],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.emojiBadge,
                  {
                    backgroundColor: colors.accentSoft,
                    borderColor: colors.border,
                    transform: [{ scale: emojiScale }],
                  },
                ]}
              >
                <Text
                  style={styles.questionEmoji}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                >
                  {question.emoji}
                </Text>
              </Animated.View>

              <Text style={[styles.questionTitle, { color: colors.text }]}>
                {question.title}
              </Text>

              {question.kind === "multi" ? (
                <Text style={[styles.helperText, { color: colors.muted }]}>
                  Select all that apply
                </Text>
              ) : question.kind === "text" ? (
                <Text style={[styles.helperText, { color: colors.muted }]}>
                  Optional — leave blank to skip
                </Text>
              ) : null}

              {question.kind === "text" ? (
                <TextInput
                  value={typeof rawValue === "string" ? rawValue : ""}
                  onChangeText={setSingle}
                  placeholder={question.placeholder}
                  placeholderTextColor={colors.muted}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={handleNext}
                  style={[
                    styles.textInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.panel,
                      borderColor: colors.accent,
                    },
                  ]}
                />
              ) : null}

              {question.kind === "scale" ? (
                <ScaleLevelBar
                  value={typeof rawValue === "number" ? rawValue : undefined}
                  minLabel={question.minLabel}
                  maxLabel={question.maxLabel}
                  onChange={setScale}
                />
              ) : null}

              {question.kind === "single" || question.kind === "multi" ? (
                <View style={styles.optionsList}>
                  {question.options?.map((option) => {
                    const selected =
                      question.kind === "single"
                        ? rawValue === option
                        : Array.isArray(rawValue) && rawValue.includes(option);
                    return (
                      <OptionItem
                        key={`${question.id}-${option}`}
                        label={option}
                        emoji={OPTION_EMOJIS[option] ?? "✨"}
                        selected={selected}
                        kind={question.kind === "single" ? "single" : "multi"}
                        onPress={() =>
                          question.kind === "single"
                            ? setSingle(option)
                            : toggleMulti(option)
                        }
                      />
                    );
                  })}
                </View>
              ) : null}
            </Animated.View>
          </ScrollView>

          {/* Footer navigation */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.navBtn,
                { borderColor: colors.border, backgroundColor: colors.card },
                pressed && styles.pressedSoft,
              ]}
            >
              <Text style={[styles.navLabel, { color: colors.text }]}>
                {step === 0 ? cancelLabel : "Back"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleNext}
              disabled={!isAnswered}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isAnswered }}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  borderColor: isAnswered ? colors.accent : colors.border,
                  backgroundColor: isAnswered ? colors.accent : colors.card,
                  opacity: isAnswered ? 1 : 0.45,
                },
                pressed && isAnswered && styles.pressedSoft,
              ]}
            >
              <Text
                style={[
                  styles.navLabel,
                  { color: isAnswered ? colors.bg : colors.muted },
                ]}
              >
                {isLast ? "See analysis ✨" : "Next"}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    paddingBottom: 10,
    gap: 10,
  },
  sectionMeta: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  sectionRange: {
    fontSize: 12,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  closeLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressWrap: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  body: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  animatedBody: {
    gap: 14,
  },
  emojiBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  questionEmoji: {
    fontSize: 28,
  },
  questionTitle: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 30,
  },
  helperText: {
    fontSize: 12,
    marginTop: -6,
  },
  textInput: {
    fontSize: 17,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    marginTop: 6,
  },
  scaleWrap: {
    marginTop: 10,
    gap: 16,
  },
  scaleDisplayRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 10,
  },
  scaleMood: {
    fontSize: 38,
  },
  scaleBig: {
    fontSize: 54,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  scaleOutOf: {
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  barsTrackRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nudgeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  nudgeText: {
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 24,
  },
  meterBarsWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 4,
    height: 76,
  },
  meterBarCol: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    height: "100%",
  },
  meterBarSlot: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
  },
  meterBar: {
    width: "100%",
    borderRadius: 5,
  },
  meterNum: {
    fontSize: 10,
    fontVariant: ["tabular-nums"],
  },
  scaleLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  scaleEnd: {
    flex: 1,
    fontSize: 11,
  },
  scaleEndRight: {
    textAlign: "right",
  },
  optionsList: {
    gap: 9,
    marginTop: 4,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
  },
  optionEmoji: {
    fontSize: 20,
    width: 26,
    textAlign: "center",
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
  },
  optionSelectedText: {
    fontWeight: "800",
  },
  checkMark: {
    fontSize: 17,
    fontWeight: "800",
    width: 20,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
  },
  navBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  navLabel: {
    fontSize: 15,
    fontWeight: "800",
  },
  pressedSoft: {
    opacity: 0.8,
  },
});
