import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import DoctorSearchScreen from '../screens/DoctorSearchScreen';
import DoctorDetailsScreen from '../screens/DoctorDetailsScreen';
import BookAppointmentScreen from '../screens/BookAppointmentScreen';
import MyAppointmentsScreen from '../screens/MyAppointmentsScreen';
import DoctorAppointmentsScreen from '../screens/DoctorAppointmentsScreen';
import DoctorSlotsScreen from '../screens/DoctorSlotsScreen';

const Stack = createNativeStackNavigator();

function HeaderLogout() {
  const { logout } = useAuth();
  return (
    <Pressable onPress={logout} style={{ paddingHorizontal: 8 }}>
      <Text style={{ color: colors.accent, fontWeight: '700' }}>Logout</Text>
    </Pressable>
  );
}

function PatientStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderLogout />,
      }}
    >
      <Stack.Screen
        name="DoctorSearch"
        component={DoctorSearchScreen}
        options={{ title: 'Search Doctors' }}
      />
      <Stack.Screen
        name="DoctorDetails"
        component={DoctorDetailsScreen}
        options={{ title: 'Doctor Details' }}
      />
      <Stack.Screen
        name="BookAppointment"
        component={BookAppointmentScreen}
        options={{ title: 'Book Appointment' }}
      />
      <Stack.Screen
        name="MyAppointments"
        component={MyAppointmentsScreen}
        options={{ title: 'My Appointments' }}
      />
    </Stack.Navigator>
  );
}

function DoctorStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        headerRight: () => <HeaderLogout />,
      }}
    >
      <Stack.Screen
        name="DoctorAppointments"
        component={DoctorAppointmentsScreen}
        options={{ title: 'Appointments' }}
      />
      <Stack.Screen
        name="DoctorSlots"
        component={DoctorSlotsScreen}
        options={{ title: 'Availability' }}
      />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const { bootstrapping, isAuthenticated, user } = useAuth();

  if (bootstrapping) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : user?.role === 'DOCTOR' ? (
        <DoctorStack />
      ) : (
        <PatientStack />
      )}
    </NavigationContainer>
  );
}
