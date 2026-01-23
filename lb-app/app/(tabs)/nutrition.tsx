import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';
import { Colors } from '@/constants/theme';

// Replace with your nutrition-themed image URI
const HEADER_IMAGE_URI =
  'https://plus.unsplash.com/premium_photo-1695151833024-ac0caa8a3fd7?q=80&w=666&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';

export default function NutritionScreen() {
  return (
    <View style={styles.container}>
      {/* Let the header image go behind the status bar */}
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Image with Title + Subtitle OVER it */}
        <View style={styles.headerImageWrap}>
          <Image source={{ uri: HEADER_IMAGE_URI }} style={styles.headerImage} />
          <View style={styles.headerOverlay} />

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Nutrition</Text>
            <Text style={styles.headerSubtitle}>Track your daily nutrition</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderText}>Nutrition tracking coming soon</Text>
            <Text style={styles.placeholderSubtext}>
              Track your calories, macros, and meals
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
    height: '28%',
    minHeight: 220,
    width: '100%',
    position: 'relative',
    backgroundColor: Colors.dark.background,
  },
  headerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  headerTextContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },

  content: {
    padding: 20,
    paddingTop: 20, // start after header image
  },

  placeholderContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 24,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
});
