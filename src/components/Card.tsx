import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors, spacing } from "../ui/theme";

interface Props {
  children: ReactNode;
  highlight?: boolean;
}

export function Card({ children, highlight = false }: Props) {
  return <View style={[styles.card, highlight ? styles.highlight : null]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg
  },
  highlight: {
    borderColor: colors.primary,
    backgroundColor: colors.cardSoft
  }
});

