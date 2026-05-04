import { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import { colors } from "../ui/theme";

interface Props {
  children: ReactNode;
  tone?: "default" | "warning" | "success";
}

export function SecondaryText({ children, tone = "default" }: Props) {
  return <Text style={[styles.text, tone === "warning" ? styles.warning : null, tone === "success" ? styles.success : null]}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 23
  },
  warning: {
    color: colors.warning
  },
  success: {
    color: colors.primary
  }
});

