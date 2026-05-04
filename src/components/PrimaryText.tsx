import { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import { colors } from "../ui/theme";

export function PrimaryText({ children }: { children: ReactNode }) {
  return <Text style={styles.text}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 0,
    lineHeight: 41
  }
});

