import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { db } from '../firebase';

export default function LoginScreen() {
  const [employeeId, setEmployeeId] = useState('');
  const [code, setCode] = useState('');
  const router = useRouter();

  // 🔹 Save login location
  const saveLocation = async () => {
    if (!employeeId) return;

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required!');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      const url = `https://www.google.com/maps?q=${loc.coords.latitude},${loc.coords.longitude}`;

      await addDoc(collection(db, 'locations'), {
        employeeId,
        type: 'login',
        locationUrl: url,
        timestamp: serverTimestamp(), // Firestore Timestamp
      });

      console.log(`Login location saved for ${employeeId}`);
    } catch (error) {
      console.error('Error saving login location:', error);
    }
  };

  // 🔹 Handle login
  const handleLogin = async () => {
    if (!employeeId || !code) {
      return Alert.alert('Error', 'Enter Employee ID and Code');
    }

    const q = query(
      collection(db, 'employees'),
      where('employeeId', '==', employeeId),
      where('code', '==', code)
    );
    const snap = await getDocs(q);

    if (!snap.empty) {
      await saveLocation();
      router.push(`/assigned-projects?employeeId=${employeeId}`);
    } else {
      Alert.alert('Login Failed', 'Invalid Employee ID or Code');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Employee Login</Text>

      <TextInput
        placeholder="Employee ID"
        value={employeeId}
        onChangeText={setEmployeeId}
        style={styles.input}
      />

      <TextInput
        placeholder="Code"
        value={code}
        onChangeText={setCode}
        style={styles.input}
        secureTextEntry
      />

      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', marginBottom: 15, padding: 10, borderRadius: 5 },
});
