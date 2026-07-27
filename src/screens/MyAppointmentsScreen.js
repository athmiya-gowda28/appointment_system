import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPatientAppointments } from '../api/services';
import {
  Card,
  EmptyState,
  ErrorText,
  LoadingBlock,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { colors, spacing } from '../theme';

const statusColor = {
  BOOKED: colors.primary,
  COMPLETED: colors.success,
  CANCELLED: colors.danger,
};

export default function MyAppointmentsScreen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const { data } = await getPatientAppointments({ page: 1, limit: 50 });
      setItems(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [])
  );

  if (loading && !refreshing) {
    return (
      <Screen>
        <LoadingBlock />
      </Screen>
    );
  }

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>My appointments</Title>
      <Subtitle>Your booked visits</Subtitle>
      <ErrorText>{error}</ErrorText>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.lg }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        ListEmptyComponent={<EmptyState message="No appointments yet" />}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.name}>{item.doctor.name}</Text>
              <Text style={[styles.badge, { color: statusColor[item.status] }]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.meta}>{item.doctor.specialization}</Text>
            <Text style={styles.meta}>
              {String(item.slot.date).slice(0, 10)} · {item.slot.startTime} -{' '}
              {item.slot.endTime}
            </Text>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text, flex: 1 },
  badge: { fontWeight: '700', fontSize: 12 },
  meta: { color: colors.textMuted, marginTop: 4 },
});
