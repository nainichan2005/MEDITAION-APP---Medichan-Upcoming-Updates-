import { useEffect, useMemo, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import {
  computeAssessmentAnalysis,
  metricTone,
  type AssessmentAnswers,
  type RadarMetric,
} from "../constants/assessment";
import { useColors, type Palette } from "../constants/colors";
import { theme } from "../constants/theme";
import Panel from "./Panel";
import RadarChart from "./RadarChart";

function colorForMetric(metric: RadarMetric, colors: Palette) {
  const tone = metricTone(metric);
  if (tone === "good") return colors.accent2;
  if (tone === "moderate") return colors.accent;
  return colors.danger;
}

function MetricBarRow({ metric }: { metric: RadarMetric }) {
  const colors = useColors();
  const barColor = colorForMetric(metric, colors);
  const anim = useRef(new Animated.Value(0.04)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.max(0.04, Math.min(1, metric.score / 100)),
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [metric.score, anim]);

  return (
    <View style={styles.metricRow}>
      <View style={styles.metricTop}>
        <View style={styles.metricTitleCol}>
          <Text style={[styles.metricName, { color: colors.text }]}>{metric.key}</Text>
          <Text style={[styles.metricHint, { color: colors.muted }]}>
            {metric.polarity === "strain" ? "Lower is calmer" : "Higher is better"}
          </Text>
        </View>
        <Text style={[styles.metricScore, { color: barColor }]}>
          {metric.score} / 100
        </Text>
      </View>
      <View style={[styles.miniTrack, { backgroundColor: colors.card }]}>
        <Animated.View
          style={[
            styles.miniFill,
            {
              backgroundColor: barColor,
              transform: [{ scaleX: anim }],
              transformOrigin: "left center",
            },
          ]}
        />
      </View>
    </View>
  );
}

export default function AnalysisGraph({
  answers,
  onStartCheckIn,
  onApplyMinutes,
}: {
  answers: AssessmentAnswers | null;
  onStartCheckIn: () => void;
  onApplyMinutes: (minutes: number) => void;
}) {
  const colors = useColors();

  const analysis = useMemo(
    () => (answers ? computeAssessmentAnalysis(answers) : null),
    [answers]
  );

  if (!answers || !analysis) {
    return (
      <Panel style={styles.emptyPanel}>
        <Text style={[styles.cardHeading, { color: colors.text }]}>
          Wellness Radar Graph
        </Text>
        <Text style={[styles.emptyCopy, { color: colors.muted }]}>
          Answer the 25-question reflection to generate your radar graph covering Anxiety,
          Depression, Stress, Self-Esteem, Life Satisfaction, Loneliness, and Sleep.
        </Text>
        <Pressable
          onPress={onStartCheckIn}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: colors.accent },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.primaryLabel, { color: colors.bg }]}>
            Start 25-question check-in
          </Text>
        </Pressable>
      </Panel>
    );
  }

  const displayName = answers.name?.trim();

  return (
    <Panel style={styles.panel}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[styles.cardHeading, { color: colors.text }]}>
            {displayName ? `${displayName}'s Radar Graph` : "Your Radar Graph"}
          </Text>
          <Text style={[styles.headerSub, { color: colors.muted }]}>
            {answers.bringingYouHere ?? "Based on your 25-question reflection"}
          </Text>
        </View>
      </View>

      {/* Profile chips */}
      <View style={styles.chipRow}>
        {answers.ageGroup ? (
          <View style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chipText, { color: colors.text }]}>Age {answers.ageGroup}</Text>
          </View>
        ) : null}
        {answers.cbtFamiliarity ? (
          <View style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.chipText, { color: colors.text }]}>
              CBT: {answers.cbtFamiliarity}
            </Text>
          </View>
        ) : null}
        {answers.therapistReferred === "Yes" ? (
          <View style={[styles.chip, { backgroundColor: colors.accentSoft, borderColor: colors.accent }]}>
            <Text style={[styles.chipText, { color: colors.accent }]}>Therapist-referred</Text>
          </View>
        ) : null}
      </View>

      {/* 7-Axis Radar Chart */}
      <View style={[styles.radarWrap, { borderTopColor: colors.border }]}>
        <RadarChart metrics={analysis.metrics} />
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent2 }]} />
          <Text style={[styles.legendText, { color: colors.muted }]}>Healthy</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.legendText, { color: colors.muted }]}>Moderate</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
          <Text style={[styles.legendText, { color: colors.muted }]}>Needs care</Text>
        </View>
      </View>

      {/* Exact 7-score breakdown */}
      <View style={[styles.metricsList, { borderTopColor: colors.border }]}>
        {analysis.metrics.map((metric) => (
          <MetricBarRow key={metric.key} metric={metric} />
        ))}
      </View>

      {/* Primary insight */}
      <View
        style={[
          styles.insightBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.insightLine, { color: colors.text }]}>
          {analysis.primaryInsight}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onApplyMinutes(analysis.recommendedMinutes)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { backgroundColor: colors.accentSoft, borderColor: colors.accent },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.accent }]}>
            Set {analysis.recommendedMinutes}m timer
          </Text>
        </Pressable>

        <Pressable
          onPress={onStartCheckIn}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.text }]}>Retake check-in</Text>
        </Pressable>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginBottom: 0,
    gap: 14,
  },
  emptyPanel: {
    marginBottom: 0,
    gap: 10,
  },
  emptyCopy: {
    fontSize: 13,
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: 4,
    paddingVertical: 13,
    borderRadius: theme.radius.md,
    alignItems: "center",
  },
  primaryLabel: {
    fontSize: 14,
    fontWeight: "800",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: "800",
  },
  headerSub: {
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  radarWrap: {
    borderTopWidth: 1,
    paddingTop: 12,
    alignItems: "center",
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: -4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: "600",
  },
  metricsList: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 10,
  },
  metricRow: {
    gap: 5,
  },
  metricTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  metricTitleCol: {
    flex: 1,
  },
  metricName: {
    fontSize: 13,
    fontWeight: "700",
  },
  metricHint: {
    fontSize: 10,
  },
  metricScore: {
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  miniTrack: {
    height: 8,
    borderRadius: theme.radius.pill,
    overflow: "hidden",
  },
  miniFill: {
    height: "100%",
    borderRadius: theme.radius.pill,
  },
  insightBox: {
    borderRadius: theme.radius.sm + 2,
    borderWidth: 1,
    padding: 12,
  },
  insightLine: {
    fontSize: 12,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
});
