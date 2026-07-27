import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { searchDoctors } from '../api/services';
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

export default function DoctorSearchScreen({ navigation }) {
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [availableDate, setAvailableDate] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const loadingMoreRef = useRef(false);

  const load = async (nextPage = 1, append = false) => {
    try {
      setError('');
      if (append) {
        if (loadingMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const params = { page: nextPage, limit: 15 };
      if (name.trim()) params.name = name.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      if (availableDate.trim()) params.availableDate = availableDate.trim();

      const { data } = await searchDoctors(params);
      setDoctors((prev) => (append ? [...prev, ...data.data] : data.data));
      setMeta(data.meta);
      setPage(nextPage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
      loadingMoreRef.current = false;
    }
  };

  useFocusEffect(
    useCallback(() => {
      load(1, false);
    }, [])
  );

  const onSearch = () => {
    if (availableDate && !/^\d{4}-\d{2}-\d{2}$/.test(availableDate.trim())) {
      setError('Available date must be YYYY-MM-DD');
      return;
    }
    load(1, false);
  };

  return (
    <Screen style={{ paddingBottom: 0 }}>
      <Title>Find a doctor</Title>
      <Subtitle>Search by name, specialization, or date</Subtitle>
      <PrimaryButton
        title="My appointments"
        onPress={() => navigation.navigate('MyAppointments')}
        style={{ marginBottom: spacing.sm }}
      />

      <TextInput
        style={styles.input}
        placeholder="Doctor name"
        value={name}
        onChangeText={setName}
        placeholderTextColor={colors.textMuted}
      />
      <TextInput
        style={styles.input}
        placeholder="Specialization (e.g. Cardiology)"
        value={specialization}
        onChangeText={setSpecialization}
        placeholderTextColor={colors.textMuted}
      />
      <TextInput
        style={styles.input}
        placeholder="Available date (YYYY-MM-DD)"
        value={availableDate}
        onChangeText={setAvailableDate}
        placeholderTextColor={colors.textMuted}
      />
      <PrimaryButton title="Search" onPress={onSearch} />
      <ErrorText>{error}</ErrorText>

      {loading && !refreshing ? (
        <LoadingBlock />
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingVertical: spacing.sm, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load(1, false);
              }}
            />
          }
          ListEmptyComponent={<EmptyState message="No doctors found" />}
          ListFooterComponent={loadingMore ? <LoadingBlock /> : null}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (meta?.hasNextPage && !loadingMoreRef.current) {
              load(page + 1, true);
            }
          }}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('DoctorDetails', { doctorId: item.id })}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.specialization}</Text>
              <View style={styles.row}>
                <Text style={styles.meta}>{item.experienceYears} yrs exp</Text>
                <Text style={styles.fee}>₹{Number(item.consultationFee)}</Text>
              </View>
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
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  meta: { color: colors.textMuted, marginTop: 4 },
  fee: { color: colors.accent, fontWeight: '700', marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
