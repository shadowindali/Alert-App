import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { OneSignal } from "react-native-onesignal";
import {
  StyleSheet,
  Text,
  Platform,
  View,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import NotificationService from "./src/services/NotificationService";

function App(): React.JSX.Element {
  const [isInitialized, setIsInitialized] = useState(false);
  const [showUserIdModal, setShowUserIdModal] = useState(false);
  const [userIdsInput, setUserIdsInput] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [currentExternalUserId, setCurrentExternalUserId] =
    useState<string>("");
  const [showSetUserIdModal, setShowSetUserIdModal] = useState(false);
  const [newUserIdInput, setNewUserIdInput] = useState("");

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize OneSignal
        OneSignal.initialize("0d8f06b3-1301-4539-808a-86c961bec3b1");

        // Configure OneSignal for emergency alerts
        if (Platform.OS === "android") {
          // Request notification permission
          const hasPermission = await OneSignal.Notifications.requestPermission(
            true
          );
          console.log("Notification permission granted:", hasPermission);
        }

        // Initialize notification service
        NotificationService.initialize();

        // Get current user's OneSignal ID
        const userId = await OneSignal.User.getOnesignalId();
        const externalUserId = await OneSignal.User.getExternalId();

        setCurrentUserId(userId || "Not set");
        setCurrentExternalUserId(externalUserId || "Not set");

        setIsInitialized(true);
        console.log("App initialized successfully");
        console.log("OneSignal User ID:", userId);
        console.log("External User ID:", externalUserId);
      } catch (error) {
        console.error("Error initializing app:", error);
      }
    };

    initializeApp();
  }, []);

  const handleTestAlert = () => {
    Alert.alert(
      "Test Emergency Alert",
      "This will play an emergency sound even if your phone is on silent mode.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Test Alert",
          onPress: () => {
            NotificationService.sendTestNotification();
          },
        },
      ]
    );
  };

  const handleStopAlert = () => {
    NotificationService.stopAlertSounds();
  };

  const handleSendToAllUsers = () => {
    Alert.alert(
      "Send Alert to All Users",
      "This will send an emergency notification to all app users.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Send Alert",
          style: "destructive",
          onPress: async () => {
            try {
              const result =
                await NotificationService.sendNotificationToAllUsers(
                  "Emergency Alert",
                  "This is an emergency notification sent to all users. Please check for safety updates.",
                  "emergency"
                );

              if (result.success) {
                Alert.alert("Success", "Emergency alert sent to all users!");
              } else {
                Alert.alert("Error", `Failed to send alert: ${result.error}`);
              }
            } catch (error) {
              Alert.alert("Error", "Failed to send alert. Please try again.");
              console.error("Error sending alert to all users:", error);
            }
          },
        },
      ]
    );
  };

  const handleSendToSpecificUsers = () => {
    setShowUserIdModal(true);
  };

  const handleUserIdInput = (text: string) => {
    setUserIdsInput(text);
  };

  const handleCancelModal = () => {
    setShowUserIdModal(false);
    setUserIdsInput("");
  };

  const handleSetExternalUserId = () => {
    setShowSetUserIdModal(true);
  };

  const handleNewUserIdInput = (text: string) => {
    setNewUserIdInput(text);
  };

  const handleCancelSetUserIdModal = () => {
    setShowSetUserIdModal(false);
    setNewUserIdInput("");
  };

  const handleSetUserId = async () => {
    if (!newUserIdInput || newUserIdInput.trim() === "") {
      Alert.alert("Error", "Please enter a valid user ID.");
      return;
    }

    try {
      await OneSignal.login(newUserIdInput.trim());
      const newExternalUserId = await OneSignal.User.getExternalId();
      setCurrentExternalUserId(newExternalUserId || "Not set");
      Alert.alert(
        "Success",
        `External User ID set to: ${newUserIdInput.trim()}`
      );
      setShowSetUserIdModal(false);
      setNewUserIdInput("");
    } catch (error) {
      Alert.alert("Error", "Failed to set user ID.");
      console.error("Error setting external user ID:", error);
    }
  };

  const handleShowUserInfo = () => {
    Alert.alert(
      "Current User Information",
      `OneSignal ID: ${currentUserId}\n\nExternal User ID: ${currentExternalUserId}\n\nNote: External User ID is what you use for "Send to Specific Users"`,
      [{ text: "OK" }]
    );
  };

  const handleSendAlert = async () => {
    if (!userIdsInput || userIdsInput.trim() === "") {
      Alert.alert("Error", "Please enter at least one user ID.");
      return;
    }

    const userIds = userIdsInput
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (userIds.length === 0) {
      Alert.alert("Error", "Please enter valid user IDs.");
      return;
    }

    try {
      const result = await NotificationService.sendNotificationToSpecificUsers(
        userIds,
        "Emergency Alert",
        "You have received a targeted emergency notification. Please check for safety updates.",
        "emergency"
      );

      if (result.success) {
        Alert.alert(
          "Success",
          `Emergency alert sent to ${userIds.length} user(s)!`
        );
        setShowUserIdModal(false);
        setUserIdsInput("");
      } else {
        Alert.alert("Error", `Failed to send alert: ${result.error}`);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to send alert. Please try again.");
      console.error("Error sending alert to specific users:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Emergency Alert App</Text>
        <Text style={styles.subtitle}>
          {isInitialized
            ? "Ready to receive emergency notifications"
            : "Initializing..."}
        </Text>

        {isInitialized && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.testButton}
              onPress={handleTestAlert}
            >
              <Text style={styles.buttonText}>Test Emergency Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleStopAlert}
            >
              <Text style={styles.buttonText}>Stop Alert Sound</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sendToAllButton}
              onPress={handleSendToAllUsers}
            >
              <Text style={styles.buttonText}>Send Alert to All Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sendToSpecificButton}
              onPress={handleSendToSpecificUsers}
            >
              <Text style={styles.buttonText}>
                Send Alert to Specific Users
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.setUserIdButton}
              onPress={handleSetExternalUserId}
            >
              <Text style={styles.buttonText}>Set My User ID</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.showInfoButton}
              onPress={handleShowUserInfo}
            >
              <Text style={styles.buttonText}>Show My User Info</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.userInfoContainer}>
          <Text style={styles.userInfoText}>
            Current External User ID: {currentExternalUserId}
          </Text>
        </View>

        <Text style={styles.infoText}>
          This app will play emergency sounds even when your phone is on silent
          mode. Make sure to allow all requested permissions for proper
          functionality.
        </Text>
      </View>

      {showUserIdModal && (
        <Modal
          visible={showUserIdModal}
          animationType="slide"
          transparent={true}
          onRequestClose={handleCancelModal}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Enter User IDs</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter user IDs separated by commas (e.g., user1,user2,user3)"
                value={userIdsInput}
                onChangeText={handleUserIdInput}
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSendAlert}
              >
                <Text style={styles.buttonText}>Send Alert</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelModal}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {showSetUserIdModal && (
        <Modal
          visible={showSetUserIdModal}
          animationType="slide"
          transparent={true}
          onRequestClose={handleCancelSetUserIdModal}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Enter New User ID</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter new user ID"
                value={newUserIdInput}
                onChangeText={handleNewUserIdInput}
              />
              <TouchableOpacity
                style={styles.setUserIdButton}
                onPress={handleSetUserId}
              >
                <Text style={styles.buttonText}>Set User ID</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelSetUserIdModal}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: "center",
    color: "#666",
  },
  buttonContainer: {
    width: "100%",
    marginBottom: 30,
  },
  testButton: {
    backgroundColor: "#ff4444",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },
  stopButton: {
    backgroundColor: "#666",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  sendToAllButton: {
    backgroundColor: "#ff8800",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  sendToSpecificButton: {
    backgroundColor: "#0066cc",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  setUserIdButton: {
    backgroundColor: "#0066cc",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  showInfoButton: {
    backgroundColor: "#0066cc",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoText: {
    fontSize: 14,
    textAlign: "center",
    color: "#888",
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  sendButton: {
    backgroundColor: "#0066cc",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
    width: "100%",
  },
  cancelButton: {
    backgroundColor: "#666",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
  },
  userInfoContainer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 5,
    alignItems: "center",
  },
  userInfoText: {
    fontSize: 14,
    color: "#333",
  },
});

export default App;
