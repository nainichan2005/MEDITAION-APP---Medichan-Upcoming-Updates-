import { StyleSheet, View } from "react-native";
import type { Stats } from "../types/meditation";
import StatBox from "./StatBox";
import StreakCalendar from "./StreakCalendar";

export default function StatsRow({ stats }: { stats: Stats }) {
  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <StatBox label="Day streak" value={stats.streak} />
        <StatBox label="Min today" value={stats.minutesToday} />
        <StatBox label="Total sessions" value={stats.totalSessions} />
      </View>

      <StreakCalendar stats={stats} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
});
