import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
} from "react-native";
import { Calendar } from "react-native-calendars";
import LineChart from "react-native-chart-kit/dist/line-chart/LineChart";
import { apiService } from "@/services/api";
import { Colors } from "@/constants/theme";

const HEADER_IMAGE_URI =
  "https://images.unsplash.com/photo-1577221084712-45b0445d2b00?q=80&w=698&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const screenWidth = Dimensions.get("window").width;

interface ExerciseHistory {
  date: string;
  workoutName: string;
  sets: any[];
  totalVolume: number;
}

interface ExerciseProgressData {
  exerciseName: string;
  exerciseId: string;
  primaryMuscleGroup: string;
  secondaryMuscleGroup?: string;
  history: ExerciseHistory[];
}

export default function ProgressScreen() {
  const [loading, setLoading] = useState(true);
  const [checkInDates, setCheckInDates] = useState<Set<string>>(new Set());
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgressData[]>([]);
  const [loadingChartData, setLoadingChartData] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);
  const [exercises, setExercises] = useState<ExerciseProgressData[]>([]);
  const [showCalendar, setShowCalendar] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<{ date: string; volume: number } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load workouts and check-in dates first (quick)
      const [workoutsData, checkInsData] = await Promise.all([
        apiService.getWorkouts(),
        apiService.getCheckInDates(),
      ]);

      console.log("Workouts data:", workoutsData);
      setCheckInDates(new Set(checkInsData));

      // Extract unique exercises from workouts
      const uniqueExercises = new Map<string, any>();

      workoutsData.forEach((workout) => {
        workout.exercises.forEach((exercise: any) => {
          if (exercise.exerciseId && exercise.exerciseName) {
            if (!uniqueExercises.has(exercise.exerciseId)) {
              uniqueExercises.set(exercise.exerciseId, {
                name: exercise.exerciseName,
                primaryMuscleGroup: exercise.primaryMuscleGroup || "Uncategorized",
                secondaryMuscleGroup: exercise.secondaryMuscleGroup,
              });
            }
          }
        });
      });

      console.log("Unique exercises found:", uniqueExercises.size);

      if (uniqueExercises.size > 0) {
        // Create exercise list with empty history first
        const exerciseList: ExerciseProgressData[] = [];
        
        for (const [exerciseId, exerciseData] of uniqueExercises) {
          exerciseList.push({
            exerciseName: exerciseData.name,
            exerciseId,
            primaryMuscleGroup: exerciseData.primaryMuscleGroup,
            secondaryMuscleGroup: exerciseData.secondaryMuscleGroup,
            history: [], // Empty initially
          });
        }

        // Sort exercises by name
        const sortedExercises = exerciseList.sort((a, b) => 
          a.exerciseName.localeCompare(b.exerciseName)
        );
        
        setExercises(sortedExercises);
        setExerciseProgress(sortedExercises);

        // Set default to Bench Press if available, otherwise first one
        const benchPress = sortedExercises.find(e => e.exerciseName.toLowerCase().includes('bench press'));
        const defaultExercise = benchPress || sortedExercises[0];
        setSelectedExercise(defaultExercise.exerciseId);

        // Now load chart data separately with loading indicator
        setLoadingChartData(true);
        await loadChartDataForExercise(defaultExercise.exerciseId, sortedExercises);
      }

      setLoading(false);
    } catch (error) {
      console.error("Failed to load data:", error);
      setLoading(false);
    }
  };

  const loadChartDataForExercise = async (exerciseId: string, exercisesList: ExerciseProgressData[]) => {
    try {
      setLoadingChartData(true);
      
      // Load history for all exercises in parallel
      const progressData: ExerciseProgressData[] = [];

      // Create promises for all exercises
      const promises = exercisesList.map(async (exercise) => {
        try {
          console.log(`Loading history for exercise: ${exercise.exerciseId}`);
          const history = await apiService.getExerciseHistory(exercise.exerciseId);
          console.log(`History for ${exercise.exerciseId}:`, history);
          
          return {
            ...exercise,
            history: history.sort(
              (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
            ),
          };
        } catch (error) {
          console.error(`Failed to load history for exercise ${exercise.exerciseId}:`, error);
          return exercise; // Return with empty history as fallback
        }
      });

      // Wait for all to complete
      const loadedExercises = await Promise.all(promises);
      
      console.log("Progress data loaded:", loadedExercises);
      setExercises(loadedExercises);
      setExerciseProgress(loadedExercises);
    } catch (error) {
      console.error("Error loading chart data:", error);
    } finally {
      setLoadingChartData(false);
    }
  };

  // Handle exercise change
  const handleExerciseChange = (exerciseId: string) => {
    setSelectedExercise(exerciseId);
    setShowExerciseDropdown(false);
    setSelectedPoint(null);
  };

  // Get chart data for selected exercise
  const getChartDataForSelectedExercise = () => {
    if (!selectedExercise || exercises.length === 0) {
      return null;
    }

    const currentExercise = exercises.find(e => e.exerciseId === selectedExercise);
    if (!currentExercise || currentExercise.history.length === 0) {
      return null;
    }

    // Get recent executions - default 7, or all if showAll is true
    const dataToShow = showAll 
      ? currentExercise.history 
      : currentExercise.history.slice(-7);

    const labels = dataToShow.map((_, index) => {
      // Show index numbers instead of dates to reduce clutter
      return (index + 1).toString();
    });

    const volumes = dataToShow.map((h) => h.totalVolume);
    const dates = dataToShow.map((h) => h.date);

    return {
      labels,
      datasets: [
        {
          data: volumes,
          color: () => Colors.dark.primaryYellow,
          strokeWidth: 2,
          fillShadow: false,
        },
      ],
      dates,
    };
  };

  const chartData = getChartDataForSelectedExercise();
  const selectedExerciseData = selectedExercise 
    ? exercises.find(e => e.exerciseId === selectedExercise)
    : null;

  // Prepare calendar marked dates
  const markedDates: any = {};
  checkInDates.forEach((date) => {
    markedDates[date] = {
      selected: true,
      selectedColor: Colors.dark.primaryYellow,
      selectedTextColor: "#000",
    };
  });

  const today = new Date().toISOString().split("T")[0];
  if (!checkInDates.has(today)) {
    markedDates[today] = {
      selected: true,
      selectedColor: Colors.dark.primaryGreen,
      selectedTextColor: "#000",
    };
  }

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
            <Text style={styles.headerTitle}>Progress</Text>
            <Text style={styles.headerSubtitle}>
              Track your fitness journey
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Check-In Calendar Section */}
          <View style={styles.calendarSection}>
            <Text style={styles.sectionTitle}>Check-In Calendar</Text>
            
            <View style={styles.calendarCard}>
              <Calendar
                current={today}
                markedDates={markedDates}
                theme={{
                  backgroundColor: Colors.dark.cardBackground,
                  calendarBackground: Colors.dark.cardBackground,
                  textSectionTitleColor: Colors.dark.text,
                  selectedDayBackgroundColor: Colors.dark.primaryGreen,
                  selectedDayTextColor: "#000",
                  todayTextColor: Colors.dark.primaryYellow,
                  dayTextColor: Colors.dark.text,
                  textDisabledColor: Colors.dark.textSecondary,
                  dotColor: Colors.dark.primaryGreen,
                  selectedDotColor: "#000",
                  arrowColor: Colors.dark.primaryYellow,
                  monthTextColor: Colors.dark.text,
                  textDayFontWeight: "500",
                  textMonthFontWeight: "bold",
                  textDayHeaderFontWeight: "600",
                  textDayFontSize: 12,
                  textMonthFontSize: 14,
                  textDayHeaderFontSize: 11,
                }}
                hideExtraDays
                enableSwipeMonths
              />
            </View>
          </View>

          {/* Exercise Progress Charts */}
          {(exercises.length > 0) && (
            <View style={styles.chartsSection}>
              <Text style={styles.sectionTitle}>Exercise Progress</Text>

              {exercises.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    No exercise data available yet
                  </Text>
                  <Text style={styles.emptyStateSubtext}>
                    Complete some workouts to see progress
                  </Text>
                </View>
              ) : (
                <>
                  {/* Exercise Dropdown */}
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() => setShowExerciseDropdown(!showExerciseDropdown)}
                  >
                    <Text style={styles.dropdownButtonText}>
                      {selectedExerciseData?.exerciseName || "Select Exercise"}
                    </Text>
                    <Text style={styles.dropdownIcon}>▼</Text>
                  </TouchableOpacity>

                  {/* Dropdown Modal */}
                  <Modal
                    transparent
                    visible={showExerciseDropdown}
                    onRequestClose={() => setShowExerciseDropdown(false)}
                  >
                    <TouchableOpacity
                      style={styles.dropdownOverlay}
                      onPress={() => setShowExerciseDropdown(false)}
                    >
                      <View style={styles.dropdownMenu}>
                        <FlatList
                          data={exercises}
                          keyExtractor={(item) => item.exerciseId}
                          renderItem={({ item }) => (
                            <TouchableOpacity
                              style={[
                                styles.dropdownItem,
                                selectedExercise === item.exerciseId && styles.dropdownItemActive,
                              ]}
                              onPress={() => {
                                handleExerciseChange(item.exerciseId);
                              }}
                            >
                              <Text
                                style={[
                                  styles.dropdownItemText,
                                  selectedExercise === item.exerciseId && styles.dropdownItemTextActive,
                                ]}
                              >
                                {item.exerciseName}
                              </Text>
                            </TouchableOpacity>
                          )}
                        />
                      </View>
                    </TouchableOpacity>
                  </Modal>

                  {/* Chart Loading or Display */}
                  {loadingChartData ? (
                    <View style={styles.chartCard}>
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator
                          size="large"
                          color={Colors.dark.primaryYellow}
                          style={{ marginBottom: 12 }}
                        />
                        <Text style={styles.loadingText}>Loading chart data...</Text>
                      </View>
                    </View>
                  ) : chartData ? (
                    <View>
                      <View style={styles.chartCard}>
                        <View style={styles.chartWrapper}>
                          <LineChart
                            data={chartData}
                            width={screenWidth - 50}
                            height={260}
                            chartConfig={{
                              backgroundColor: Colors.dark.cardBackground,
                              backgroundGradientFrom: Colors.dark.cardBackground,
                              backgroundGradientTo: Colors.dark.cardBackground,
                              color: () => Colors.dark.primaryYellow,
                              strokeWidth: 2.5,
                              useShadowColorFromDataset: false,
                              decimalPlaces: 0,
                              propsForDots: {
                                r: "5",
                                strokeWidth: "2",
                                stroke: Colors.dark.primaryYellow,
                                fill: Colors.dark.primaryYellow,
                              },
                              style: {
                                borderRadius: 16,
                              },
                              labelColor: () => Colors.dark.textSecondary,
                              propsForLabels: {
                                fontSize: 10,
                              },
                              propsForBackgroundLines: {
                                strokeDasharray: "",
                                stroke: "transparent",
                              },
                            }}
                            onDataPointClick={(point) => {
                              const dataIndex = point.index;
                              if (chartData.dates && chartData.dates[dataIndex]) {
                                const date = new Date(chartData.dates[dataIndex]);
                                const formattedDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
                                setSelectedPoint({
                                  date: formattedDate,
                                  volume: chartData.datasets[0].data[dataIndex],
                                });
                              }
                            }}
                            bezier
                            style={{
                              borderRadius: 16,
                            }}
                          />
                        </View>
                        
                        {/* Improved Tooltip */}
                        {selectedPoint && (
                          <View style={styles.improvedTooltip}>
                            <View style={styles.tooltipContent}>
                              <Text style={styles.tooltipLabel}>Date</Text>
                              <Text style={styles.tooltipValue}>{selectedPoint.date}</Text>
                              <View style={styles.tooltipDivider} />
                              <Text style={styles.tooltipLabel}>Total Volume</Text>
                              <Text style={styles.tooltipVolumeValue}>
                                {selectedPoint.volume.toFixed(1)} kg
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={styles.tooltipClose}
                              onPress={() => setSelectedPoint(null)}
                            >
                              <Text style={styles.tooltipCloseText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>

                      {/* View All Toggle */}
                      <TouchableOpacity
                        style={[
                          styles.toggleButton,
                          showAll && styles.toggleButtonActive,
                        ]}
                        onPress={() => {
                          setShowAll(!showAll);
                          setSelectedPoint(null);
                        }}
                      >
                        <Text style={[styles.toggleButtonText, showAll && styles.toggleButtonTextActive]}>
                          {showAll ? "📊 Show Last 7" : "📈 Show All"}
                        </Text>
                      </TouchableOpacity>

                      <Text style={styles.chartLabel}>
                        {selectedExerciseData?.exerciseName} - Volume Progress ({showAll ? "All" : "Last 7"} Sessions)
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyStateText}>
                        No data for {selectedExerciseData?.exerciseName || "this exercise"}
                      </Text>
                    </View>
                  )}}
                </>
              )}
            </View>
          )}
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

  // Header image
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
    paddingBottom: 140,
  },

  // Calendar Section
  calendarSection: {
    marginBottom: 20,
  },

  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBackground,
  },

  expandIcon: {
    fontSize: 14,
    color: Colors.dark.primaryYellow,
  },

  calendarCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
    overflow: "hidden",
  },

  // Charts Section
  chartsSection: {
    marginBottom: 24,
    marginTop: 8,
  },

  // Dropdown Styles
  dropdownButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
  },

  dropdownButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
  },

  dropdownIcon: {
    fontSize: 12,
    color: Colors.dark.primaryYellow,
  },

  dropdownOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  dropdownMenu: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    maxHeight: 300,
    overflow: "hidden",
  },

  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.background,
  },

  dropdownItemActive: {
    backgroundColor: Colors.dark.primaryYellow,
  },

  dropdownItemText: {
    fontSize: 16,
    color: Colors.dark.text,
  },

  dropdownItemTextActive: {
    color: "#000",
    fontWeight: "600",
  },

  exerciseSelector: {
    marginBottom: 16,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },

  exercisePill: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },

  exercisePillActive: {
    backgroundColor: Colors.dark.primaryYellow,
    borderColor: Colors.dark.primaryYellow,
  },

  exercisePillText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },

  exercisePillTextActive: {
    color: "#000",
  },

  chartCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.dark.primaryYellow + "30",
  },

  chartWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  loadingContainer: {
    height: 260,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 8,
  },

  improvedTooltip: {
    backgroundColor: Colors.dark.primaryYellow,
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  tooltipContent: {
    flex: 1,
  },

  tooltipLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000000",
    opacity: 0.7,
    marginBottom: 4,
  },

  tooltipValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 8,
  },

  tooltipDivider: {
    height: 1,
    backgroundColor: "#00000015",
    marginBottom: 8,
  },

  tooltipVolumeValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#000000",
  },

  tooltipClose: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#00000010",
    borderRadius: 16,
    marginLeft: 12,
  },

  tooltipCloseText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
  },

  toggleButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    marginHorizontal: 12,
    marginBottom: 12,
  },

  toggleButtonActive: {
    backgroundColor: Colors.dark.primaryYellow,
  },

  toggleButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.dark.primaryYellow,
  },

  toggleButtonTextActive: {
    color: "#000",
  },

  chartLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 16,
  },

  emptyState: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
  },

  emptyStateText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },

  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    opacity: 0.8,
  },
});
