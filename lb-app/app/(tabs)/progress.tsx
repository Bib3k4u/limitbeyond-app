import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';
import { apiService } from '@/services/api';
import { Workout } from '@/types';
import { Colors } from '@/constants/theme';

const HEADER_IMAGE_URI =
  'https://images.unsplash.com/photo-1577221084712-45b0445d2b00?q=80&w=698&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';

export default function ProgressScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const data = await apiService.getWorkouts();
      setWorkouts(data);
    } catch (error) {
      console.error('Failed to load workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalVolume = () => {
    return workouts.reduce((total, workout) => {
      return (
        total +
        workout.exercises.reduce((exTotal, ex: any) => {
          return exTotal + (ex.totalVolume || 0);
        }, 0)
      );
    }, 0);
  };

  const calculateTotalWorkouts = () => {
    return workouts.length;
  };

  const calculateAverageWorkoutVolume = () => {
    if (workouts.length === 0) return 0;
    return calculateTotalVolume() / workouts.length;
  };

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
            <Text style={styles.headerTitle}>Progress</Text>
            <Text style={styles.headerSubtitle}>Track your fitness journey</Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{calculateTotalWorkouts()}</Text>
              <Text style={styles.statLabel}>Total Workouts</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {Math.round(calculateTotalVolume()).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Total Volume (kg)</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {Math.round(calculateAverageWorkoutVolume()).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Avg Volume</Text>
            </View>
          </View>

          {/* Recent Workouts */}
          <View style={styles.workoutsSection}>
            <Text style={styles.sectionTitle}>Workout History</Text>
            {loading ? (
              <ActivityIndicator
                size="large"
                color={Colors.dark.primaryYellow}
                style={{ marginVertical: 20 }}
              />
            ) : workouts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No workouts yet</Text>
              </View>
            ) : (
              workouts
                .sort(
                  (a, b) =>
                    new Date(b.workoutDate).getTime() - new Date(a.workoutDate).getTime()
                )
                .map((workout) => (
                  <View key={workout.workoutId} style={styles.workoutCard}>
                    <View style={styles.workoutHeader}>
                      <Text style={styles.workoutName}>{workout.workoutName}</Text>
                      <Text style={styles.workoutDate}>
                        {new Date(workout.workoutDate).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text style={styles.workoutExercises}>{workout.exercises.length} exercises</Text>
                    <Text style={styles.workoutVolume}>
                      Total Volume:{' '}
                      {workout.exercises
                        .reduce((sum: number, ex: any) => sum + (ex.totalVolume || 0), 0)
                        .toFixed(1)}{' '}
                      kg
                    </Text>
                  </View>
                ))
            )}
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
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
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

  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },

  workoutsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  emptyState: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },

  workoutCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
    flex: 1,
  },
  workoutDate: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  workoutExercises: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  workoutVolume: {
    fontSize: 14,
    color: Colors.dark.primaryGreen,
    fontWeight: '600',
  },
});
