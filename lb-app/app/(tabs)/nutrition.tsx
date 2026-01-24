import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
} from "react-native";
import { Colors } from "@/constants/theme";

// Replace with your nutrition-themed image URI
const HEADER_IMAGE_URI =
  "https://plus.unsplash.com/premium_photo-1695151833024-ac0caa8a3fd7?q=80&w=666&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

export default function NutritionScreen() {
  return (
    <View style={styles.container}>
      {/* Let the header image go behind the status bar */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Image with Title + Subtitle OVER it */}
        <View style={styles.headerImageWrap}>
          <Image
            source={{ uri: HEADER_IMAGE_URI }}
            style={styles.headerImage}
          />
          <View style={styles.headerOverlay} />

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Nutrition</Text>
            <Text style={styles.headerSubtitle}>
              Track your daily nutrition
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Nutrition Cards with Icons */}
          <View style={styles.cardsGrid}>
            <View style={styles.nutritionCard}>
              <Text style={styles.iconEmoji}>🔥</Text>
              <Text style={styles.cardTitle}>Calories</Text>
              <Text style={styles.cardValue}>0</Text>
              <Text style={styles.cardUnit}>kcal</Text>
            </View>

            <View style={styles.nutritionCard}>
              <Text style={styles.iconEmoji}>🥗</Text>
              <Text style={styles.cardTitle}>Protein</Text>
              <Text style={styles.cardValue}>0</Text>
              <Text style={styles.cardUnit}>g</Text>
            </View>
          </View>

          <View style={styles.cardsGrid}>
            <View style={styles.nutritionCard}>
              <Text style={styles.iconEmoji}>🍞</Text>
              <Text style={styles.cardTitle}>Carbs</Text>
              <Text style={styles.cardValue}>0</Text>
              <Text style={styles.cardUnit}>g</Text>
            </View>

            <View style={styles.nutritionCard}>
              <Text style={styles.iconEmoji}>🥑</Text>
              <Text style={styles.cardTitle}>Fats</Text>
              <Text style={styles.cardValue}>0</Text>
              <Text style={styles.cardUnit}>g</Text>
            </View>
          </View>

          {/* Meals Section */}
          <View style={styles.mealsSection}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            <View style={styles.mealCard}>
              <Text style={styles.mealIcon}>🌅</Text>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>Breakfast</Text>
                <Text style={styles.mealTime}>No meals logged</Text>
              </View>
              <Text style={styles.mealCalories}>0 cal</Text>
            </View>

            <View style={styles.mealCard}>
              <Text style={styles.mealIcon}>☀️</Text>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>Lunch</Text>
                <Text style={styles.mealTime}>No meals logged</Text>
              </View>
              <Text style={styles.mealCalories}>0 cal</Text>
            </View>

            <View style={styles.mealCard}>
              <Text style={styles.mealIcon}>🌙</Text>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>Dinner</Text>
                <Text style={styles.mealTime}>No meals logged</Text>
              </View>
              <Text style={styles.mealCalories}>0 cal</Text>
            </View>
          </View>

          {/* Coming Soon Banner */}
          <View style={styles.comingSoonBanner}>
            <Text style={styles.comingSoonIcon}>⏳</Text>
            <Text style={styles.comingSoonTitle}>Coming Soon</Text>
            <Text style={styles.comingSoonText}>
              Full nutrition tracking with meal logging and detailed analytics
              will be available soon!
            </Text>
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

  // Header image (25-30% height)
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

  cardsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  nutritionCard: {
    flex: 1,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.primaryYellow + "30",
  },
  iconEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    fontWeight: "600",
  },
  cardValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.dark.primaryYellow,
  },
  cardUnit: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },

  mealsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  mealCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mealIcon: {
    fontSize: 28,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 4,
  },
  mealTime: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  mealCalories: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.primaryYellow,
  },

  comingSoonBanner: {
    backgroundColor: Colors.dark.primaryYellow + "15",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
    padding: 24,
    alignItems: "center",
    marginTop: 20,
  },
  comingSoonIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.primaryYellow,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 13,
    color: Colors.dark.text,
    textAlign: "center",
    lineHeight: 20,
  },

  placeholderContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    marginTop: 24,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
});
