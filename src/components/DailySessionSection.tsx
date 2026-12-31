import { StyleSheet, View } from "react-native";
import { DAILY_SESSIONS } from "../constants/data";
import type { DailySession } from "../types/meditation";
import Panel from "./Panel";
import PillButton from "./PillButton";
import SectionTitle from "./SectionTitle";

export default function DailySessionSection({
  activeSessionId,
  locked,
  onSelect,
}: {
  activeSessionId: string;
  locked: boolean;
  onSelect: (session: DailySession) => void;
}) {
  return (
    <Panel>
      <SectionTitle
        title="Daily Session"
        subtitle={locked ? "Reset the timer to change duration" : "Choose your duration"}
      />
      <View style={styles.row}>
        {DAILY_SESSIONS.map((s) => (
          <PillButton
            key={s.id}
            label={`${s.minutes} min`}
            active={s.id === activeSessionId}
            disabled={locked}
            onPress={() => onSelect(s)}
          />
        ))}
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
