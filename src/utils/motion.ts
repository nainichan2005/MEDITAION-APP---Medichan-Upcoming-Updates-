import { LayoutAnimation, Platform } from "react-native";

/**
 * Triggers a calm GPU-friendly layout transition for accordion toggles,
 * calendar expand/collapse, filter switches, and form mode changes.
 * Safe no-op on Web where LayoutAnimation is unavailable.
 */
export function smoothLayout(durationMs = 220) {
  if (Platform.OS === "web") return;
  try {
    LayoutAnimation.configureNext({
      duration: durationMs,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });
  } catch {
    // Gracefully skip if runtime disables layout animations.
  }
}
