import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { apiService } from '@/services/api';
import { Exercise, WorkoutExercise, Workout } from '@/types';
import { Colors } from '@/constants/theme';

const HEADER_IMAGE_URI =
  'https://images.pexels.com/photos/949128/pexels-photo-949128.jpeg';

export default function WorkoutScreen() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);

  // Workout creation state
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set());
  const [workoutExercises, setWorkoutExercises] = useState<Map<string, WorkoutExercise>>(
    new Map()
  );
  const [workoutName, setWorkoutName] = useState('');
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadWorkouts();
    }, [])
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
        (a, b) => new Date(b.workoutDate).getTime() - new Date(a.workoutDate).getTime()
      );
      setWorkouts(sorted);
    } catch (error) {
      console.error('Failed to load workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadExercises = async () => {
    try {
      const response = await apiService.getExercises({ size: 100 });
      setExercises(response.content);
    } catch (error) {
      Alert.alert('Error', 'Failed to load exercises');
    }
  };

  const handleCreateNew = () => {
    setWorkoutName('');
    setSelectedExercises(new Set());
    setWorkoutExercises(new Map());
    setEditingWorkoutId(null);
    setShowCreateModal(true);
  };

  const handleEdit = async (workoutId: string) => {
    try {
      const workout = await apiService.getWorkout(workoutId);
      setWorkoutName(workout.workoutName);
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
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load workout');
    }
  };

  const handleCopy = async (workoutId: string) => {
    try {
      const copied = await apiService.copyWorkout(workoutId);
      setWorkoutName(copied.workoutName || '');
      setEditingWorkoutId(null);

      const newSelected = new Set<string>();
      const newWorkoutExercises = new Map<string, WorkoutExercise>();

      copied.exercises.forEach((ex: any) => {
        newSelected.add(ex.exerciseId);
        newWorkoutExercises.set(ex.exerciseId, {
          exerciseId: ex.exerciseId,
          sets: ex.sets.map((s: any) => ({
            setNumber: s.setNumber,
            reps: s.reps,
            weightLifted: s.weightLifted,
          })),
          isCompleted: false,
        });
      });

      setSelectedExercises(newSelected);
      setWorkoutExercises(newWorkoutExercises);
      setShowCreateModal(true);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to copy workout');
    }
  };

  const handleDelete = (workoutId: string) => {
    Alert.alert('Delete Workout', 'Are you sure you want to delete this workout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiService.deleteWorkout(workoutId);
            await loadWorkouts();
            Alert.alert('Success', 'Workout deleted');
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete workout');
          }
        },
      },
    ]);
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
    field: 'reps' | 'weightLifted',
    value: string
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
      Alert.alert('Error', 'Please enter a workout name');
      return;
    }

    if (selectedExercises.size === 0) {
      Alert.alert('Error', 'Please select at least one exercise');
      return;
    }

    const exercisesArray: WorkoutExercise[] = Array.from(workoutExercises.values()).map((ex) => ({
      ...ex,
      sets: ex.sets.filter((set) => set.reps > 0 && set.weightLifted > 0),
    }));

    if (exercisesArray.some((ex) => ex.sets.length === 0)) {
      Alert.alert('Error', 'Please fill in at least one set for each exercise');
      return;
    }

    setSaving(true);
    try {
      if (editingWorkoutId) {
        await apiService.updateWorkout(editingWorkoutId, {
          workoutName: workoutName.trim(),
          workoutDate: new Date().toISOString().split('T')[0],
          exercises: exercisesArray,
        });
        Alert.alert('Success', 'Workout updated!');
      } else {
        await apiService.createWorkout({
          workoutName: workoutName.trim(),
          workoutDate: new Date().toISOString().split('T')[0],
          exercises: exercisesArray,
        });
        Alert.alert('Success', 'Workout saved!');
      }
      setShowCreateModal(false);
      await loadWorkouts();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save workout');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedExerciseList = Array.from(selectedExercises)
    .map((id) => {
      const exercise = exercises.find((e) => e.exerciseId === id);
      return exercise ? { exercise, workoutData: workoutExercises.get(id)! } : null;
    })
    .filter((item): item is { exercise: Exercise; workoutData: WorkoutExercise } => item !== null);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.dark.primaryYellow} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* ✅ Header Image as BG + Heading/Subheading */}
        <View style={styles.headerImageWrap}>
          <Image source={{ uri: HEADER_IMAGE_URI }} style={styles.headerImage} />
          <View style={styles.headerOverlay} />

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Workouts</Text>
            <Text style={styles.headerSubtitle}>Plan, track and crush today’s session</Text>
          </View>
        </View>

        <View style={styles.content}>
          <TouchableOpacity style={styles.createButton} onPress={handleCreateNew}>
            <Text style={styles.createButtonText}>+ Create New Workout for Today</Text>
          </TouchableOpacity>

          <View style={styles.workoutsSection}>
            <Text style={styles.sectionTitle}>My Workouts</Text>

            {workouts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No workouts yet</Text>
                <Text style={styles.emptyStateSubtext}>Create your first workout!</Text>
              </View>
            ) : (
              workouts.map((workout) => (
                <View key={workout.workoutId} style={styles.workoutCard}>
                  <View style={styles.workoutCardHeader}>
                    <View style={styles.workoutCardInfo}>
                      <Text style={styles.workoutName}>{workout.workoutName}</Text>
                      <Text style={styles.workoutDate}>{formatDate(workout.workoutDate)}</Text>
                      <Text style={styles.workoutDetails}>{workout.exercises.length} exercises</Text>
                    </View>
                    <WorkoutMenu
                      workoutId={workout.workoutId}
                      onEdit={() => handleEdit(workout.workoutId)}
                      onCopy={() => handleCopy(workout.workoutId)}
                      onDelete={() => handleDelete(workout.workoutId)}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Create/Edit Workout Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.modalCancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editingWorkoutId ? 'Edit Workout' : 'Create Workout'}</Text>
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

            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search exercises..."
                placeholderTextColor={Colors.dark.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {selectedExerciseList.length > 0 && (
              <View style={styles.selectedSection}>
                <Text style={styles.sectionTitle}>Selected Exercises</Text>

                {selectedExerciseList.map(({ exercise, workoutData }) => (
                  <View key={exercise.exerciseId} style={styles.exerciseCard}>
                    <View style={styles.exerciseHeader}>
                      <View style={styles.exerciseHeaderLeft}>
                        <TouchableOpacity
                          style={[styles.checkbox, workoutData.isCompleted && styles.checkboxChecked]}
                          onPress={() => toggleExerciseCompleted(exercise.exerciseId)}
                        >
                          {workoutData.isCompleted && <Text style={styles.checkmark}>✓</Text>}
                        </TouchableOpacity>
                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                      </View>

                      <TouchableOpacity onPress={() => toggleExercise(exercise)} style={styles.removeButton}>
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
                            value={set.reps > 0 ? set.reps.toString() : ''}
                            onChangeText={(value) => updateSet(exercise.exerciseId, index, 'reps', value)}
                          />

                          <TextInput
                            style={styles.setInput}
                            placeholder="0"
                            placeholderTextColor={Colors.dark.textSecondary}
                            keyboardType="numeric"
                            value={set.weightLifted > 0 ? set.weightLifted.toString() : ''}
                            onChangeText={(value) =>
                              updateSet(exercise.exerciseId, index, 'weightLifted', value)
                            }
                          />

                          {workoutData.sets.length > 1 && (
                            <TouchableOpacity
                              onPress={() => removeSet(exercise.exerciseId, index)}
                              style={styles.deleteSetButton}
                            >
                              <Text style={styles.deleteSetText}>×</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      ))}

                      <TouchableOpacity style={styles.addSetButton} onPress={() => addSet(exercise.exerciseId)}>
                        <Text style={styles.addSetText}>+ Add Set</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.exerciseListSection}>
              <Text style={styles.sectionTitle}>
                {selectedExerciseList.length > 0 ? 'Add More Exercises' : 'Select Exercises'}
              </Text>

              {filteredExercises.map((exercise) => {
                const isSelected = selectedExercises.has(exercise.exerciseId);
                return (
                  <TouchableOpacity
                    key={exercise.exerciseId}
                    style={[styles.exerciseListItem, isSelected && styles.exerciseListItemSelected]}
                    onPress={() => toggleExercise(exercise)}
                  >
                    <View style={styles.exerciseListItemContent}>
                      <Text style={styles.exerciseListItemName}>{exercise.name}</Text>
                      <Text style={styles.exerciseListItemCategory}>{exercise.category}</Text>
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
          </ScrollView>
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
              <Text style={styles.menuItemText}>Copy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={() => {
                setShowMenu(false);
                onDelete();
              }}
            >
              <Text style={[styles.menuItemText, styles.menuItemTextDanger]}>Delete</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },

  // ✅ Header background image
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
    paddingBottom: 18,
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
    paddingTop: 20,
  },

  createButton: {
    backgroundColor: Colors.dark.primaryYellow,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  createButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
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
  workoutCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  workoutCardInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  workoutDate: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  workoutDetails: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },

  menuButton: {
    fontSize: 24,
    color: Colors.dark.text,
    paddingHorizontal: 8,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    minWidth: 200,
    padding: 8,
  },
  menuItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  menuItemDanger: {
    borderBottomWidth: 0,
  },
  menuItemText: {
    fontSize: 16,
    color: Colors.dark.text,
  },
  menuItemTextDanger: {
    color: Colors.dark.accentOrange,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  modalCancelButton: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  modalSaveButton: {
    color: Colors.dark.primaryYellow,
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },

  workoutNameContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 8,
  },
  workoutNameInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },

  searchContainer: {
    marginBottom: 20,
  },
  searchInput: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },

  selectedSection: {
    marginBottom: 24,
  },
  exerciseCard: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  exerciseHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.dark.border,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.dark.primaryGreen,
    borderColor: Colors.dark.primaryGreen,
  },
  checkmark: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark.text,
    flex: 1,
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  removeButtonText: {
    color: Colors.dark.accentOrange,
    fontSize: 14,
  },

  setsContainer: {
    marginTop: 8,
  },
  setHeader: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  setHeaderText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  setNumber: {
    fontSize: 14,
    color: Colors.dark.text,
    fontWeight: '600',
    width: 40,
    textAlign: 'center',
  },
  setInput: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.dark.text,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  deleteSetButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteSetText: {
    color: Colors.dark.accentOrange,
    fontSize: 24,
    fontWeight: 'bold',
  },
  addSetButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addSetText: {
    color: Colors.dark.primaryYellow,
    fontSize: 14,
    fontWeight: '600',
  },

  exerciseListSection: {
    marginTop: 8,
  },
  exerciseListItem: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  exerciseListItemSelected: {
    borderColor: Colors.dark.primaryYellow,
  },
  exerciseListItemContent: {
    flex: 1,
  },
  exerciseListItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  exerciseListItemCategory: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.dark.primaryYellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  selectedBadgeText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
