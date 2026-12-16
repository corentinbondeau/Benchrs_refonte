import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useStatisticsStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const route = useRoute();
  const { teamId, memberId } = route.params || {};
  const { getTeamStats, getMemberStats } = useStatisticsStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const isTeamStats = !!teamId;

  useEffect(() => {
    loadStats();
  }, [teamId, memberId]);

  const loadStats = async () => {
    try {
      setLoading(true);
      if (isTeamStats && teamId) {
        const teamStats = await getTeamStats(teamId);
        setStats(teamStats);
      } else if (memberId) {
        const memberStats = await getMemberStats(memberId);
        setStats(memberStats);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No statistics available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.summaryCard}>
        <Text style={styles.cardTitle}>
          {isTeamStats ? 'Team Statistics' : 'Player Statistics'}
        </Text>

        <View style={styles.statsGrid}>
          <StatBox
            label="Wins"
            value={stats.wins || 0}
            color="#4caf50"
          />
          <StatBox
            label="Losses"
            value={stats.losses || 0}
            color="#f44336"
          />
          <StatBox
            label="Draws"
            value={stats.draws || 0}
            color="#ff9800"
          />
        </View>

        {!isTeamStats && (
          <View style={styles.statsGrid}>
            <StatBox
              label="Goals"
              value={stats.goals || 0}
              color="#2196f3"
            />
            <StatBox
              label="Assists"
              value={stats.assists || 0}
              color="#9c27b0"
            />
            <StatBox
              label="Appearances"
              value={stats.appearances || 0}
              color="#00bcd4"
            />
          </View>
        )}
      </Card>

      {stats.winRate !== undefined && (
        <Card style={styles.statCard}>
          <Text style={styles.cardTitle}>Performance Metrics</Text>
          <MetricRow label="Win Rate" value={`${(stats.winRate * 100).toFixed(1)}%`} />
          <MetricRow
            label="Avg Goals Per Game"
            value={(stats.avgGoalsPerGame || 0).toFixed(2)}
          />
          <MetricRow
            label="Best Performance"
            value={stats.bestPerformance || '-'}
          />
        </Card>
      )}

      {stats.recentMatches && stats.recentMatches.length > 0 && (
        <Card style={styles.statCard}>
          <Text style={styles.cardTitle}>Recent Matches</Text>
          {stats.recentMatches.slice(0, 5).map((match, index) => (
            <View key={index} style={styles.matchRow}>
              <Text style={styles.matchDate}>
                {new Date(match.date).toLocaleDateString()}
              </Text>
              <Text style={styles.matchResult}>{match.result}</Text>
              <Text style={styles.matchScore}>{match.score}</Text>
            </View>
          ))}
        </Card>
      )}

      {stats.seasonStats && (
        <Card style={styles.statCard}>
          <Text style={styles.cardTitle}>Season Overview</Text>
          <MetricRow
            label="Games Played"
            value={stats.seasonStats.gamesPlayed || 0}
          />
          <MetricRow
            label="Total Goals"
            value={stats.seasonStats.totalGoals || 0}
          />
          <MetricRow
            label="Total Assists"
            value={stats.seasonStats.totalAssists || 0}
          />
          <MetricRow
            label="Total Appearances"
            value={stats.seasonStats.totalAppearances || 0}
          />
        </Card>
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const StatBox = ({ label, value, color }) => (
  <View style={styles.statBox}>
    <View style={[styles.colorIndicator, { backgroundColor: color }]} />
    <Text style={styles.statBoxValue}>{value}</Text>
    <Text style={styles.statBoxLabel}>{label}</Text>
  </View>
);

const MetricRow = ({ label, value }) => (
  <View style={styles.metricRow}>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
  summaryCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  statCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    width: (width - 48) / 3,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  colorIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginBottom: 8,
  },
  statBoxValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  statBoxLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  matchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  matchDate: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  matchResult: {
    fontSize: 12,
    color: '#000',
    fontWeight: '600',
    flex: 1,
  },
  matchScore: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007AFF',
    flex: 1,
    textAlign: 'right',
  },
  bottomSpacer: {
    height: 32,
  },
});
