import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Workout } from '@/types';
import { Colors } from '@/constants/theme';
import { CircularProgress } from '@/components/CircularProgress';
import { Calendar } from 'react-native-calendars';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [checkInDates, setCheckInDates] = useState<Set<string>>(new Set());
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [stats, setStats] = useState({
    calories: 0,
    workouts: 0,
    streak: 0,
  });
  const [activityProgress, setActivityProgress] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const [workouts, checkIns, todayStatus] = await Promise.all([
        apiService.getWorkouts(),
        apiService.getCheckInDates(),
        apiService.getCheckInStatus(),
      ]);

      // Set check-in dates
      setCheckInDates(new Set(checkIns));
      setCheckedInToday(todayStatus.checkedIn);

      // Get recent workouts (last 5)
      const sorted = workouts.sort(
        (a, b) => new Date(b.workoutDate).getTime() - new Date(a.workoutDate).getTime()
      );
      setRecentWorkouts(sorted.slice(0, 5));

      // Calculate stats from workouts
      const totalWorkouts = workouts.length;
      const totalCalories = workouts.reduce((sum, w) => {
        return (
          sum +
          w.exercises.reduce((exSum, ex) => {
            return exSum + (ex.totalVolume || 0) * 0.5; // Rough calories estimate
          }, 0)
        );
      }, 0);

      // Calculate streak
      const streak = calculateStreak(checkIns);

      setStats({
        calories: Math.round(totalCalories),
        workouts: totalWorkouts,
        streak,
      });

      // Calculate today's activity progress
      const today = new Date().toISOString().split('T')[0];
      const todayWorkout = workouts.find((w) => w.workoutDate === today);
      if (todayWorkout) {
        const completedExercises = todayWorkout.exercises.filter((ex) => ex.isCompleted).length;
        const totalExercises = todayWorkout.exercises.length;
        setActivityProgress(totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0);
      } else {
        setActivityProgress(0);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateStreak = (dates: string[]): number => {
    if (dates.length === 0) return 0;

    const sortedDates = dates
      .map((d) => new Date(d))
      .sort((a, b) => b.getTime() - a.getTime());

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if today or yesterday is in the list
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (!sortedDates.includes(todayStr) && !sortedDates.includes(yesterdayStr)) {
      return 0; // No recent check-ins
    }

    // Start from today or yesterday
    let currentDate = sortedDates.includes(todayStr) ? today : yesterday;
    let dateIndex = 0;

    while (dateIndex < sortedDates.length) {
      const checkInDate = sortedDates[dateIndex];
      const checkInDateOnly = new Date(checkInDate);
      checkInDateOnly.setHours(0, 0, 0, 0);

      if (
        checkInDateOnly.getTime() === currentDate.getTime() ||
        checkInDateOnly.getTime() === currentDate.getTime() - 86400000
      ) {
        streak++;
        currentDate = new Date(checkInDateOnly);
        currentDate.setDate(currentDate.getDate() - 1);
        dateIndex++;
      } else {
        break;
      }
    }

    return streak;
  };

  const handleCheckIn = async () => {
    if (checkedInToday) {
      Alert.alert('Already Checked In', 'You have already checked in today!');
      return;
    }

    setCheckingIn(true);
    try {
      await apiService.createCheckIn();
      setCheckedInToday(true);
      const today = new Date().toISOString().split('T')[0];
      setCheckInDates((prev) => new Set([...prev, today]));
      await loadData(); // Refresh to update streak
      Alert.alert('Success', 'Checked in successfully! 🔥');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check in');
    } finally {
      setCheckingIn(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getExerciseCount = (workout: Workout) => {
    return workout.exercises.length;
  };

  const getWorkoutDuration = (workout: Workout) => {
    // Estimate: 5 minutes per exercise
    return workout.exercises.length * 5;
  };

  // Prepare marked dates for calendar
  const markedDates: any = {};
  checkInDates.forEach((date) => {
    markedDates[date] = {
      marked: true,
      dotColor: Colors.dark.primaryGreen,
      selected: false,
    };
  });

  const today = new Date().toISOString().split('T')[0];
  if (markedDates[today]) {
    markedDates[today].selected = true;
    markedDates[today].selectedColor = Colors.dark.primaryGreen;
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.dark.primaryYellow} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={Colors.dark.primaryYellow} />
      }
    >
      <View style={styles.content}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome Back</Text>
          <Text style={styles.mottoText}>Let's crush today's workout</Text>
        </View>

        {/* Check-in Button */}
        {!checkedInToday && (
          <TouchableOpacity style={styles.checkInButton} onPress={handleCheckIn} disabled={checkingIn}>
            {checkingIn ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.checkInButtonText}>✓ Check In for Today</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <Text style={styles.cardTitle}>Check-In Calendar</Text>
          <Calendar
            current={today}
            markedDates={markedDates}
            theme={{
              backgroundColor: Colors.dark.cardBackground,
              calendarBackground: Colors.dark.cardBackground,
              textSectionTitleColor: Colors.dark.text,
              selectedDayBackgroundColor: Colors.dark.primaryGreen,
              selectedDayTextColor: '#000',
              todayTextColor: Colors.dark.primaryYellow,
              dayTextColor: Colors.dark.text,
              textDisabledColor: Colors.dark.textSecondary,
              dotColor: Colors.dark.primaryGreen,
              selectedDotColor: '#000',
              arrowColor: Colors.dark.primaryYellow,
              monthTextColor: Colors.dark.text,
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
              textDayFontSize: 14,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 12,
            }}
            hideExtraDays
            enableSwipeMonths
          />
        </View>

        {/* Today's Activity */}
        <View style={styles.activityCard}>
          <Text style={styles.cardTitle}>Today's Activity</Text>
          <View style={styles.progressContainer}>
            <CircularProgress progress={activityProgress} />
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{stats.calories.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⚡</Text>
            <Text style={styles.statValue}>{stats.workouts}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{stats.streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Start Workout Button */}
        <TouchableOpacity
          style={styles.startWorkoutButton}
          onPress={() => router.push('/(tabs)/workout')}
        >
          <View style={styles.startWorkoutContent}>
            <View>
              <Text style={styles.startWorkoutTitle}>Start Workout</Text>
              <Text style={styles.startWorkoutSubtitle}>Begin your training session</Text>
            </View>
            <Text style={styles.startWorkoutIcon}>⚡</Text>
          </View>
        </TouchableOpacity>

        {/* Recent Workouts */}
        <View style={styles.recentWorkoutsSection}>
          <View style={styles.recentWorkoutsHeader}>
            <Text style={styles.recentWorkoutsTitle}>Recent Workouts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/progress')}>
              <Text style={styles.seeAllText}>See All &gt;</Text>
            </TouchableOpacity>
          </View>

          {recentWorkouts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No workouts yet</Text>
              <Text style={styles.emptyStateSubtext}>Start your first workout!</Text>
            </View>
          ) : (
            recentWorkouts.map((workout) => (
              <TouchableOpacity
                key={workout.workoutId}
                style={styles.workoutCard}
                onPress={() => router.push(`/(tabs)/workout?workoutId=${workout.workoutId}`)}
              >
                <View style={styles.workoutCardContent}>
                  <View>
                    <Text style={styles.workoutName}>{workout.workoutName}</Text>
                    <Text style={styles.workoutDetails}>
                      {getExerciseCount(workout)} exercises • {getWorkoutDuration(workout)} min
                    </Text>
                  </View>
                  <Text style={styles.workoutDate}>{formatDate(workout.workoutDate)}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  welcomeSection: {
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  mottoText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  checkInButton: {
    backgroundColor: Colors.dark.primaryGreen,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  checkInButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  calendarCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  activityCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  startWorkoutButton: {
    backgroundColor: Colors.dark.primaryYellow,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  startWorkoutContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  startWorkoutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  startWorkoutSubtitle: {
    fontSize: 14,
    color: '#000',
    opacity: 0.8,
  },
  startWorkoutIcon: {
    fontSize: 28,
  },
  recentWorkoutsSection: {
    marginBottom: 24,
  },
  recentWorkoutsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentWorkoutsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  emptyState: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  workoutCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  workoutCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  workoutDetails: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  workoutDate: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
