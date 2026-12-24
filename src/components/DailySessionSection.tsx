import { View } from "react-native";
import Panel from "./Panel";
import SectionTitle from "./SectionTitle";
import PillButton from "./PillButton";
import { DAILY_SESSIONS } from "../constants/data";
import type { DailySession } from "../types/meditation";

export default function DailySessionSection({ activeSessionId, locked, onSelect }: {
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
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 } as any}>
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
