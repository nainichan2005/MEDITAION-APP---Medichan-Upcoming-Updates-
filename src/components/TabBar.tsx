import { useColors } from "../constants/colors";
import { View, Text, Pressable } from "react-native";

export const TABS = ["Home", "Challenges", "Courses", "Settings"] as const;
export type Tab = (typeof TABS)[number];
const ICONS: Record<Tab, string> = { Home: "⌂", Challenges: "◎", Courses: "▤", Settings: "⚙" };

export default function TabBar({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  const colors = useColors();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: "row",
        borderTopWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.panel,
      }}
    >
      {TABS.map((tab) => {
        const selected = tab === active;
        return (
          <Pressable
            key={tab}
            onPress={() => onChange(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 8,
              borderTopWidth: 2,
              borderColor: selected ? colors.accent : "transparent",
            }}
          >
            <Text style={{ color: selected ? colors.accent : colors.muted, fontSize: 22 }}>{ICONS[tab]}</Text>
            <Text style={{ color: selected ? colors.accent : colors.muted, fontSize: 12, fontWeight: "700" }}>
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
