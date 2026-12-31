import { Modal, Pressable, Text, View } from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";

export type DialogContent = {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm?: () => void;
};

// Alert.alert does nothing on web, so pop-ups are drawn by the app itself.
export default function Dialog({ content, onClose }: { content: DialogContent | null; onClose: () => void }) {
  const colors = useColors();
  const button = (label: string, color: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={{ padding: theme.spacing.sm }}>
      <Text style={{ color, fontWeight: "800" }}>{label}</Text>
    </Pressable>
  );

  return (
    <Modal visible={!!content} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "center", padding: theme.spacing.xl, backgroundColor: "rgba(0,0,0,0.6)" }}>
        <View style={{ backgroundColor: colors.panel, borderRadius: theme.radius, padding: theme.spacing.lg, width: "100%", maxWidth: 400, alignSelf: "center" }}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800" }}>{content?.title}</Text>
          <Text style={{ color: colors.muted, marginTop: 8 }}>{content?.message}</Text>
          <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: theme.spacing.sm }}>
            {content?.onConfirm ? (
              <>
                {button("Cancel", colors.muted, onClose)}
                {button(content.confirmLabel ?? "OK", colors.accent, () => {
                  content.onConfirm?.();
                  onClose();
                })}
              </>
            ) : (
              button("OK", colors.accent, onClose)
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
