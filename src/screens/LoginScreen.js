import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ErrorText, PrimaryButton, Subtitle, Title } from '../components/ui';
import { colors, spacing } from '../theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [role, setRole] = useState('PATIENT');
  const [email, setEmail] = useState('patient1@example.com');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onRoleChange = (nextRole) => {
    setRole(nextRole);
    setError('');
    if (nextRole === 'DOCTOR') {
      setEmail('doctor1@example.com');
    } else {
      setEmail('patient1@example.com');
    }
  };

  const onSubmit = async () => {
    setError('');
    if (!email.trim()) return setError('Email is required');
    if (!password) return setError('Password is required');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email');

    try {
      setLoading(true);
      await login(email.trim(), password, role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.hero}>
        <Text style={styles.brand}>MedBook</Text>
        <Text style={styles.tagline}>Appointments made simple</Text>
      </View>

      <View style={styles.form}>
        <Title>Sign in</Title>
        <Subtitle>Use seeded doctor or patient credentials</Subtitle>

        <View style={styles.roleRow}>
          {['PATIENT', 'DOCTOR'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.roleChip, role === item && styles.roleChipActive]}
              onPress={() => onRoleChange(item)}
            >
              <Text style={[styles.roleText, role === item && styles.roleTextActive]}>
                {item === 'PATIENT' ? 'Patient' : 'Doctor'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="email@example.com"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
        />

        <ErrorText>{error}</ErrorText>
        <PrimaryButton title="Login" onPress={onSubmit} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.primary,
    paddingTop: 72,
    paddingBottom: 36,
    paddingHorizontal: spacing.lg,
  },
  brand: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tagline: {
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
    fontSize: 16,
  },
  form: {
    flex: 1,
    padding: spacing.lg,
    marginTop: -12,
    backgroundColor: colors.background,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: spacing.md },
  roleChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  roleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleText: { color: colors.text, fontWeight: '600' },
  roleTextActive: { color: '#fff' },
  label: {
    color: colors.textMuted,
    marginBottom: 6,
    marginTop: spacing.sm,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
});
