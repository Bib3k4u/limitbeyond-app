import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  StatusBar,
} from "react-native";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/api";
import { Colors } from "@/constants/theme";

const HEADER_IMAGE_URI =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    contact: "",
    weight: "",
    height: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || "",
        contact: user.contact || "",
        weight: user.weight?.toString() || "",
        height: user.height?.toString() || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Validate weight and height if provided
      if (formData.weight && isNaN(parseFloat(formData.weight))) {
        Alert.alert("Error", "Weight must be a valid number");
        setSaving(false);
        return;
      }
      if (formData.height && isNaN(parseFloat(formData.height))) {
        Alert.alert("Error", "Height must be a valid number");
        setSaving(false);
        return;
      }

      const updateData: any = {};

      // Only include fields that have been provided (even if empty)
      if (formData.username !== undefined) {
        updateData.username = formData.username || null;
      }
      if (formData.contact !== undefined) {
        updateData.contact = formData.contact || null;
      }
      if (formData.weight !== undefined) {
        updateData.weight = formData.weight
          ? parseFloat(formData.weight)
          : null;
      }
      if (formData.height !== undefined) {
        updateData.height = formData.height
          ? parseFloat(formData.height)
          : null;
      }

      console.log("Profile update data:", updateData);
      await apiService.updateProfile(updateData);
      await refreshUser();
      setEditing(false);
      Alert.alert("Success", "Profile updated successfully");
    } catch (error: any) {
      console.error("Profile update error:", error);
      Alert.alert("Error", error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Image */}
        <View style={styles.headerImageWrap}>
          <Image
            source={{ uri: HEADER_IMAGE_URI }}
            style={styles.headerImage}
          />
          <View style={styles.headerOverlay} />

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <Text style={styles.headerSubtitle}>
              Manage your account settings
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* User Info */}
          <View style={styles.section}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>{user?.email}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  placeholder="Enter username"
                  placeholderTextColor={Colors.dark.textSecondary}
                  value={formData.username}
                  onChangeText={(value) =>
                    setFormData({ ...formData, username: value })
                  }
                />
              ) : (
                <Text style={styles.value}>{user?.username || "Not set"}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contact</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  placeholder="Enter contact"
                  placeholderTextColor={Colors.dark.textSecondary}
                  value={formData.contact}
                  onChangeText={(value) =>
                    setFormData({ ...formData, contact: value })
                  }
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.value}>{user?.contact || "Not set"}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Weight (kg)</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  placeholder="Enter weight"
                  placeholderTextColor={Colors.dark.textSecondary}
                  value={formData.weight}
                  onChangeText={(value) =>
                    setFormData({ ...formData, weight: value })
                  }
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.value}>
                  {user?.weight ? `${user.weight} kg` : "Not set"}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Height (cm)</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  placeholder="Enter height"
                  placeholderTextColor={Colors.dark.textSecondary}
                  value={formData.height}
                  onChangeText={(value) =>
                    setFormData({ ...formData, height: value })
                  }
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.value}>
                  {user?.height ? `${user.height} cm` : "Not set"}
                </Text>
              )}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            {editing ? (
              <>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setEditing(false);
                    setFormData({
                      username: user?.username || "",
                      contact: user?.contact || "",
                      weight: user?.weight?.toString() || "",
                      height: user?.height?.toString() || "",
                    });
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.editButton]}
                onPress={() => setEditing(true)}
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.button, styles.logoutButton]}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollView: {
    flex: 1,
  },
  headerImageWrap: {
    height: "28%",
    minHeight: 220,
    width: "100%",
    position: "relative",
    backgroundColor: Colors.dark.background,
  },
  headerImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  headerTextContainer: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
  },
  content: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 24,
  },
  section: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  infoRow: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 8,
  },
  value: {
    fontSize: 16,
    color: Colors.dark.text,
    fontWeight: "500",
  },
  input: {
    backgroundColor: Colors.dark.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  actionsContainer: {
    gap: 12,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  editButton: {
    backgroundColor: Colors.dark.primaryYellow,
  },
  editButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  saveButton: {
    backgroundColor: Colors.dark.primaryYellow,
  },
  saveButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  cancelButtonText: {
    color: Colors.dark.text,
    fontSize: 16,
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.accentOrange,
  },
  logoutButtonText: {
    color: Colors.dark.accentOrange,
    fontSize: 16,
    fontWeight: "600",
  },
});
