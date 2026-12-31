import { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { metricTone, type RadarMetric } from "../constants/assessment";
import { useColors, type Palette } from "../constants/colors";

const RING_LEVELS = [0.25, 0.5, 0.75, 1] as const;

type Point = { x: number; y: number };

function segmentStyle(p1: Point, p2: Point, thickness: number, color: string) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const midX = (p1.x + p2.x) / 2;
  const midY = (p1.y + p2.y) / 2;
  return {
    position: "absolute" as const,
    left: midX - length / 2,
    top: midY - thickness / 2,
    width: length,
    height: thickness,
    backgroundColor: color,
    borderRadius: thickness / 2,
    transform: [{ rotate: `${angle}rad` }],
  };
}

function toneColor(metric: RadarMetric, colors: Palette) {
  const tone = metricTone(metric);
  if (tone === "good") return colors.accent2;
  if (tone === "moderate") return colors.accent;
  return colors.danger;
}

/**
 * Pure React Native 7-axis radar chart (zero SVG dependencies).
 * Works identically on iOS, Android, and Web with smooth GPU-composited pop animation.
 */
export default function RadarChart({ metrics }: { metrics: readonly RadarMetric[] }) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const scaleAnim = useRef(new Animated.Value(0)).current;

  const size = Math.min(Math.max(width - 64, 280), 336);
  const center = size / 2;
  const maxRadius = size * 0.28;
  const labelRadius = size * 0.39;
  const count = metrics.length;

  useEffect(() => {
    scaleAnim.setValue(0.15);
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [metrics, scaleAnim]);

  const geometry = useMemo(() => {
    const angleAt = (i: number) => -Math.PI / 2 + (Math.PI * 2 * i) / count;

    const ringPolygons = RING_LEVELS.map((level) =>
      Array.from({ length: count }, (_, i) => {
        const a = angleAt(i);
        return {
          x: center + Math.cos(a) * maxRadius * level,
          y: center + Math.sin(a) * maxRadius * level,
        };
      })
    );

    const outerPoints = ringPolygons[ringPolygons.length - 1];

    const dataPoints = metrics.map((m, i) => {
      const a = angleAt(i);
      const ratio = Math.max(0.08, Math.min(1, m.score / 100));
      return {
        x: center + Math.cos(a) * maxRadius * ratio,
        y: center + Math.sin(a) * maxRadius * ratio,
      };
    });

    const labelPoints = metrics.map((m, i) => {
      const a = angleAt(i);
      return {
        metric: m,
        x: center + Math.cos(a) * labelRadius,
        y: center + Math.sin(a) * labelRadius,
      };
    });

    return { ringPolygons, outerPoints, dataPoints, labelPoints };
  }, [metrics, count, center, maxRadius, labelRadius]);

  return (
    <View style={[styles.canvas, { width: size, height: size }]}>
      {/* Concentric polygon grid rings */}
      {geometry.ringPolygons.map((ring, ringIdx) => (
        <View key={`ring-${RING_LEVELS[ringIdx]}`} style={StyleSheet.absoluteFill}>
          {ring.map((pt, i) => {
            const next = ring[(i + 1) % ring.length];
            const isOuter = ringIdx === RING_LEVELS.length - 1;
            return (
              <View
                key={`r-${ringIdx}-${i}`}
                style={segmentStyle(pt, next, isOuter ? 1.5 : 1, colors.border)}
              />
            );
          })}
        </View>
      ))}

      {/* Radial axis spokes */}
      {geometry.outerPoints.map((pt, i) => (
        <View
          key={`spoke-${i}`}
          style={segmentStyle({ x: center, y: center }, pt, 1, colors.border)}
        />
      ))}

      {/* Subtle scale markers on top axis */}
      {[50, 100].map((tick) => (
        <Text
          key={`tick-${tick}`}
          style={[
            styles.tickLabel,
            {
              color: colors.muted,
              left: center + 4,
              top: center - (maxRadius * tick) / 100 - 7,
            },
          ]}
        >
          {tick}
        </Text>
      ))}

      {/* Animated data polygon */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scale: scaleAnim }],
            opacity: scaleAnim,
          },
        ]}
      >
        {/* Translucent connecting spokes for soft visual fill */}
        {geometry.dataPoints.map((pt, i) => (
          <View
            key={`fill-ray-${i}`}
            style={segmentStyle({ x: center, y: center }, pt, 2, colors.accentSoft)}
          />
        ))}

        {/* Bold polygon outline */}
        {geometry.dataPoints.map((pt, i) => {
          const next = geometry.dataPoints[(i + 1) % geometry.dataPoints.length];
          return (
            <View
              key={`edge-${i}`}
              style={segmentStyle(pt, next, 2.5, colors.accent)}
            />
          );
        })}

        {/* Colored data vertex dots */}
        {geometry.dataPoints.map((pt, i) => {
          const dotColor = toneColor(metrics[i], colors);
          return (
            <View
              key={`dot-${metrics[i].key}`}
              style={[
                styles.dot,
                {
                  left: pt.x - 5.5,
                  top: pt.y - 5.5,
                  backgroundColor: dotColor,
                  borderColor: colors.bg,
                },
              ]}
            />
          );
        })}
      </Animated.View>

      {/* Axis labels + exact scores */}
      {geometry.labelPoints.map(({ metric, x, y }) => {
        const badgeColor = toneColor(metric, colors);
        return (
          <View
            key={`lbl-${metric.key}`}
            style={[
              styles.labelWrap,
              {
                left: x - 39,
                top: y - 16,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.axisLabel, { color: colors.text }]}
            >
              {metric.shortLabel}
            </Text>
            <Text style={[styles.axisScore, { color: badgeColor }]}>
              {metric.score}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    alignSelf: "center",
    position: "relative",
  },
  dot: {
    position: "absolute",
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2,
  },
  tickLabel: {
    position: "absolute",
    fontSize: 9,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  labelWrap: {
    position: "absolute",
    width: 78,
    alignItems: "center",
  },
  axisLabel: {
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
  },
  axisScore: {
    fontSize: 11,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
});
