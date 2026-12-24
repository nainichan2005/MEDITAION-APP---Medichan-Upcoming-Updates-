import { useRef, useState, type ComponentRef } from "react";
import { View, Text, Pressable, ScrollView, Animated } from "react-native";
import { theme } from "../constants/theme";
import { useColors } from "../constants/colors";
import ProgressBar from "./ProgressBar";
import type { Challenge } from "../utils/challenges";

export default function ChallengeFocus({
  challenges,
  onAction,
}: {
  challenges: Challenge[];
  onAction: (challenge: Challenge) => void;
}) {
  const colors = useColors();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const pop = useRef(new Animated.Value(1)).current;
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(() => Math.max(0, challenges.findIndex((c) => c.progress < 1)));
  const current = Math.min(page, challenges.length - 1);

  const goTo = (index: number) => {
    setPage(index);
    pager.current?.scrollTo({ x: index * width, animated: true });
  };

  const press = (c: Challenge) => {
    pop.setValue(0.85);
    Animated.spring(pop, { toValue: 1, friction: 3, useNativeDriver: true }).start();
    onAction(c);
  };

  return (
    <View style={{ flexGrow: 1, gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
        {challenges.map((c, i) => (
          <Pressable
            key={c.id}
            onPress={() => goTo(i)}
            accessibilityRole="button"
            accessibilityLabel={`Challenge ${i + 1}${c.progress >= 1 ? ", done" : ""}`}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 2,
              borderColor: i === current ? colors.accent : "transparent",
              backgroundColor: c.progress >= 1 ? colors.accentSoft : colors.card,
            }}
          >
            <Text style={{ color: c.progress >= 1 ? colors.accent2 : colors.text, fontSize: 12, fontWeight: "700" }}>
              {c.progress >= 1 ? "✓" : i + 1}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          setWidth(w);
          requestAnimationFrame(() => pager.current?.scrollTo({ x: current * w, animated: false }));
        }}
        onMomentumScrollEnd={(e) => width && setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {challenges.map((c) => {
          const complete = c.progress >= 1;
          const label =
            c.kind === "breath" ? (complete ? "Again" : "Breathe") : c.kind === "timer" ? "Timer" : complete ? "Undo" : "Done";
          return (
            <View
              key={c.id}
              style={{
                width,
                minHeight: 360,
                alignItems: "center",
                justifyContent: "space-evenly",
                padding: theme.spacing.lg,
                borderRadius: theme.radius,
                borderWidth: 2,
                borderColor: complete ? colors.accent2 : colors.border,
                backgroundColor: colors.panel,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 26, fontWeight: "800", textAlign: "center" }}>{c.title}</Text>
              <Animated.View style={{ transform: [{ scale: pop }] }}>
                <Pressable
                  onPress={() => press(c)}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    width: 160,
                    height: 160,
                    borderRadius: 80,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 4,
                    borderColor: complete ? colors.accent2 : colors.accent,
                    backgroundColor: complete || pressed ? colors.accentSoft : "transparent",
                  })}
                >
                  <Text style={{ color: complete ? colors.accent2 : colors.accent, fontSize: 24, fontWeight: "900" }}>{label}</Text>
                </Pressable>
              </Animated.View>
              <View style={{ alignSelf: "stretch" }}>
                <ProgressBar value={c.progress} />
                <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>
                  {complete ? "Complete ✓" : "Swipe for the next challenge"}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
