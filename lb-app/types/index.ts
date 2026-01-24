// API Types
export interface User {
  userId: string;
  email: string;
  username: string | null;
  contact: string | null;
  weight: number | null;
  height: number | null;
  createdDate: string;
  updatedDate: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  user: User;
}

export interface Exercise {
  exerciseId: string;
  name: string;
  description?: string;
  category: string;
  primaryMuscleGroup: string;
  secondaryMuscleGroup?: string;
  muscleGroup?: string; // For backward compatibility
}

export interface WorkoutSet {
  setNumber: number;
  reps: number;
  weightLifted: number;
  workoutSetId?: string;
  volume?: number;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName?: string;
  sets: WorkoutSet[];
  isCompleted: boolean;
  totalVolume?: number;
}

export interface Workout {
  workoutId: string;
  workoutName: string;
  workoutDate: string;
  userId: string;
  exercises: WorkoutExercise[];
  isCheckIn: boolean;
}

export interface WorkoutRequest {
  workoutName: string;
  workoutDate?: string;
  exercises: WorkoutExercise[];
}

export interface CheckIn {
  checkInId: string;
  checkInDate: string;
  userId: string;
}
