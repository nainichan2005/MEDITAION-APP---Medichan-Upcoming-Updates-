import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { ALL_LESSONS, COURSES_WITH_META, TOTAL_LESSONS } from "../constants/data";
import { theme } from "../constants/theme";
import { smoothLayout } from "../utils/motion";
import Hero from "./Hero";
import ProgressBar from "./ProgressBar";

export default function CourseSection({
  completedLessons,
  onToggle,
  onPracticeLesson,
}: {
  completedLessons: string[];
  onToggle: (lessonId: string) => void;
  onPracticeLesson: (minutes: number) => void;
}) {
  const colors = useColors();
  const [openId, setOpenId] = useState<string | null>(COURSES_WITH_META[0]?.id ?? null);

  // Convert to Set once -> O(1) lookup per lesson instead of O(C * L * completed).
  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const { totalDone, nextLesson } = useMemo(() => {
    let count = 0;
    let next = undefined;
    for (const lesson of ALL_LESSONS) {
      if (completedSet.has(lesson.id)) count++;
      else if (!next) next = lesson;
    }
    return { totalDone: count, nextLesson: next };
  }, [completedSet]);

  return (
    <View style={styles.container}>
      <Hero
        title="Your lessons"
        done={totalDone}
        total={TOTAL_LESSONS}
        note={nextLesson ? `Up next: ${nextLesson.title}` : "You've completed every lesson."}
      />

      {COURSES_WITH_META.map((course) => {
        const open = course.id === openId;
        const done = course.lessons.reduce(
          (acc, l) => (completedSet.has(l.id) ? acc + 1 : acc),
          0
        );
        return (
          <View
            key={course.id}
            style={[
              styles.card,
              {
                backgroundColor: colors.panel,
                borderColor: open ? colors.accent : colors.border,
              },
            ]}
          >
            <Pressable
              onPress={() => {
                smoothLayout(220);
                setOpenId(open ? null : course.id);
              }}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <View style={styles.headerRow}>
                <Text style={[styles.courseTitle, { color: colors.text }]}>{course.title}</Text>
                <Text style={[styles.chevron, { color: colors.accent }]}>{open ? "−" : "+"}</Text>
              </View>
              <Text style={[styles.meta, { color: colors.muted }]}>
                {done} of {course.lessons.length} done · {course.totalMinutes} min
              </Text>
              <ProgressBar value={done / course.lessons.length} />
            </Pressable>

            {open ? (
              <View style={styles.lessonList}>
                {course.lessons.map((l) => {
                  const complete = completedSet.has(l.id);
                  return (
                    <View
                      key={l.id}
                      style={[
                        styles.lessonRow,
                        {
                          backgroundColor: complete ? colors.accentSoft : colors.card,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => onToggle(l.id)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: complete }}
                        style={({ pressed }) => [
                          styles.lessonToggle,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.checkIcon,
                            { color: complete ? colors.accent2 : colors.muted },
                          ]}
                        >
                          {complete ? "✓" : "○"}
                        </Text>
                        <View style={styles.lessonInfo}>
                          <Text style={[styles.lessonTitle, { color: colors.text }]}>
                            {l.title}
                          </Text>
                          <Text style={[styles.lessonMeta, { color: colors.muted }]}>
                            {complete ? "Completed" : `${l.minutes} min practice`}
                          </Text>
                        </View>
                      </Pressable>

                      <Pressable
                        onPress={() => onPracticeLesson(l.minutes)}
                        accessibilityRole="button"
                        accessibilityLabel={`Start ${l.minutes} minute timer for ${l.title}`}
                        style={({ pressed }) => [
                          styles.startPill,
                          { borderColor: colors.accent, backgroundColor: colors.panel },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={[styles.startLabel, { color: colors.accent }]}>
                          ▶ {l.minutes}m
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    gap: 12,
    paddingBottom: theme.spacing.sm,
  },
  card: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    padding: theme.spacing.md,
  },
  pressed: {
    opacity: 0.72,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  courseTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  chevron: {
    fontSize: 22,
    fontWeight: "600",
  },
  meta: {
    marginVertical: 8,
    fontSize: 13,
  },
  lessonList: {
    marginTop: 8,
    gap: 8,
  },
  lessonRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: theme.radius.sm + 2,
    padding: theme.spacing.sm,
    gap: 10,
  },
  lessonToggle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  checkIcon: {
    fontSize: 18,
    fontWeight: "800",
    width: 22,
    textAlign: "center",
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontWeight: "600",
    fontSize: 14,
  },
  lessonMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  startPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  startLabel: {
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
