import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  createDoctorSlot,
  deleteDoctorSlot,
  getDoctorSlots,
} from '../api/services';
import {
  Card,
  EmptyState,
  ErrorText,
  LoadingBlock,
  PrimaryButton,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { colors, spacing } from '../theme';

export default function DoctorSlotsScreen() {
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const { data } = await getDoctorSlots({ page: 1, limit: 100 });
      setSlots(data.data);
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

  const onCreate = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      setError('Date must be YYYY-MM-DD');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
      setError('Times must be HH:MM');
      return;
    }
    if (endTime <= startTime) {
      setError('End time must be after start time');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await createDoctorSlot({
        date: date.trim(),
        startTime,
        endTime,
      });
      setDate('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (slot) => {
    if (slot.isBooked) {
      Alert.alert('Not allowed', 'Booked slots cannot be deleted');
      return;
    }
    Alert.alert('Delete slot', 'Remove this availability slot?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoctorSlot(slot.id);
            await load();
          } catch (err) {
            setError(err.message);
          }
        },
      },
    ]);
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Availability</Title>
      <Subtitle>Add or remove your open slots</Subtitle>

      <TextInput
        style={styles.input}
        placeholder="Date YYYY-MM-DD"
        value={date}
        onChangeText={setDate}
        placeholderTextColor={colors.textMuted}
      />
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Start HH:MM"
          value={startTime}
          onChangeText={setStartTime}
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="End HH:MM"
          value={endTime}
          onChangeText={setEndTime}
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <PrimaryButton title="Add slot" onPress={onCreate} loading={saving} />
      <ErrorText>{error}</ErrorText>

      {loading && !refreshing ? (
        <LoadingBlock />
      ) : (
        <FlatList
          data={slots}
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
          ListEmptyComponent={<EmptyState message="No slots yet" />}
          renderItem={({ item }) => (
            <Card>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{String(item.date).slice(0, 10)}</Text>
                  <Text style={styles.meta}>
                    {item.startTime} - {item.endTime}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.badge,
                    { color: item.isBooked ? colors.warning : colors.success },
                  ]}
                >
                  {item.isBooked ? 'BOOKED' : 'OPEN'}
                </Text>
              </View>
              {!item.isBooked && (
                <PrimaryButton
                  title="Delete slot"
                  onPress={() => onDelete(item)}
                  style={styles.deleteBtn}
                />
              )}
            </Card>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: spacing.sm,
    color: colors.text,
  },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { color: colors.textMuted, marginTop: 4 },
  badge: { fontWeight: '700', fontSize: 12 },
  deleteBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.danger,
    paddingVertical: 10,
  },
});
