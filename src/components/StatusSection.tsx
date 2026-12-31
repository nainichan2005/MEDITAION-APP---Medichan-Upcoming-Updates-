import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AssessmentAnswers } from "../constants/assessment";
import { useColors } from "../constants/colors";
import { TOTAL_LESSONS } from "../constants/data";
import { theme } from "../constants/theme";
import type { Stats } from "../types/meditation";
import { DEFAULT_PROFILE, buildChallenges, type Profile } from "../utils/challenges";
import AnalysisGraph from "./AnalysisGraph";
import AssessmentModal from "./AssessmentModal";
import Hero from "./Hero";
import Panel from "./Panel";
import ProgressBar from "./ProgressBar";
import StatBox from "./StatBox";
import StreakCalendar from "./StreakCalendar";

export default function StatusSection({
  profile,
  stats,
  assessment,
  onSaveAssessment,
  onApplyMinutes,
  onOpenChallenges,
  onOpenTimer,
  onStartBreathing,
}: {
  profile: Profile | null;
  stats: Stats;
  assessment: AssessmentAnswers | null;
  onSaveAssessment: (answers: AssessmentAnswers) => void;
  onApplyMinutes: (minutes: number) => void;
  onOpenChallenges: () => void;
  onOpenTimer: () => void;
  onStartBreathing: () => void;
}) {
  const colors = useColors();
  const [modalOpen, setModalOpen] = useState(false);

  const { challengesDone, challengesTotal } = useMemo(() => {
    const activeProfile = profile ?? DEFAULT_PROFILE;
    const doneSet = new Set(stats.challengesDone);
    const list = buildChallenges(activeProfile, stats, doneSet);
    return {
      challengesDone: list.reduce((acc, c) => (c.progress >= 1 ? acc + 1 : acc), 0),
      challengesTotal: list.length,
    };
  }, [profile, stats]);

  const totalMinutes = useMemo(() => {
    let allMin = 0;
    for (const entry of Object.values(stats.history)) {
      allMin += entry.minutes;
    }
    return allMin;
  }, [stats.history]);

  const lessonsDone = stats.completedLessons.length;
  const lessonRatio = TOTAL_LESSONS > 0 ? lessonsDone / TOTAL_LESSONS : 0;
  const challengeRatio = challengesTotal > 0 ? challengesDone / challengesTotal : 0;

  return (
    <View style={styles.container}>
      <Hero
        title="Your Status"
        done={challengesDone}
        total={challengesTotal}
        note={
          challengesDone === challengesTotal
            ? "You completed all daily challenges today."
            : `${stats.streak} day streak · ${stats.minutesToday} min meditated today`
        }
      />

      <AnalysisGraph
        answers={assessment}
        onStartCheckIn={() => setModalOpen(true)}
        onApplyMinutes={onApplyMinutes}
      />

      <View style={styles.statGrid}>
        <StatBox label="Day streak" value={stats.streak} />
        <StatBox label="Total min" value={totalMinutes} />
        <StatBox label="Sessions" value={stats.totalSessions} />
      </View>

      <View style={styles.statGrid}>
        <StatBox label="Min today" value={stats.minutesToday} />
        <StatBox label="Sat today" value={stats.sessionsToday} />
        <StatBox label="Breath cycles" value={stats.breathCyclesToday} />
      </View>

      <StreakCalendar stats={stats} defaultExpanded />

      <Panel style={styles.card}>
        <View style={styles.progressBlock}>
          <View style={styles.rowHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily challenges</Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>
              {challengesDone}/{challengesTotal}
            </Text>
          </View>
          <ProgressBar value={challengeRatio} />
        </View>

        <View style={[styles.progressBlock, styles.progressSpacer]}>
          <View style={styles.rowHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Course lessons</Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>
              {lessonsDone}/{TOTAL_LESSONS}
            </Text>
          </View>
          <ProgressBar value={lessonRatio} />
        </View>
      </Panel>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={onOpenTimer}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { borderColor: colors.accent, backgroundColor: colors.accentSoft },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.accent }]}>Open timer</Text>
        </Pressable>

        <Pressable
          onPress={onStartBreathing}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { borderColor: colors.border, backgroundColor: colors.panel },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.text }]}>Breathe</Text>
        </Pressable>

        <Pressable
          onPress={onOpenChallenges}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { borderColor: colors.border, backgroundColor: colors.panel },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.actionLabel, { color: colors.text }]}>Challenges</Text>
        </Pressable>
      </View>

      {/* Mount questionnaire modal only while open to avoid idle memory overhead. */}
      {modalOpen ? (
        <AssessmentModal
          visible={modalOpen}
          initialAnswers={assessment}
          onSave={(answers) => {
            onSaveAssessment(answers);
            setModalOpen(false);
          }}
          onClose={() => setModalOpen(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    gap: 12,
    paddingBottom: theme.spacing.md,
  },
  statGrid: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    marginBottom: 0,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  cardMeta: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  progressBlock: {
    gap: 2,
  },
  progressSpacer: {
    marginTop: 14,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
