import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { bookAppointment } from '../api/services';
import {
  Card,
  ErrorText,
  PrimaryButton,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';
import { colors, spacing } from '../theme';

export default function BookAppointmentScreen({ route, navigation }) {
  const doctor = route.params?.doctor;
  const slot = route.params?.slot;
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!doctor || !slot) {
    return (
      <Screen>
        <Title>Book appointment</Title>
        <ErrorText>Missing doctor or slot details. Please go back and try again.</ErrorText>
        <PrimaryButton title="Go back" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const onBook = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      await bookAppointment(slot.id, notes.trim() || undefined);
      setSuccess('Appointment booked successfully');
      setTimeout(() => navigation.navigate('MyAppointments'), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title>Book appointment</Title>
      <Subtitle>Confirm your slot with {doctor.name}</Subtitle>

      <Card>
        <Text style={styles.label}>Doctor</Text>
        <Text style={styles.value}>{doctor.name}</Text>
        <Text style={styles.meta}>{doctor.specialization}</Text>

        <Text style={[styles.label, { marginTop: 12 }]}>Date & time</Text>
        <Text style={styles.value}>{String(slot.date).slice(0, 10)}</Text>
        <Text style={styles.meta}>
          {slot.startTime} - {slot.endTime}
        </Text>

        <Text style={[styles.label, { marginTop: 12 }]}>Fee</Text>
        <Text style={styles.value}>₹{Number(doctor.consultationFee)}</Text>
      </Card>

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
        placeholder="Reason for visit"
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={500}
      />

      <ErrorText>{error}</ErrorText>
      {!!success && <Text style={styles.success}>{success}</Text>}
      <PrimaryButton title="Confirm booking" onPress={onBook} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textMuted, fontWeight: '600', marginBottom: 4 },
  value: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textMuted, marginTop: 2 },
  input: {
    minHeight: 90,
    textAlignVertical: 'top',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  success: { color: colors.success, marginBottom: spacing.sm, fontWeight: '600' },
});
