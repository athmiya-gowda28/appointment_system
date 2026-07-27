import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getDoctorDetails } from '../api/services';
import {
  Card,
  ErrorText,
  LoadingBlock,
  PrimaryButton,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { colors, spacing } from '../theme';

export default function DoctorDetailsScreen({ route, navigation }) {
  const { doctorId } = route.params;
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getDoctorDetails(doctorId);
      setDoctor(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [doctorId])
  );

  if (loading) {
    return (
      <Screen>
        <LoadingBlock />
      </Screen>
    );
  }

  if (!doctor) {
    return (
      <Screen>
        <ErrorText>{error || 'Doctor not found'}</ErrorText>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title>{doctor.name}</Title>
        <Subtitle>{doctor.specialization}</Subtitle>
        <ErrorText>{error}</ErrorText>

        <Card>
          <Text style={styles.label}>Experience</Text>
          <Text style={styles.value}>{doctor.experienceYears} years</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Consultation fee</Text>
          <Text style={styles.value}>₹{Number(doctor.consultationFee)}</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>About</Text>
          <Text style={styles.value}>{doctor.bio || 'No bio available'}</Text>
        </Card>

        <Text style={styles.section}>Available slots</Text>
        {(doctor.availableSlots || []).length === 0 ? (
          <Text style={styles.empty}>No upcoming open slots</Text>
        ) : (
          doctor.availableSlots.map((slot) => (
            <Card key={slot.id}>
              <View style={styles.slotRow}>
                <View>
                  <Text style={styles.value}>{String(slot.date).slice(0, 10)}</Text>
                  <Text style={styles.meta}>
                    {slot.startTime} - {slot.endTime}
                  </Text>
                </View>
                <PrimaryButton
                  title="Book"
                  style={styles.bookBtn}
                  onPress={() =>
                    navigation.navigate('BookAppointment', {
                      doctor,
                      slot,
                    })
                  }
                />
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  value: { color: colors.text, fontSize: 16, marginTop: 2 },
  meta: { color: colors.textMuted, marginTop: 4 },
  section: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginVertical: spacing.sm,
  },
  empty: { color: colors.textMuted, marginBottom: spacing.md },
  slotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  bookBtn: { marginTop: 0, paddingHorizontal: 18, minWidth: 90 },
});
