import * as Notifications from "expo-notifications";

import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { StatusBar } from "expo-status-bar";
import { requireOptionalNativeModule } from "expo";
import { useState } from "react";

type FibonacciServiceModule = {
  start: () => boolean;
};

const fibonacciService =
  Platform.OS === "android"
    ? requireOptionalNativeModule<FibonacciServiceModule>("FibonacciService")
    : null;

export default function App() {
  const [starting, setStarting] = useState(false);
  const [requested, setRequested] = useState(false);
  const [message, setMessage] = useState("");

  async function startMining() {
    if (!fibonacciService) {
      setMessage(
        Platform.OS === "android"
          ? "Native service missing. Install the Android app with npm run android, not Expo Go."
          : "The compute service is available on Android only.",
      );
      return;
    }

    setStarting(true);
    setMessage("");

    try {
      const currentPermission = await Notifications.getPermissionsAsync();
      const permission = currentPermission.granted
        ? currentPermission
        : await Notifications.requestPermissionsAsync();

      if (!permission.granted) {
        setMessage(
          "Allow notifications so Android can show the foreground service.",
        );
        return;
      }

      fibonacciService.start();
      setRequested(true);
      setMessage("Demo started. Check the notification for the Python result.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not start the compute demo.",
      );
    } finally {
      setStarting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandIcon}>
            <View style={styles.brandIconCore}>
              <Text style={styles.brandIconText}>H</Text>
            </View>
            <View style={styles.brandIconSpark} />
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>HASHFORGE</Text>
            <Text style={styles.brandSubtitle}>AI-INSPIRED COMPUTE</Text>
          </View>
          <View style={styles.demoBadge}>
            <View style={styles.demoDot} />
            <Text style={styles.demoBadgeText}>DEMO</Text>
          </View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.kicker}>YOUR LOCAL COMPUTE RIG</Text>
          <Text style={styles.title}>Mine smarter.</Text>
          <Text style={styles.subtitle}>
            A clean, AI-inspired dashboard for your Python compute demo.
          </Text>
        </View>

        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <View>
              <Text style={styles.cardEyebrow}>COMPUTE SESSION</Text>
              <Text style={styles.cardHeading}>Fibonacci worker</Text>
            </View>
            <View
              style={[styles.stateBadge, requested && styles.stateBadgeActive]}
            >
              <View
                style={[styles.stateDot, requested && styles.stateDotActive]}
              />
              <Text style={styles.stateText}>
                {requested ? "REQUESTED" : "READY"}
              </Text>
            </View>
          </View>

          <View style={styles.rigWrap}>
            <View style={styles.rigOuterRing}>
              <View style={styles.rigMiddleRing}>
                <View style={styles.rigCore}>
                  <Text style={styles.rigValue}>50</Text>
                  <Text style={styles.rigUnit}>TERMS</Text>
                </View>
              </View>
            </View>
            <View style={styles.rigSparkTop} />
            <View style={styles.rigSparkBottom} />
          </View>

          <Text style={styles.readyTitle}>
            {requested ? "Compute request sent" : "Your rig is ready"}
          </Text>
          <Text style={styles.readySubtitle}>
            Embedded Python · Android foreground service
          </Text>

          <View style={styles.metrics}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>WORKLOAD</Text>
              <Text style={styles.metricValue}>50 terms</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>ENGINE</Text>
              <Text style={styles.metricValue}>Python 3.13</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start Mining demo"
            disabled={starting}
            onPress={startMining}
            style={({ pressed }) => [
              styles.startButton,
              (pressed || starting) && styles.startButtonPressed,
            ]}
          >
            <View style={styles.buttonMark}>
              <View style={styles.buttonMarkBar} />
            </View>
            <Text style={styles.startButtonText}>
              {starting ? "STARTING..." : "START MINING"}
            </Text>
            <Text style={styles.buttonArrow}>›</Text>
          </Pressable>

          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {message}
          </Text>
        </View>

        <View style={styles.disclosureCard}>
          <View style={styles.disclosureHeader}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoIconText}>i</Text>
            </View>
            <Text style={styles.disclosureTitle}>SIMULATION MODE</Text>
          </View>
          <Text style={styles.disclosureText}>
            This demo computes Fibonacci numbers in Python. It does not mine
            cryptocurrency, connect to a wallet, or generate rewards.
          </Text>
        </View>

        <Text style={styles.footer}>
          PRIVATE BY DESIGN · COMPUTE RUNS ON DEVICE
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#07111B",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 32,
    paddingBottom: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  brandIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: "#102B38",
    borderWidth: 1,
    borderColor: "#1C4E58",
  },
  brandIconCore: {
    width: 27,
    height: 27,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: "#15D8B5",
  },
  brandIconText: {
    color: "#06151D",
    fontSize: 17,
    fontWeight: "900",
  },
  brandIconSpark: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#B5FFE8",
  },
  brandCopy: {
    flex: 1,
    marginLeft: 11,
  },
  brandName: {
    color: "#F3FAFC",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    marginTop: 3,
    color: "#7692A4",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.7,
  },
  demoBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#27504D",
    backgroundColor: "#102522",
  },
  demoDot: {
    width: 6,
    height: 6,
    marginRight: 6,
    borderRadius: 3,
    backgroundColor: "#4BE1AA",
  },
  demoBadgeText: {
    color: "#86EAC1",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  intro: {
    marginTop: 30,
  },
  kicker: {
    color: "#36D9BB",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    marginTop: 8,
    color: "#F4FAFC",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
  },
  subtitle: {
    maxWidth: 310,
    marginTop: 7,
    color: "#91A7B6",
    fontSize: 14,
    lineHeight: 21,
  },
  sessionCard: {
    marginTop: 22,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#183344",
    backgroundColor: "#0B1A27",
    elevation: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  sessionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardEyebrow: {
    color: "#7894A6",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  cardHeading: {
    marginTop: 5,
    color: "#E8F2F6",
    fontSize: 16,
    fontWeight: "700",
  },
  stateBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#142532",
  },
  stateBadgeActive: {
    backgroundColor: "#102C29",
  },
  stateDot: {
    width: 6,
    height: 6,
    marginRight: 6,
    borderRadius: 3,
    backgroundColor: "#8096A3",
  },
  stateDotActive: {
    backgroundColor: "#4BE1AA",
  },
  stateText: {
    color: "#A8BBC6",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  rigWrap: {
    alignSelf: "center",
    width: 174,
    height: 174,
    marginTop: 22,
    marginBottom: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  rigOuterRing: {
    width: 158,
    height: 158,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 79,
    borderWidth: 1,
    borderColor: "#1D5960",
    backgroundColor: "#0C242C",
  },
  rigMiddleRing: {
    width: 132,
    height: 132,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 66,
    borderWidth: 1,
    borderColor: "#23505B",
    backgroundColor: "#0B1A26",
  },
  rigCore: {
    width: 101,
    height: 101,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 51,
    backgroundColor: "#102B36",
  },
  rigValue: {
    color: "#D8FFF4",
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  rigUnit: {
    marginTop: -2,
    color: "#5CE0C1",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
  },
  rigSparkTop: {
    position: "absolute",
    top: 5,
    right: 40,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#69F0D0",
    shadowColor: "#37E5C1",
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
  rigSparkBottom: {
    position: "absolute",
    bottom: 20,
    left: 13,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#3AA89B",
  },
  readyTitle: {
    color: "#ECF5F7",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },
  readySubtitle: {
    marginTop: 5,
    color: "#7E98A7",
    fontSize: 12,
    textAlign: "center",
  },
  metrics: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#19303E",
  },
  metricCard: {
    flex: 1,
    alignItems: "center",
  },
  metricDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#23404D",
  },
  metricLabel: {
    color: "#7893A2",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  metricValue: {
    marginTop: 5,
    color: "#E6F1F4",
    fontSize: 14,
    fontWeight: "700",
  },
  startButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "#19D7B5",
    elevation: 4,
    shadowColor: "#14DAB8",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  startButtonPressed: {
    opacity: 0.75,
  },
  buttonMark: {
    width: 17,
    height: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  buttonMarkBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: "#06201F",
    transform: [{ rotate: "25deg" }],
  },
  startButtonText: {
    color: "#06201F",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  buttonArrow: {
    marginLeft: 9,
    color: "#06201F",
    fontSize: 25,
    lineHeight: 27,
  },
  message: {
    minHeight: 34,
    marginTop: 9,
    color: "#9BB3BE",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
  },
  disclosureCard: {
    marginTop: 14,
    padding: 15,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#243541",
    backgroundColor: "#0A1721",
  },
  disclosureHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIcon: {
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderRadius: 9,
    backgroundColor: "#173A3A",
  },
  infoIconText: {
    color: "#6FE4C3",
    fontSize: 12,
    fontWeight: "800",
  },
  disclosureTitle: {
    color: "#8EE8CE",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  disclosureText: {
    marginTop: 9,
    color: "#9BAEB9",
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    marginTop: 17,
    color: "#587180",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.3,
    textAlign: "center",
  },
});
