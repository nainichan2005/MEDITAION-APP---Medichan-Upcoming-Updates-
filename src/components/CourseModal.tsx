import { useColors } from "../constants/colors";
import { View, Text, Pressable, ScrollView, Modal } from "react-native";
import { theme } from "../constants/theme";
import type { Course } from "../types/meditation";

export default function CourseModal({
  course,
  completed,
  onToggle,
  onClose,
}: {
  course: Course | null;
  completed: string[];
  onToggle: (lessonId: string) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  return (
    <Modal visible={!!course} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: 48, paddingHorizontal: theme.spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>{course?.title}</Text>
        <Text style={{ color: colors.muted, marginTop: 6, marginBottom: 20, fontSize: 13 }}>
          Tap a lesson to mark it complete.
        </Text>

        <ScrollView>
          {course?.lessons.map((l, i) => {
            const done = completed.includes(l.id);
            return (
              <Pressable
                key={l.id}
                onPress={() => onToggle(l.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: done ? colors.accent : colors.border,
                  backgroundColor: done ? colors.accentSoft : colors.card,
                  padding: theme.spacing.sm,
                  marginBottom: 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: "700" }}>
                    {i + 1}. {l.title}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{l.minutes} min</Text>
                </View>
                <Text style={{ color: done ? colors.accent2 : colors.muted, fontWeight: "800" }}>
                  {done ? "Done ✓" : "Mark done"}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={{
            marginVertical: 20,
            paddingVertical: 14,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={{ textAlign: "center", color: colors.text, fontWeight: "700" }}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
