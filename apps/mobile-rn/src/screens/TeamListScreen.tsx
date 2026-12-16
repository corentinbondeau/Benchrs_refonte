import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTeamStore } from '@benchrs/core';
import { RealmManager } from '../db/realm';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function TeamListScreen() {
  const navigation = useNavigation();
  const { teams, fetchTeams } = useTeamStore();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTeams, setFilteredTeams] = useState([]);

  useEffect(() => {
    loadTeams();
  }, []);

  useEffect(() => {
    filterTeams();
  }, [teams, searchQuery]);

  const loadTeams = async () => {
    setLoading(true);
    try {
      const localTeams = RealmManager.getTeams();
      setFilteredTeams(localTeams);
      await fetchTeams();
    } catch (error) {
      console.error('Error loading teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTeams = () => {
    const filtered = teams.filter((team) =>
      team.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredTeams(filtered);
  };

  const handleTeamPress = (teamId: string) => {
    navigation.navigate('TeamDetail', { teamId });
  };

  const handleCreateTeam = () => {
    navigation.navigate('TeamCreation');
  };

  const renderTeamCard = ({ item }) => (
    <TouchableOpacity
      style={styles.teamCard}
      onPress={() => handleTeamPress(item.id)}
      activeOpacity={0.7}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.teamName}>{item.name}</Text>
          <Text style={styles.memberCount}>{item.members?.length || 0} members</Text>
        </View>
        <Text style={styles.sport}>{item.sport}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.coach}>Coach: {item.coach}</Text>
          {item.wins !== undefined && (
            <Text style={styles.stats}>
              {item.wins}W - {item.losses || 0}L
            </Text>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No teams yet</Text>
      <Button
        title="Create Your First Team"
        onPress={handleCreateTeam}
        style={styles.createButton}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Teams</Text>
        <Button
          title="+ New Team"
          onPress={handleCreateTeam}
          style={styles.addButton}
        />
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search teams..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="#999"
      />

      {loading && !teams.length ? (
        <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
      ) : (
        <FlatList
          data={filteredTeams}
          renderItem={renderTeamCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          refreshing={loading}
          onRefresh={loadTeams}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  searchInput: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  teamCard: {
    marginVertical: 8,
  },
  card: {
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
  },
  cardHeader: {
    marginBottom: 12,
  },
  teamName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  memberCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sport: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coach: {
    fontSize: 12,
    color: '#666',
  },
  stats: {
    fontSize: 12,
    color: '#000',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 24,
    textAlign: 'center',
  },
  createButton: {
    width: '100%',
    paddingVertical: 12,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
});
