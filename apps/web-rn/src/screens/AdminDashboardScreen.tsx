import React, { useEffect, useState } from 'react';
import { useClubStore } from '@benchrs/core';
import Card from '../components/Card';
import Button from '../components/Button';

export default function AdminDashboardScreen() {
  const { club, fetchClubStats, updateClubSettings } = useClubStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [settings, setSettings] = useState({
    maxTeams: 10,
    maxMembers: 100,
    subscriptionTier: 'professional',
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const clubStats = await fetchClubStats();
      setStats(clubStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await updateClubSettings(settings);
      setEditing(false);
      alert('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Manage your club settings and view statistics</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Total Teams</p>
          <p className="text-3xl font-bold text-blue-600">
            {stats?.totalTeams || 0}
          </p>
          <p className="text-gray-500 text-xs mt-2">
            of {settings.maxTeams} allowed
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Total Members</p>
          <p className="text-3xl font-bold text-green-600">
            {stats?.totalMembers || 0}
          </p>
          <p className="text-gray-500 text-xs mt-2">
            {((stats?.totalMembers || 0) / settings.maxMembers * 100).toFixed(1)}% usage
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Active Events</p>
          <p className="text-3xl font-bold text-purple-600">
            {stats?.activeEvents || 0}
          </p>
          <p className="text-gray-500 text-xs mt-2">This month</p>
        </Card>

        <Card className="p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Subscription</p>
          <p className="text-xl font-bold capitalize text-orange-600">
            {settings.subscriptionTier}
          </p>
          <p className="text-gray-500 text-xs mt-2">Premium features</p>
        </Card>
      </div>

      {/* Settings Section */}
      <Card className="p-8 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Club Settings</h2>
          <Button
            onClick={() => setEditing(!editing)}
            variant={editing ? 'danger' : 'primary'}
          >
            {editing ? 'Cancel' : 'Edit Settings'}
          </Button>
        </div>

        {editing ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Max Teams
              </label>
              <input
                type="number"
                value={settings.maxTeams}
                onChange={(e) =>
                  setSettings({ ...settings, maxTeams: parseInt(e.target.value) })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Max Members per Team
              </label>
              <input
                type="number"
                value={settings.maxMembers}
                onChange={(e) =>
                  setSettings({ ...settings, maxMembers: parseInt(e.target.value) })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Subscription Tier
              </label>
              <select
                value={settings.subscriptionTier}
                onChange={(e) =>
                  setSettings({ ...settings, subscriptionTier: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="basic">Basic</option>
                <option value="professional">Professional</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>

            <Button onClick={handleSaveSettings} className="w-full">
              Save Settings
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b">
              <span className="text-gray-600">Max Teams Allowed</span>
              <span className="font-semibold">{settings.maxTeams}</span>
            </div>
            <div className="flex justify-between py-3 border-b">
              <span className="text-gray-600">Max Members per Team</span>
              <span className="font-semibold">{settings.maxMembers}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Current Subscription</span>
              <span className="font-semibold capitalize">
                {settings.subscriptionTier}
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Activity Stats */}
      <Card className="p-8">
        <h2 className="text-2xl font-bold mb-6">Activity Statistics</h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center py-3 border-b">
            <span className="text-gray-600">Events Created This Month</span>
            <span className="font-semibold text-lg">{stats?.eventsThisMonth || 0}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b">
            <span className="text-gray-600">New Members This Month</span>
            <span className="font-semibold text-lg">{stats?.newMembersThisMonth || 0}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b">
            <span className="text-gray-600">Avg Team Size</span>
            <span className="font-semibold text-lg">
              {stats?.avgTeamSize || 0} members
            </span>
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="text-gray-600">Last Club Update</span>
            <span className="font-semibold text-lg">
              {new Date(club?.updatedAt || Date.now()).toLocaleDateString()}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
