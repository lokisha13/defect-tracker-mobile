import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, BackHandler, Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { db } from '../firebase';

export default function AssignedProjectsScreen() {
  const { employeeId } = useLocalSearchParams();
  const router = useRouter();
  const [assignments, setAssignments] = useState([]);
  const [projectsMap, setProjectsMap] = useState({});

  // 🔹 Load projects and assignments
  useEffect(() => {
    const loadProjects = async () => {
      const snap = await getDocs(collection(db, 'projects'));
      const map = {};
      snap.docs.forEach(d => {
        const data = d.data();
        if (data.projectId) map[data.projectId] = data.projectName || '';
      });
      setProjectsMap(map);
    };

    const loadAssignments = async () => {
      const q = query(collection(db, 'projectAssignments'), where('employeeId', '==', employeeId));
      const snap = await getDocs(q);
      setAssignments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };

    loadProjects();
    loadAssignments();
  }, [employeeId]);

  // 🔹 Save logout location
  const saveLogoutLocation = async () => {
    try {
      if (!employeeId) return;

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required!');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      const url = `https://www.google.com/maps?q=${loc.coords.latitude},${loc.coords.longitude}`;

      await addDoc(collection(db, 'locations'), {
        employeeId,
        type: 'logout',
        locationUrl: url,
        timestamp: serverTimestamp(),
      });

      console.log('Logout location saved for', employeeId);
    } catch (err) {
      console.error('Error saving logout location:', err);
      Alert.alert('Error', 'Failed to save logout location.');
    }
  };

  // 🔹 Handle logout
  const handleLogout = async () => {
    await saveLogoutLocation();
    router.replace('/'); // navigate to login, replace stack
  };

  // 🔹 Android hardware back button
  useEffect(() => {
    const backAction = () => {
      Alert.alert('Logout', 'Do you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: handleLogout }
      ]);
      return true; // prevent default
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Assigned Projects</Text>

      <Button title="Logout" onPress={handleLogout} color="red" />

      <FlatList
        data={assignments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text>Project ID: {item.projectId}</Text>
            <Text>Project Name: {projectsMap[item.projectId] || '—'}</Text>
            <Text>Role: {item.role}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, marginBottom: 16, textAlign: 'center' },
  card: { borderWidth: 1, borderColor: '#ddd', padding: 12, marginBottom: 10, borderRadius: 6 }
});
