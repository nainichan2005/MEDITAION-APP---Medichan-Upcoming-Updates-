import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { theme } from "../constants/theme";
import { useColors } from "../constants/colors";
import { COURSES } from "../constants/data";
import Hero from "./Hero";
import ProgressBar from "./ProgressBar";

export default function CourseSection({
  completedLessons,
  onToggle,
}: {
  completedLessons: string[];
  onToggle: (lessonId: string) => void;
}) {
  const colors = useColors();
  const [openId, setOpenId] = useState<string | null>(null);
  const lessons = COURSES.flatMap((c) => c.lessons);
  const next = lessons.find((l) => !completedLessons.includes(l.id));

  return (
    <View style={{ flexGrow: 1, gap: 12, paddingBottom: theme.spacing.sm }}>
      <Hero
        title="Your lessons"
        done={lessons.filter((l) => completedLessons.includes(l.id)).length}
        total={lessons.length}
        note={next ? `Up next: ${next.title}` : "You've completed every lesson."}
      />

      {COURSES.map((course) => {
        const open = course.id === openId;
        const done = course.lessons.filter((l) => completedLessons.includes(l.id)).length;
        const minutes = course.lessons.reduce((sum, l) => sum + l.minutes, 0);
        return (
          <View
            key={course.id}
            style={{
              flexGrow: 1,
              justifyContent: "center",
              backgroundColor: colors.panel,
              borderRadius: theme.radius,
              borderWidth: 1,
              borderColor: open ? colors.accent : colors.border,
              padding: theme.spacing.md,
            }}
          >
            <Pressable
              onPress={() => setOpenId(open ? null : course.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800" }}>{course.title}</Text>
                <Text style={{ color: colors.accent, fontSize: 20 }}>{open ? "−" : "+"}</Text>
              </View>
              <Text style={{ color: colors.muted, marginVertical: 8, fontSize: 13 }}>
                {done} of {course.lessons.length} done, {minutes} min
              </Text>
              <ProgressBar value={done / course.lessons.length} />
            </Pressable>

            {open
              ? course.lessons.map((l) => {
                  const complete = completedLessons.includes(l.id);
                  return (
                    <Pressable
                      key={l.id}
                      onPress={() => onToggle(l.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: complete }}
                      style={({ pressed }) => ({
                        flexDirection: "row",
                        justifyContent: "space-between",
                        padding: theme.spacing.sm,
                        marginTop: 8,
                        borderRadius: 12,
                        backgroundColor: complete || pressed ? colors.accentSoft : colors.card,
                      })}
                    >
                      <Text style={{ color: colors.text, fontWeight: "600", flex: 1 }}>{l.title}</Text>
                      <Text style={{ color: complete ? colors.accent2 : colors.muted, fontWeight: "700" }}>
                        {complete ? "✓ Done" : `${l.minutes} min`}
                      </Text>
                    </Pressable>
                  );
                })
              : null}
          </View>
        );
      })}
    </View>
  );
}
