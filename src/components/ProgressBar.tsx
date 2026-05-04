import { StyleSheet, View } from "react-native";
import { colors } from "../ui/theme";

export function ProgressBar({ progress }: { progress: number }) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.max(4, clamped)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 14,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: colors.background,
    overflow: "hidden"
  },
  fill: {
    height: "100%",
    backgroundColor: colors.primary
  }
});
