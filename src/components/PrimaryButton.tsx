import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, spacing } from "../ui/theme";

interface Props {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
}

export function PrimaryButton({ title, icon, onPress, disabled = false }: Props) {
  return (
    <Pressable style={[styles.button, disabled ? styles.disabled : null]} onPress={onPress} disabled={disabled}>
      {icon ? <Ionicons name={icon} size={20} color={colors.white} /> : null}
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.md
  },
  disabled: {
    opacity: 0.5
  },
  text: {
    color: colors.background,
    fontSize: 16,
    fontWeight: "900"
  }
});
