import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function AppUpdateScreen() {
  const navigation = useNavigation();
  const [checking, setChecking] = useState(false);
  const [updateInfo, setUpdateInfo] = useState({
    hasUpdate: true,
    version: '1.1.0',
    currentVersion: '1.0.0',
    releaseNotes: `
• Improved team management interface
• Fixed event calendar syncing issues
• Added offline support for more screens
• Performance improvements
• Security updates
• Better error messages
    `,
    downloadSize: '45 MB',
    releaseDate: '2024-12-16',
    critical: false,
  });

  const handleCheckForUpdates = async () => {
    try {
      setChecking(true);
      // Simulate checking for updates
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setUpdateInfo((prev) => ({
        ...prev,
        hasUpdate: true,
      }));
    } catch (error) {
      console.error('Error checking for updates:', error);
      Alert.alert('Error', 'Could not check for updates');
    } finally {
      setChecking(false);
    }
  };

  const handleUpdate = () => {
    Alert.alert(
      'Update Available',
      `Version ${updateInfo.version} is available. Download and install it now?`,
      [
        { text: 'Later', onPress: () => {} },
        {
          text: 'Download',
          onPress: () => {
            Alert.alert(
              'Downloading',
              'App update is downloading. Please wait...'
            );
            // Simulate download and installation
            setTimeout(() => {
              Alert.alert(
                'Update Complete',
                'App will restart to apply the update.',
                [
                  {
                    text: 'Restart',
                    onPress: () => {
                      navigation.goBack();
                    },
                  },
                ]
              );
            }, 2000);
          },
        },
      ]
    );
  };

  const handleSkip = () => {
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.bannerCard}>
        {updateInfo.critical && (
          <View style={styles.criticalBanner}>
            <Text style={styles.criticalText}>
              ⚠️ Critical Update Required
            </Text>
          </View>
        )}
        <Text style={styles.title}>App Update Available</Text>
      </Card>

      <Card style={styles.infoCard}>
        <View style={styles.versionRow}>
          <View>
            <Text style={styles.label}>Current Version</Text>
            <Text style={styles.versionValue}>{updateInfo.currentVersion}</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
          <View>
            <Text style={styles.label}>New Version</Text>
            <Text style={styles.versionValue}>{updateInfo.version}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Release Date:</Text>
          <Text style={styles.detailValue}>{updateInfo.releaseDate}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Download Size:</Text>
          <Text style={styles.detailValue}>{updateInfo.downloadSize}</Text>
        </View>
      </Card>

      <Card style={styles.releaseCard}>
        <Text style={styles.releaseTitle}>What's New</Text>
        <Text style={styles.releaseNotes}>{updateInfo.releaseNotes}</Text>
      </Card>

      <Card style={styles.recommendCard}>
        <Text style={styles.recommendTitle}>📌 Recommendations</Text>
        <Text style={styles.recommendText}>
          • Connect to WiFi for faster download
        </Text>
        <Text style={styles.recommendText}>
          • Ensure sufficient battery (20%+ recommended)
        </Text>
        <Text style={styles.recommendText}>
          • Close other apps to prevent conflicts
        </Text>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          title="Check for Updates"
          onPress={handleCheckForUpdates}
          disabled={checking}
          style={styles.checkButton}
        />

        {updateInfo.hasUpdate && (
          <>
            <Button
              title="Download & Install"
              onPress={handleUpdate}
              style={styles.updateButton}
            />
            {!updateInfo.critical && (
              <Button
                title="Skip for Now"
                onPress={handleSkip}
                style={styles.skipButton}
              />
            )}
          </>
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  bannerCard: {
    marginBottom: 16,
    padding: 20,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  criticalBanner: {
    backgroundColor: '#ffe0b2',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  criticalText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d84315',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  infoCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  versionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  arrow: {
    fontSize: 24,
    color: '#999',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  releaseCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  releaseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  releaseNotes: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  recommendCard: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
  },
  recommendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  recommendText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  buttonContainer: {
    marginTop: 16,
  },
  checkButton: {
    marginBottom: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  updateButton: {
    marginBottom: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  skipButton: {
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  bottomSpacer: {
    height: 32,
  },
});
