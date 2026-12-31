import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";

export const TABS = ["Home", "Status", "Challenges", "Courses", "Settings"] as const;
export type Tab = (typeof TABS)[number];

const LABELS: Record<Tab, string> = {
  Home: "Home",
  Status: "Your Status",
  Challenges: "Challenges",
  Courses: "Courses",
  Settings: "Settings",
};

const ICONS: Record<Tab, string> = {
  Home: "⌂",
  Status: "◉",
  Challenges: "☑",
  Courses: "▤",
  Settings: "⚙",
};

function TabItem({
  tab,
  selected,
  onPress,
}: {
  tab: Tab;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(selected ? 1.08 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: selected ? 1.12 : 1,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();
  }, [selected, scale]);

  const tint = selected ? colors.accent : colors.muted;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={LABELS[tab]}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.item,
        { borderTopColor: selected ? colors.accent : "transparent" },
        pressed && styles.pressed,
      ]}
    >
      <Animated.Text style={[styles.icon, { color: tint, transform: [{ scale }] }]}>
        {ICONS[tab]}
      </Animated.Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, { color: tint }]}
      >
        {LABELS[tab]}
      </Text>
    </Pressable>
  );
}

export default function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  const colors = useColors();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          borderColor: colors.border,
          backgroundColor: colors.panel,
        },
      ]}
    >
      {TABS.map((tab) => (
        <TabItem
          key={tab}
          tab={tab}
          selected={tab === active}
          onPress={() => onChange(tab)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  item: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderTopWidth: 2,
    gap: 2,
  },
  pressed: {
    opacity: 0.72,
  },
  icon: {
    fontSize: 19,
    lineHeight: 21,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
  },
});
