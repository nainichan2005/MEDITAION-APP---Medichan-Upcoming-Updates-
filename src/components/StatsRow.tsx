import { View } from "react-native";
import { theme } from "../constants/theme";
import StatBox from "./StatBox";
import type { Stats } from "../types/meditation";

export default function StatsRow({ stats }: {
  stats: Stats;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 10, marginBottom: theme.spacing.lg } as any}>
      <StatBox label="Day streak" value={stats.streak} />
      <StatBox label="Min today" value={stats.minutesToday} />
      <StatBox label="Total sessions" value={stats.totalSessions} />
    </View>
  );
}
