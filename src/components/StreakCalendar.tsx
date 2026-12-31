import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import type { Stats } from "../types/meditation";
import {
  formatFriendlyDate,
  formatMonthTitle,
  getActiveStreakKeys,
  getMonthGrid,
  getRecentDays,
  localDateKey,
  type DaySummary,
} from "../utils/stats";
import { smoothLayout } from "../utils/motion";
import Panel from "./Panel";

const WEEKDAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export default function StreakCalendar({
  stats,
  defaultExpanded = false,
}: {
  stats: Stats;
  defaultExpanded?: boolean;
}) {
  const colors = useColors();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayKey = localDateKey(now);

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [selectedKey, setSelectedKey] = useState<string>(todayKey);
  const [viewDate, setViewDate] = useState({ year: currentYear, month: currentMonth });

  // O(streak) Set so every day cell checks streak membership in O(1).
  const streakKeys = useMemo(
    () => getActiveStreakKeys(stats.streak, stats.lastSessionDate),
    [stats.streak, stats.lastSessionDate]
  );

  const recentDays = useMemo(() => getRecentDays(stats.history, 7), [stats.history]);
  const weekMinutes = useMemo(
    () => recentDays.reduce((sum, d) => sum + d.minutes, 0),
    [recentDays]
  );

  const monthCells = useMemo(
    () =>
      expanded ? getMonthGrid(stats.history, viewDate.year, viewDate.month) : [],
    [expanded, stats.history, viewDate.year, viewDate.month]
  );

  const selectedDay: DaySummary = useMemo(() => {
    const entry = stats.history[selectedKey];
    const isStreak = streakKeys.has(selectedKey);
    const recentMatch = recentDays.find((d) => d.key === selectedKey);
    if (recentMatch) return recentMatch;

    const monthMatch = monthCells.find((d) => d?.key === selectedKey);
    if (monthMatch) return monthMatch;

    return {
      key: selectedKey,
      label: "",
      dayNumber: Number(selectedKey.split("-")[2] ?? 0),
      minutes: entry?.minutes ?? (isStreak && selectedKey === stats.lastSessionDate ? stats.minutesToday : 0),
      sessions: entry?.sessions ?? (isStreak && selectedKey === stats.lastSessionDate ? stats.sessionsToday : 0),
      breathCycles: entry?.breathCycles ?? 0,
      isToday: selectedKey === todayKey,
      isFuture: selectedKey > todayKey,
    };
  }, [selectedKey, stats, streakKeys, recentDays, monthCells, todayKey]);

  const isCurrentMonth =
    viewDate.year === currentYear && viewDate.month === currentMonth;

  const shiftMonth = (delta: number) => {
    smoothLayout(180);
    setViewDate((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const renderDayCell = (day: DaySummary, compact: boolean) => {
    const inStreak = streakKeys.has(day.key);
    const hasActivity = day.minutes > 0 || day.sessions > 0 || inStreak;
    const isSelected = day.key === selectedKey;

    const bgColor = hasActivity
      ? inStreak
        ? colors.accent2
        : colors.accentSoft
      : compact
      ? colors.card
      : "transparent";

    const textColor = hasActivity && inStreak
      ? colors.bg
      : day.isFuture
      ? colors.border
      : day.isToday
      ? colors.accent
      : colors.text;

    const borderColor = isSelected
      ? colors.accent
      : day.isToday
      ? colors.accent
      : hasActivity && !inStreak
      ? colors.accent
      : compact
      ? colors.border
      : "transparent";

    const accessibilityLabel = `${formatFriendlyDate(day.key)}${
      hasActivity ? `, ${day.minutes} minutes, ${day.sessions} sessions` : ", no session"
    }${inStreak ? ", streak day" : ""}`;

    return (
      <Pressable
        key={day.key}
        disabled={day.isFuture}
        onPress={() => setSelectedKey(day.key)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: isSelected, disabled: day.isFuture }}
        style={({ pressed }) => [
          compact ? styles.weekCell : styles.monthCell,
          pressed && !day.isFuture && styles.pressed,
        ]}
      >
        {compact ? (
          <Text
            style={[
              styles.weekDayLabel,
              { color: day.isToday ? colors.accent : colors.muted },
              day.isToday && styles.boldText,
            ]}
          >
            {day.label}
          </Text>
        ) : null}

        <View
          style={[
            compact ? styles.weekCircle : styles.monthCircle,
            {
              backgroundColor: bgColor,
              borderColor,
              borderWidth: isSelected || day.isToday ? 2 : compact ? 1 : 0,
            },
          ]}
        >
          <Text
            style={[
              compact ? styles.weekNum : styles.monthNum,
              { color: textColor },
              (inStreak || isSelected || day.isToday) && styles.boldText,
            ]}
          >
            {inStreak && compact ? "✓" : day.dayNumber}
          </Text>
        </View>

        {compact ? (
          <Text style={[styles.weekSub, { color: hasActivity ? colors.text : colors.muted }]}>
            {day.minutes > 0 ? `${day.minutes}m` : day.isToday ? "Today" : "·"}
          </Text>
        ) : null}
      </Pressable>
    );
  };

  const selectedInStreak = streakKeys.has(selectedDay.key);
  const selectedHasActivity =
    selectedDay.minutes > 0 || selectedDay.sessions > 0 || selectedInStreak;

  return (
    <Panel style={styles.panel}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>Last 7 days</Text>
          <Text style={[styles.subHeading, { color: colors.muted }]}>
            {stats.streak} day streak · {weekMinutes} min this week
          </Text>
        </View>

        <Pressable
          onPress={() => {
            smoothLayout(240);
            setExpanded((v) => !v);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          style={({ pressed }) => [
            styles.toggleBtn,
            {
              borderColor: expanded ? colors.accent : colors.border,
              backgroundColor: expanded ? colors.accentSoft : colors.card,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.toggleLabel,
              { color: expanded ? colors.accent : colors.text },
            ]}
          >
            {expanded ? "Hide calendar" : "Calendar"}
          </Text>
        </Pressable>
      </View>

      {/* Weekly streak strip */}
      <View style={styles.weekRow}>
        {recentDays.map((day) => renderDayCell(day, true))}
      </View>

      {/* Expandable full month calendar */}
      {expanded ? (
        <View style={[styles.calendarWrap, { borderTopColor: colors.border }]}>
          <View style={styles.monthNav}>
            <Pressable
              onPress={() => shiftMonth(-1)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              style={({ pressed }) => [
                styles.navBtn,
                { borderColor: colors.border, backgroundColor: colors.card },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.navArrow, { color: colors.text }]}>‹</Text>
            </Pressable>

            <Text style={[styles.monthTitle, { color: colors.text }]}>
              {formatMonthTitle(viewDate.year, viewDate.month)}
            </Text>

            <Pressable
              onPress={() => shiftMonth(1)}
              disabled={isCurrentMonth}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Next month"
              accessibilityState={{ disabled: isCurrentMonth }}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  opacity: isCurrentMonth ? 0.35 : 1,
                },
                pressed && !isCurrentMonth && styles.pressed,
              ]}
            >
              <Text style={[styles.navArrow, { color: colors.text }]}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekdayHeaderRow}>
            {WEEKDAY_HEADERS.map((letter, idx) => (
              <Text key={`${letter}-${idx}`} style={[styles.weekdayHeader, { color: colors.muted }]}>
                {letter}
              </Text>
            ))}
          </View>

          <View style={styles.monthGrid}>
            {monthCells.map((cell, index) =>
              cell ? (
                renderDayCell(cell, false)
              ) : (
                <View key={`empty-${index}`} style={styles.monthCell} />
              )
            )}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent2 }]} />
              <Text style={[styles.legendText, { color: colors.muted }]}>Streak day</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accent },
                ]}
              />
              <Text style={[styles.legendText, { color: colors.muted }]}>Active day</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.accent },
                ]}
              />
              <Text style={[styles.legendText, { color: colors.muted }]}>Today</Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* Selected day details */}
      <View
        style={[
          styles.detailBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.detailDate, { color: colors.text }]}>
          {formatFriendlyDate(selectedDay.key)}
          {selectedDay.isToday ? " · Today" : ""}
        </Text>
        <Text
          style={[
            styles.detailStats,
            { color: selectedInStreak ? colors.accent2 : colors.muted },
          ]}
        >
          {selectedHasActivity
            ? `${selectedDay.minutes} min · ${selectedDay.sessions} ${
                selectedDay.sessions === 1 ? "session" : "sessions"
              }${
                selectedDay.breathCycles > 0
                  ? ` · ${selectedDay.breathCycles} breaths`
                  : ""
              }${selectedInStreak ? " · Streak ✓" : ""}`
            : "No session logged on this day"}
        </Text>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginBottom: 0,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  heading: {
    fontSize: 15,
    fontWeight: "800",
  },
  subHeading: {
    fontSize: 12,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  toggleLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  weekCell: {
    flex: 1,
    alignItems: "center",
    gap: 5,
  },
  weekDayLabel: {
    fontSize: 11,
  },
  weekCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  weekNum: {
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  weekSub: {
    fontSize: 10,
    fontVariant: ["tabular-nums"],
  },
  calendarWrap: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 10,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  navArrow: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 20,
  },
  monthTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  weekdayHeaderRow: {
    flexDirection: "row",
  },
  weekdayHeader: {
    width: "14.2857%",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  monthCell: {
    width: "14.2857%",
    alignItems: "center",
    paddingVertical: 3,
  },
  monthCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  monthNum: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
    paddingTop: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 11,
  },
  detailBox: {
    borderRadius: theme.radius.sm + 2,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 2,
  },
  detailDate: {
    fontSize: 12,
    fontWeight: "700",
  },
  detailStats: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  boldText: {
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
});
