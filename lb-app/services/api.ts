import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User,
  LoginRequest,
  SignupRequest,
  LoginResponse,
  Exercise,
  Workout,
  WorkoutRequest,
} from '@/types';
import { API_BASE_URL } from '@/config/api';

class ApiService {
  private async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem('auth_token');
  }

  private async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem('auth_token', token);
  }

  private async removeToken(): Promise<void> {
    await AsyncStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await this.getToken();
    const headers: any = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add Authorization header for all endpoints except login/signup
    if (token && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/signup')) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An error occurred' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      // Handle network errors
      if (error.message === 'Network request failed' || error.message.includes('fetch')) {
        throw new Error(
          `Cannot connect to server. Please check:\n` +
          `1. Backend is running on ${API_BASE_URL}\n` +
          `2. For Android emulator, use 10.0.2.2 instead of localhost\n` +
          `3. For physical devices, use your computer's IP address`
        );
      }
      throw error;
    }
  }

  // Auth APIs
  async signup(data: SignupRequest): Promise<User> {
    return this.request<User>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    await this.setToken(response.token);
    return response;
  }

  async logout(): Promise<void> {
    await this.removeToken();
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    // Clean up data - only include fields that are explicitly provided
    const cleanData: any = {};
    if (data.username !== undefined) {
      cleanData.username = data.username && typeof data.username === 'string' && data.username.trim() 
        ? data.username.trim() 
        : null;
    }
    if (data.contact !== undefined) {
      cleanData.contact = data.contact && typeof data.contact === 'string' && data.contact.trim()
        ? data.contact.trim()
        : null;
    }
    if (data.weight !== undefined) {
      cleanData.weight = data.weight;
    }
    if (data.height !== undefined) {
      cleanData.height = data.height;
    }
    
    console.log('Sending update profile request with data:', cleanData);
    
    return this.request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(cleanData),
    });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Exercise APIs
  async getExercises(params?: {
    name?: string;
    category?: string;
    muscleGroup?: string;
    page?: number;
    size?: number;
  }): Promise<{ content: Exercise[]; totalElements: number; totalPages: number }> {
    const queryParams = new URLSearchParams();
    if (params?.name) queryParams.append('name', params.name);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.muscleGroup) queryParams.append('muscleGroup', params.muscleGroup);
    if (params?.page !== undefined) queryParams.append('page', params.page.toString());
    if (params?.size !== undefined) queryParams.append('size', params.size.toString());

    const query = queryParams.toString();
    return this.request<{ content: Exercise[]; totalElements: number; totalPages: number }>(
      `/exercises${query ? `?${query}` : ''}`
    );
  }

  // Workout APIs
  async createWorkout(data: WorkoutRequest): Promise<Workout> {
    return this.request<Workout>('/workouts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWorkout(workoutId: string, data: WorkoutRequest): Promise<Workout> {
    return this.request<Workout>(`/workouts/${workoutId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getWorkouts(): Promise<Workout[]> {
    return this.request<Workout[]>('/workouts');
  }

  async getWorkout(workoutId: string): Promise<Workout> {
    return this.request<Workout>(`/workouts/${workoutId}`);
  }

  async deleteWorkout(workoutId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/workouts/${workoutId}`, {
      method: 'DELETE',
    });
  }

  async copyWorkout(workoutId: string, date?: string): Promise<WorkoutRequest> {
    const query = date ? `?date=${date}` : '';
    return this.request<WorkoutRequest>(`/workouts/${workoutId}/copy${query}`, {
      method: 'POST',
    });
  }

  // Check-in APIs
  async createCheckIn(date?: string): Promise<{ checkInId: string; checkInDate: string }> {
    const query = date ? `?date=${date}` : '';
    return this.request<{ checkInId: string; checkInDate: string }>(`/checkins${query}`, {
      method: 'POST',
    });
  }

  async getCheckInDates(startDate?: string, endDate?: string): Promise<string[]> {
    const queryParams = new URLSearchParams();
    if (startDate) queryParams.append('startDate', startDate);
    if (endDate) queryParams.append('endDate', endDate);
    const query = queryParams.toString();
    return this.request<string[]>(`/checkins/dates${query ? `?${query}` : ''}`);
  }

  async getCheckInStatus(date?: string): Promise<{ checkedIn: boolean }> {
    const query = date ? `?date=${date}` : '';
    return this.request<{ checkedIn: boolean }>(`/checkins/status${query}`);
  }

  // Exercise history API
  async getExerciseHistory(
    exerciseId: string,
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ date: string; workoutName: string; sets: any[]; totalVolume: number }>> {
    const queryParams = new URLSearchParams();
    if (startDate) queryParams.append('startDate', startDate);
    if (endDate) queryParams.append('endDate', endDate);
    const query = queryParams.toString();
    return this.request<Array<{ date: string; workoutName: string; sets: any[]; totalVolume: number }>>(
      `/workouts/exercises/${exerciseId}/history${query ? `?${query}` : ''}`
    );
  }
}

export const apiService = new ApiService();
