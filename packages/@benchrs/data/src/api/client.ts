/**
 * API Client with interceptors and error handling
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import { useAuthStore } from '@benchrs/core';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use((config) => {
      const { token } = useAuthStore.getState();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized
          useAuthStore.getState().logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string, accountType: string, name: string) {
    return this.client.post('/auth/register', { email, password, accountType, name });
  }

  async login(email: string, password: string) {
    return this.client.post('/auth/login', { email, password });
  }

  async logout() {
    return this.client.post('/auth/logout');
  }

  // Club endpoints
  async getClub(clubId: string) {
    return this.client.get(`/clubs/${clubId}`);
  }

  async createClub(data: any) {
    return this.client.post('/clubs', data);
  }

  async getClubTeams(clubId: string) {
    return this.client.get(`/clubs/${clubId}/teams`);
  }

  async createTeam(clubId: string, data: any) {
    return this.client.post(`/clubs/${clubId}/teams`, data);
  }

  async getClubMembers(clubId: string) {
    return this.client.get(`/clubs/${clubId}/members`);
  }

  async addClubMember(clubId: string, data: any) {
    return this.client.post(`/clubs/${clubId}/members`, data);
  }

  // Team endpoints
  async getTeam(teamId: string) {
    return this.client.get(`/teams/${teamId}`);
  }

  async getTeamMembers(teamId: string) {
    return this.client.get(`/teams/${teamId}/members`);
  }

  async addTeamMember(teamId: string, data: any) {
    return this.client.post(`/teams/${teamId}/members`, data);
  }

  async getTeamEvents(teamId: string) {
    return this.client.get(`/teams/${teamId}/events`);
  }

  async createEvent(teamId: string, data: any) {
    return this.client.post(`/teams/${teamId}/events`, data);
  }

  async getTeamStats(teamId: string) {
    return this.client.get(`/teams/${teamId}/stats`);
  }

  // Event endpoints
  async getEvent(eventId: string) {
    return this.client.get(`/events/${eventId}`);
  }

  async updateEvent(eventId: string, data: any) {
    return this.client.put(`/events/${eventId}`, data);
  }

  async deleteEvent(eventId: string) {
    return this.client.delete(`/events/${eventId}`);
  }

  async setAvailability(eventId: string, data: any) {
    return this.client.post(`/events/${eventId}/availability`, data);
  }

  async getAvailability(eventId: string) {
    return this.client.get(`/events/${eventId}/availability`);
  }

  async addEventStats(eventId: string, data: any) {
    return this.client.post(`/events/${eventId}/stats`, data);
  }

  async getEventStats(eventId: string) {
    return this.client.get(`/events/${eventId}/stats`);
  }
}

export const apiClient = new ApiClient();
