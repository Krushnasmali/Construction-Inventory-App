import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useMockData } from '../services/mockDataService';

const AddSiteScreen = ({ navigation }) => {
  const [siteName, setSiteName] = useState('');
  const { addSite } = useMockData();

  const handleSave = () => {
    if (!siteName.trim()) {
      Alert.alert('Error', 'Please enter a site name');
      return;
    }

    addSite(siteName)
      .then(() => {
        Alert.alert('Success', 'Site added successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      })
      .catch((error) => {
        console.error(error);
        Alert.alert('Error', 'Failed to add site');
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Site Name</Text>
      <TextInput
        style={styles.input}
        value={siteName}
        onChangeText={setSiteName}
        placeholder="Enter site name"
      />
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save Site</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default AddSiteScreen;