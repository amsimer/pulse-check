import { Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

/** Placeholder start screen (M0). Replaced by the Measure screen in M1. */
export default function IndexRoute() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Pulse Check" }} />
      <Text style={styles.title}>Pulse Check</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
  },
});
