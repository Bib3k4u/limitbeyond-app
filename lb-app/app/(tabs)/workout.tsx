import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Image,
  StatusBar,
  Platform,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { apiService } from "@/services/api";
import { Exercise, WorkoutExercise, Workout } from "@/types";
import { Colors } from "@/constants/theme";
import DateTimePicker from "@react-native-community/datetimepicker";

const HEADER_IMAGE_URI =
  "https://images.pexels.com/photos/949128/pexels-photo-949128.jpeg";

export default function WorkoutScreen() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [selectedWorkoutDetail, setSelectedWorkoutDetail] =
    useState<Workout | null>(null);

  // Workout creation state
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(
    new Set(),
  );
  const [workoutExercises, setWorkoutExercises] = useState<
    Map<string, WorkoutExercise>
  >(new Map());
  const [workoutName, setWorkoutName] = useState("");
  const [workoutDate, setWorkoutDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string>("all");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showMuscleDropdown, setShowMuscleDropdown] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadWorkouts();
    }, []),
  );

  useEffect(() => {
    if (showCreateModal) {
      loadExercises();
    }
  }, [showCreateModal]);

  const loadWorkouts = async () => {
    try {
      const data = await apiService.getWorkouts();
      const sorted = data.sort(
        (a, b) =>
          new Date(b.workoutDate).getTime() - new Date(a.workoutDate).getTime(),
      );
      setWorkouts(sorted);
    } catch (error) {
      console.error("Failed to load workouts:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadExercises = async () => {
    try {
      setExercisesLoading(true);
      const response = await apiService.getExercises({ size: 100 });
      setExercises(response.content);
    } catch (error) {
      Alert.alert("Error", "Failed to load exercises");
    } finally {
      setExercisesLoading(false);
    }
  };

  const handleCreateNew = () => {
    setWorkoutName("");
    setWorkoutDate(new Date());
    setSelectedExercises(new Set());
    setWorkoutExercises(new Map());
    setEditingWorkoutId(null);
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedMuscleGroup("all");
    setShowCreateModal(true);
  };

  const handleEdit = async (workoutId: string) => {
    try {
      const workout = await apiService.getWorkout(workoutId);
      setWorkoutName(workout.workoutName);
      setWorkoutDate(new Date(workout.workoutDate + "T00:00:00Z"));
      setEditingWorkoutId(workoutId);

      const newSelected = new Set<string>();
      const newWorkoutExercises = new Map<string, WorkoutExercise>();

      workout.exercises.forEach((ex: any) => {
        newSelected.add(ex.exerciseId);
        newWorkoutExercises.set(ex.exerciseId, {
          exerciseId: ex.exerciseId,
          sets: ex.sets.map((s: any) => ({
            setNumber: s.setNumber,
            reps: s.reps,
            weightLifted: s.weightLifted,
          })),
          isCompleted: ex.isCompleted,
        });
      });

      setSelectedExercises(newSelected);
      setWorkoutExercises(newWorkoutExercises);
      setShowCreateModal(true);
    } catch (error) {
      Alert.alert("Error", "Failed to load workout");
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setWorkoutDate(selectedDate);
    }
  };

  const handleCopy = async (workoutId: string) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const copiedWorkout = await apiService.copyWorkout(workoutId, today);
      await loadWorkouts();
      Alert.alert("Success", "Workout copied to today!");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to copy workout");
    }
  };

  const handleDelete = (workoutId: string) => {
    Alert.alert(
      "Delete Workout",
      "Are you sure you want to delete this workout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await apiService.deleteWorkout(workoutId);
              await loadWorkouts();
              Alert.alert("Success", "Workout deleted");
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to delete workout");
            }
          },
        },
      ],
    );
  };

  const toggleExercise = (exercise: Exercise) => {
    const newSelected = new Set(selectedExercises);
    if (newSelected.has(exercise.exerciseId)) {
      newSelected.delete(exercise.exerciseId);
      const newWorkoutExercises = new Map(workoutExercises);
      newWorkoutExercises.delete(exercise.exerciseId);
      setWorkoutExercises(newWorkoutExercises);
    } else {
      newSelected.add(exercise.exerciseId);
      const newWorkoutExercises = new Map(workoutExercises);
      newWorkoutExercises.set(exercise.exerciseId, {
        exerciseId: exercise.exerciseId,
        sets: [{ setNumber: 1, reps: 0, weightLifted: 0 }],
        isCompleted: false,
      });
      setWorkoutExercises(newWorkoutExercises);
    }
    setSelectedExercises(newSelected);
  };

  const addSet = (exerciseId: string) => {
    const exercise = workoutExercises.get(exerciseId);
    if (exercise) {
      const newSets = [
        ...exercise.sets,
        { setNumber: exercise.sets.length + 1, reps: 0, weightLifted: 0 },
      ];
      const updated = { ...exercise, sets: newSets };
      const newMap = new Map(workoutExercises);
      newMap.set(exerciseId, updated);
      setWorkoutExercises(newMap);
    }
  };

  const updateSet = (
    exerciseId: string,
    setIndex: number,
    field: "reps" | "weightLifted",
    value: string,
  ) => {
    const exercise = workoutExercises.get(exerciseId);
    if (exercise) {
      const newSets = [...exercise.sets];
      newSets[setIndex] = {
        ...newSets[setIndex],
        [field]: parseFloat(value) || 0,
      };
      const updated = { ...exercise, sets: newSets };
      const newMap = new Map(workoutExercises);
      newMap.set(exerciseId, updated);
      setWorkoutExercises(newMap);
    }
  };

  const removeSet = (exerciseId: string, setIndex: number) => {
    const exercise = workoutExercises.get(exerciseId);
    if (exercise && exercise.sets.length > 1) {
      const newSets = exercise.sets.filter((_, index) => index !== setIndex);
      const renumberedSets = newSets.map((set, index) => ({
        ...set,
        setNumber: index + 1,
      }));
      const updated = { ...exercise, sets: renumberedSets };
      const newMap = new Map(workoutExercises);
      newMap.set(exerciseId, updated);
      setWorkoutExercises(newMap);
    }
  };

  const toggleExerciseCompleted = (exerciseId: string) => {
    const exercise = workoutExercises.get(exerciseId);
    if (exercise) {
      const updated = { ...exercise, isCompleted: !exercise.isCompleted };
      const newMap = new Map(workoutExercises);
      newMap.set(exerciseId, updated);
      setWorkoutExercises(newMap);
    }
  };

  const saveWorkout = async () => {
    if (!workoutName.trim()) {
      Alert.alert("Error", "Please enter a workout name");
      return;
    }

    if (selectedExercises.size === 0) {
      Alert.alert("Error", "Please select at least one exercise");
      return;
    }

    const exercisesArray: WorkoutExercise[] = Array.from(
      workoutExercises.values(),
    ).map((ex) => ({
      ...ex,
      sets: ex.sets.filter((set) => set.reps > 0 && set.weightLifted > 0),
    }));

    if (exercisesArray.some((ex) => ex.sets.length === 0)) {
      Alert.alert("Error", "Please fill in at least one set for each exercise");
      return;
    }

    setSaving(true);
    try {
      const dateStr = workoutDate.toISOString().split("T")[0];

      if (editingWorkoutId) {
        await apiService.updateWorkout(editingWorkoutId, {
          workoutName: workoutName.trim(),
          workoutDate: dateStr,
          exercises: exercisesArray,
        });
        Alert.alert("Success", "Workout updated!");
      } else {
        await apiService.createWorkout({
          workoutName: workoutName.trim(),
          workoutDate: dateStr,
          exercises: exercisesArray,
        });

        // Auto check-in for the workout date
        try {
          await apiService.createCheckIn(dateStr);
        } catch (checkInError) {
          console.log(
            "Check-in already exists for this date or error:",
            checkInError,
          );
        }

        Alert.alert("Success", "Workout created and checked in! 🔥");
      }
      setShowCreateModal(false);
      await loadWorkouts();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to save workout");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);

    if (dateOnly.getTime() === today.getTime()) return "Today";

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (dateOnly.getTime() === yesterday.getTime()) return "Yesterday";

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get unique categories and muscle groups for filters
  const categories = ["all", ...new Set(exercises.map((ex) => ex.category))];
  const muscleGroupsSet = new Set<string>();
  exercises.forEach((ex) => {
    if (ex.primaryMuscleGroup) muscleGroupsSet.add(ex.primaryMuscleGroup);
    if (ex.secondaryMuscleGroup) muscleGroupsSet.add(ex.secondaryMuscleGroup);
  });
  const muscleGroups = ["all", ...Array.from(muscleGroupsSet)];

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || ex.category === selectedCategory;
    const matchesMuscle =
      selectedMuscleGroup === "all" ||
      ex.primaryMuscleGroup === selectedMuscleGroup ||
      ex.secondaryMuscleGroup === selectedMuscleGroup;
    return matchesSearch && matchesCategory && matchesMuscle;
  });

  const selectedExerciseList = Array.from(selectedExercises)
    .map((id) => {
      const exercise = exercises.find((e) => e.exerciseId === id);
      return exercise
        ? { exercise, workoutData: workoutExercises.get(id)! }
        : null;
    })
    .filter(
      (item): item is { exercise: Exercise; workoutData: WorkoutExercise } =>
        item !== null,
    );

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
            <Text style={styles.headerTitle}>Workouts</Text>
            <Text style={styles.headerSubtitle}>
              Plan, track and crush today's session
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateNew}
          >
            <Text style={styles.createButtonText}>+ Create New Workout</Text>
          </TouchableOpacity>

          <View style={styles.workoutsSection}>
            <Text style={styles.sectionTitle}>My Workouts</Text>

            {loading ? (
              <ActivityIndicator
                size="large"
                color={Colors.dark.primaryYellow}
                style={{ marginVertical: 20 }}
              />
            ) : workouts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No workouts yet</Text>
                <Text style={styles.emptyStateSubtext}>
                  Create your first workout!
                </Text>
              </View>
            ) : (
              workouts.map((workout) => (
                <View key={workout.workoutId} style={styles.workoutCard}>
                  <View style={styles.workoutCardHeader}>
                    <View style={styles.workoutCardInfo}>
                      <Text style={styles.workoutName}>
                        {workout.workoutName}
                      </Text>
                      <Text style={styles.workoutDate}>
                        {formatDate(workout.workoutDate)}
                      </Text>
                      <Text style={styles.workoutDetails}>
                        {workout.exercises.length} exercises
                      </Text>
                    </View>
                    <View style={styles.workoutCardActions}>
                      <TouchableOpacity
                        style={styles.detailButton}
                        onPress={() => setSelectedWorkoutDetail(workout)}
                      >
                        <Text style={styles.detailButtonText}>View</Text>
                      </TouchableOpacity>
                      <WorkoutMenu
                        workoutId={workout.workoutId}
                        onEdit={() => handleEdit(workout.workoutId)}
                        onCopy={() => handleCopy(workout.workoutId)}
                        onDelete={() => handleDelete(workout.workoutId)}
                      />
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Create/Edit Workout Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.modalCancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingWorkoutId ? "Edit Workout" : "Create Workout"}
            </Text>
            <TouchableOpacity onPress={saveWorkout} disabled={saving}>
              {saving ? (
                <ActivityIndicator color={Colors.dark.primaryYellow} />
              ) : (
                <Text style={styles.modalSaveButton}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.workoutNameContainer}>
              <Text style={styles.label}>Workout Name</Text>
              <TextInput
                style={styles.workoutNameInput}
                placeholder="Enter workout name"
                placeholderTextColor={Colors.dark.textSecondary}
                value={workoutName}
                onChangeText={setWorkoutName}
              />
            </View>

            {/* Date Picker */}
            <View style={styles.datePickerContainer}>
              <Text style={styles.label}>Workout Date</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateInputText}>
                  {workoutDate.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
              </TouchableOpacity>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={workoutDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleDateChange}
              />
            )}

            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search exercises..."
                placeholderTextColor={Colors.dark.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.filtersContainer}>
              {/* Category Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Category</Text>
                <View>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() =>
                      setShowCategoryDropdown(!showCategoryDropdown)
                    }
                  >
                    <Text style={styles.dropdownButtonText}>
                      {selectedCategory === "all"
                        ? "All Categories"
                        : selectedCategory}
                    </Text>
                    <Text style={styles.dropdownArrow}>
                      {showCategoryDropdown ? "▼" : "▶"}
                    </Text>
                  </TouchableOpacity>

                  {showCategoryDropdown && (
                    <View style={styles.dropdownMenu}>
                      <ScrollView
                        style={styles.dropdownScroll}
                        nestedScrollEnabled
                      >
                        <TouchableOpacity
                          style={[
                            styles.dropdownItem,
                            selectedCategory === "all" &&
                              styles.dropdownItemActive,
                          ]}
                          onPress={() => {
                            setSelectedCategory("all");
                            setShowCategoryDropdown(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              selectedCategory === "all" &&
                                styles.dropdownItemTextActive,
                            ]}
                          >
                            All Categories
                          </Text>
                        </TouchableOpacity>
                        {categories
                          .filter((c) => c !== "all")
                          .map((category, idx) => (
                            <TouchableOpacity
                              key={`cat-${idx}-${category}`}
                              style={[
                                styles.dropdownItem,
                                selectedCategory === category &&
                                  styles.dropdownItemActive,
                              ]}
                              onPress={() => {
                                setSelectedCategory(category);
                                setShowCategoryDropdown(false);
                              }}
                            >
                              <Text
                                style={[
                                  styles.dropdownItemText,
                                  selectedCategory === category &&
                                    styles.dropdownItemTextActive,
                                ]}
                              >
                                {category}
                              </Text>
                            </TouchableOpacity>
                          ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              </View>

              {/* Muscle Group Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Muscle Group</Text>
                <View>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() => setShowMuscleDropdown(!showMuscleDropdown)}
                  >
                    <Text style={styles.dropdownButtonText}>
                      {selectedMuscleGroup === "all"
                        ? "All Muscles"
                        : selectedMuscleGroup}
                    </Text>
                    <Text style={styles.dropdownArrow}>
                      {showMuscleDropdown ? "▼" : "▶"}
                    </Text>
                  </TouchableOpacity>

                  {showMuscleDropdown && (
                    <View style={styles.dropdownMenu}>
                      <ScrollView
                        style={styles.dropdownScroll}
                        nestedScrollEnabled
                      >
                        <TouchableOpacity
                          style={[
                            styles.dropdownItem,
                            selectedMuscleGroup === "all" &&
                              styles.dropdownItemActive,
                          ]}
                          onPress={() => {
                            setSelectedMuscleGroup("all");
                            setShowMuscleDropdown(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              selectedMuscleGroup === "all" &&
                                styles.dropdownItemTextActive,
                            ]}
                          >
                            All Muscle Groups
                          </Text>
                        </TouchableOpacity>
                        {muscleGroups
                          .filter((m) => m !== "all")
                          .map((muscle, idx) => (
                            <TouchableOpacity
                              key={`muscle-${idx}-${muscle}`}
                              style={[
                                styles.dropdownItem,
                                selectedMuscleGroup === muscle &&
                                  styles.dropdownItemActive,
                              ]}
                              onPress={() => {
                                setSelectedMuscleGroup(muscle);
                                setShowMuscleDropdown(false);
                              }}
                            >
                              <Text
                                style={[
                                  styles.dropdownItemText,
                                  selectedMuscleGroup === muscle &&
                                    styles.dropdownItemTextActive,
                                ]}
                              >
                                {muscle}
                              </Text>
                            </TouchableOpacity>
                          ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              </View>
            </View>

            {selectedExerciseList.length > 0 && (
              <View style={styles.selectedSection}>
                <Text style={styles.sectionTitle}>Selected Exercises</Text>

                {selectedExerciseList.map(({ exercise, workoutData }) => (
                  <View key={exercise.exerciseId} style={styles.exerciseCard}>
                    <View style={styles.exerciseHeader}>
                      <View style={styles.exerciseHeaderLeft}>
                        <TouchableOpacity
                          style={[
                            styles.checkbox,
                            workoutData.isCompleted && styles.checkboxChecked,
                          ]}
                          onPress={() =>
                            toggleExerciseCompleted(exercise.exerciseId)
                          }
                        >
                          {workoutData.isCompleted && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </TouchableOpacity>
                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => toggleExercise(exercise)}
                        style={styles.removeButton}
                      >
                        <Text style={styles.removeButtonText}>Remove</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.setsContainer}>
                      <View style={styles.setHeader}>
                        <Text style={styles.setHeaderText}>Set</Text>
                        <Text style={styles.setHeaderText}>Reps</Text>
                        <Text style={styles.setHeaderText}>Weight</Text>
                        <View style={styles.setHeaderText} />
                      </View>

                      {workoutData.sets.map((set, index) => (
                        <View key={index} style={styles.setRow}>
                          <Text style={styles.setNumber}>{set.setNumber}</Text>

                          <TextInput
                            style={styles.setInput}
                            placeholder="0"
                            placeholderTextColor={Colors.dark.textSecondary}
                            keyboardType="numeric"
                            value={set.reps > 0 ? set.reps.toString() : ""}
                            onChangeText={(value) =>
                              updateSet(
                                exercise.exerciseId,
                                index,
                                "reps",
                                value,
                              )
                            }
                          />

                          <TextInput
                            style={styles.setInput}
                            placeholder="0"
                            placeholderTextColor={Colors.dark.textSecondary}
                            keyboardType="numeric"
                            value={
                              set.weightLifted > 0
                                ? set.weightLifted.toString()
                                : ""
                            }
                            onChangeText={(value) =>
                              updateSet(
                                exercise.exerciseId,
                                index,
                                "weightLifted",
                                value,
                              )
                            }
                          />

                          {workoutData.sets.length > 1 && (
                            <TouchableOpacity
                              onPress={() =>
                                removeSet(exercise.exerciseId, index)
                              }
                              style={styles.deleteSetButton}
                            >
                              <Text style={styles.deleteSetText}>×</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      ))}

                      <TouchableOpacity
                        style={styles.addSetButton}
                        onPress={() => addSet(exercise.exerciseId)}
                      >
                        <Text style={styles.addSetText}>+ Add Set</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.exerciseListSection}>
              <Text style={styles.sectionTitle}>
                {selectedExerciseList.length > 0
                  ? "Add More Exercises"
                  : "Select Exercises"}
              </Text>

              {exercisesLoading ? (
                <View style={styles.loadingExercises}>
                  <ActivityIndicator
                    size="large"
                    color={Colors.dark.primaryYellow}
                  />
                  <Text style={styles.loadingText}>Loading exercises...</Text>
                </View>
              ) : filteredExercises.length === 0 ? (
                <View style={styles.noExercises}>
                  <Text style={styles.noExercisesText}>No exercises found</Text>
                </View>
              ) : (
                <View>
                  {filteredExercises.map((exercise, idx) => {
                    const isSelected = selectedExercises.has(
                      exercise.exerciseId,
                    );
                    return (
                      <TouchableOpacity
                        key={`exercise-${exercise.exerciseId}-${idx}`}
                        style={[
                          styles.exerciseListItem,
                          isSelected && styles.exerciseListItemSelected,
                        ]}
                        onPress={() => toggleExercise(exercise)}
                      >
                        <View style={styles.exerciseListItemContent}>
                          <Text style={styles.exerciseListItemName}>
                            {exercise.name}
                          </Text>

                          <View style={styles.exerciseMetaContainer}>
                            <View style={styles.categoryBadge}>
                              <Text style={styles.categoryBadgeText}>
                                {exercise.category}
                              </Text>
                            </View>

                            <View style={styles.muscleGroupBadges}>
                              {exercise.primaryMuscleGroup && (
                                <View
                                  style={[
                                    styles.muscleBadge,
                                    styles.musclePrimary,
                                  ]}
                                >
                                  <Text style={styles.muscleBadgeText}>
                                    {exercise.primaryMuscleGroup}
                                  </Text>
                                </View>
                              )}
                              {exercise.secondaryMuscleGroup && (
                                <View
                                  style={[
                                    styles.muscleBadge,
                                    styles.muscleSecondary,
                                  ]}
                                >
                                  <Text style={styles.muscleBadgeText}>
                                    {exercise.secondaryMuscleGroup}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        </View>

                        {isSelected && (
                          <View style={styles.selectedBadge}>
                            <Text style={styles.selectedBadgeText}>✓</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Workout Detail Modal */}
      <Modal
        visible={!!selectedWorkoutDetail}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.detailModalContainer}>
          <View style={styles.detailModalHeader}>
            <TouchableOpacity onPress={() => setSelectedWorkoutDetail(null)}>
              <Text style={styles.detailModalCloseButton}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.detailModalTitle}>Workout Details</Text>
            <View style={{ width: 60 }} />
          </View>

          {selectedWorkoutDetail && (
            <ScrollView style={styles.detailModalContent}>
              <Text style={styles.detailWorkoutName}>
                {selectedWorkoutDetail.workoutName}
              </Text>
              <Text style={styles.detailWorkoutDate}>
                {formatDate(selectedWorkoutDetail.workoutDate)}
              </Text>

              <Text style={styles.detailSectionTitle}>Exercises</Text>

              {selectedWorkoutDetail.exercises.map((exercise, index) => (
                <View key={index} style={styles.detailExerciseCard}>
                  <View style={styles.detailExerciseHeader}>
                    <View style={styles.detailExerciseInfo}>
                      <Text style={styles.detailExerciseName}>
                        {exercise.exerciseName || "Exercise"}
                      </Text>
                      <Text style={styles.detailExerciseSets}>
                        {exercise.sets.length} sets
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.completeButton,
                        exercise.isCompleted && styles.completeButtonActive,
                      ]}
                      onPress={() => {
                        // Update exercise completion
                        const updated = { ...selectedWorkoutDetail };
                        updated.exercises[index].isCompleted =
                          !updated.exercises[index].isCompleted;
                        setSelectedWorkoutDetail(updated);
                      }}
                    >
                      <Text style={styles.completeButtonText}>
                        {exercise.isCompleted ? "✓" : "Mark"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.detailSetsContainer}>
                    {exercise.sets.map((set, setIndex) => (
                      <View key={setIndex} style={styles.detailSetRow}>
                        <Text style={styles.detailSetNumber}>
                          Set {set.setNumber}
                        </Text>
                        <Text style={styles.detailSetInfo}>
                          {set.reps} reps × {set.weightLifted}kg
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={styles.updateButton}
                onPress={async () => {
                  setSaving(true);
                  try {
                    await apiService.updateWorkout(
                      selectedWorkoutDetail.workoutId,
                      {
                        workoutName: selectedWorkoutDetail.workoutName,
                        workoutDate: selectedWorkoutDetail.workoutDate,
                        exercises: selectedWorkoutDetail.exercises,
                      },
                    );
                    Alert.alert("Success", "Workout updated!");
                    setSelectedWorkoutDetail(null);
                    await loadWorkouts();
                  } catch (error: any) {
                    Alert.alert(
                      "Error",
                      error.message || "Failed to update workout",
                    );
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                {saving ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.updateButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

// Workout Menu Component
function WorkoutMenu({
  workoutId,
  onEdit,
  onCopy,
  onDelete,
}: {
  workoutId: string;
  onEdit: () => void;
  onCopy: () => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <View>
      <TouchableOpacity onPress={() => setShowMenu(true)}>
        <Text style={styles.menuButton}>⋯</Text>
      </TouchableOpacity>

      <Modal visible={showMenu} transparent animationType="fade">
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                onEdit();
              }}
            >
              <Text style={styles.menuItemText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                onCopy();
              }}
            >
              <Text style={styles.menuItemText}>Copy to Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={() => {
                setShowMenu(false);
                onDelete();
              }}
            >
              <Text style={[styles.menuItemText, styles.menuItemTextDanger]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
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
    justifyContent: "center",
    alignItems: "center",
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
    paddingBottom: 18,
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
  createButton: {
    backgroundColor: Colors.dark.primaryYellow,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 24,
  },
  createButtonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
  },
  workoutsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  workoutCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  workoutCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  workoutCardInfo: {
    flex: 1,
  },
  workoutCardActions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  workoutName: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  workoutDate: {
    fontSize: 14,
    color: Colors.dark.primaryYellow,
    marginBottom: 4,
  },
  workoutDetails: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  detailButton: {
    backgroundColor: Colors.dark.primaryGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  detailButtonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 12,
  },
  menuButton: {
    fontSize: 24,
    color: Colors.dark.text,
    padding: 8,
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBackground,
    marginTop: Platform.OS === "android" ? 10 : 0,
  },
  modalCancelButton: {
    color: Colors.dark.primaryYellow,
    fontSize: 16,
    fontWeight: "500",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  modalSaveButton: {
    color: Colors.dark.primaryYellow,
    fontSize: 16,
    fontWeight: "bold",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  workoutNameContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  workoutNameInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 12,
    color: Colors.dark.text,
    fontSize: 16,
  },
  datePickerContainer: {
    marginBottom: 20,
  },
  dateInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 12,
    justifyContent: "center",
  },
  dateInputText: {
    color: Colors.dark.text,
    fontSize: 16,
    fontWeight: "500",
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 12,
    color: Colors.dark.text,
    fontSize: 16,
  },
  filterSection: {
    marginBottom: 16,
    flex: 1,
  },
  filtersContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  dropdownButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.dark.primaryYellow,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownButtonText: {
    fontSize: 13,
    color: Colors.dark.text,
    fontWeight: "500",
    flex: 1,
  },
  dropdownArrow: {
    color: Colors.dark.primaryYellow,
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 8,
  },
  dropdownMenu: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.primaryYellow,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    marginTop: -1,
    overflow: "hidden",
    maxHeight: 200,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.background,
  },
  dropdownItemActive: {
    backgroundColor: "rgba(255, 200, 59, 0.1)",
  },
  dropdownItemText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  dropdownItemTextActive: {
    color: Colors.dark.primaryYellow,
    fontWeight: "600",
  },
  selectedSection: {
    marginBottom: 24,
  },
  exerciseCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  exerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  exerciseHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.dark.primaryGreen,
    borderColor: Colors.dark.primaryGreen,
  },
  checkmark: {
    color: "#000",
    fontWeight: "bold",
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
    flex: 1,
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  removeButtonText: {
    color: Colors.dark.primaryYellow,
    fontWeight: "600",
    fontSize: 12,
  },
  setsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.dark.background,
    paddingTop: 12,
  },
  setHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 8,
  },
  setHeaderText: {
    flex: 1,
    color: Colors.dark.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  setRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 8,
    paddingVertical: 8,
    backgroundColor: Colors.dark.background,
    borderRadius: 8,
  },
  setNumber: {
    flex: 1,
    textAlign: "center",
    color: Colors.dark.text,
    fontWeight: "600",
  },
  setInput: {
    flex: 1,
    backgroundColor: Colors.dark.cardBackground,
    marginHorizontal: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    color: Colors.dark.text,
    textAlign: "center",
    fontSize: 14,
  },
  deleteSetButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteSetText: {
    color: Colors.dark.primaryYellow,
    fontSize: 20,
    fontWeight: "bold",
  },
  addSetButton: {
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 8,
  },
  addSetText: {
    color: Colors.dark.primaryYellow,
    fontWeight: "600",
    fontSize: 14,
  },
  exerciseListSection: {
    marginBottom: 40,
  },
  exerciseListItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.dark.cardBackground,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.dark.background,
  },
  exerciseListItemSelected: {
    backgroundColor: "rgba(255, 200, 59, 0.1)",
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
  },
  exerciseListItemContent: {
    flex: 1,
    gap: 8,
  },
  exerciseListItemName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.dark.text,
  },
  exerciseListItemCategory: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  exerciseMetaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  muscleGroupBadges: {
    flexDirection: "row",
    gap: 6,
    justifyContent: "flex-end",
  },
  muscleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: "600",
  },
  musclePrimary: {
    backgroundColor: Colors.dark.primaryYellow,
    color: "#000",
  },
  muscleSecondary: {
    backgroundColor: "rgba(255, 200, 59, 0.3)",
    borderWidth: 1,
    borderColor: Colors.dark.primaryYellow,
  },
  muscleBadgeText: {
    color: "#000",
    fontSize: 11,
    fontWeight: "600",
  },
  selectedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.primaryYellow,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  selectedBadgeText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
  loadingExercises: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    color: Colors.dark.text,
    marginTop: 12,
    fontSize: 14,
  },
  noExercises: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noExercisesText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },

  // Detail Modal styles
  detailModalContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  detailModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.cardBackground,
    marginTop: Platform.OS === "android" ? 10 : 0,
  },
  detailModalCloseButton: {
    color: Colors.dark.primaryYellow,
    fontSize: 16,
    fontWeight: "600",
  },
  detailModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  detailModalContent: {
    flex: 1,
    padding: 20,
  },
  detailWorkoutName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 8,
  },
  detailWorkoutDate: {
    fontSize: 14,
    color: Colors.dark.primaryYellow,
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  detailExerciseCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  detailExerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailExerciseInfo: {
    flex: 1,
  },
  detailExerciseName: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  detailExerciseSets: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  completeButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 2,
    borderColor: Colors.dark.primaryYellow,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  completeButtonActive: {
    backgroundColor: Colors.dark.primaryGreen,
    borderColor: Colors.dark.primaryGreen,
  },
  completeButtonText: {
    color: Colors.dark.primaryYellow,
    fontWeight: "bold",
    fontSize: 14,
  },
  detailSetsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.dark.background,
    paddingTop: 12,
  },
  detailSetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: Colors.dark.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  detailSetNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  detailSetInfo: {
    fontSize: 12,
    color: Colors.dark.text,
    fontWeight: "500",
  },
  updateButton: {
    backgroundColor: Colors.dark.primaryYellow,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  updateButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },

  // Menu styles
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  menuContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  menuItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.background,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.dark.primaryYellow,
  },
  menuItemDanger: {
    borderBottomWidth: 0,
  },
  menuItemTextDanger: {
    color: "#FF6B6B",
  },
});
