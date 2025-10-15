import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { useMockData } from '../services/mockDataService';

// Predefined color options
const colorOptions = [
  '#2196F3', // Blue
  '#4CAF50', // Green
  '#F44336', // Red
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#00BCD4', // Cyan
  '#FFEB3B', // Yellow
  '#795548', // Brown
];

const EditSiteScreen = ({ route, navigation }) => {
  const { site } = route.params;
  const { updateSite, deleteSite } = useMockData();
  
  const [siteName, setSiteName] = useState(site.name);
  const [selectedColor, setSelectedColor] = useState(site.color || colorOptions[0]);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
  
  useEffect(() => {
    navigation.setOptions({
      title: 'Edit Site',
    });
  }, []);
  
  const handleSave = async () => {
    if (!siteName.trim()) {
      // Will replace with custom modal in future update
      alert('Please enter a site name');
      return;
    }
    
    try {
      await updateSite(site.id, {
        name: siteName,
        color: selectedColor,
      });
      
      navigation.goBack();
    } catch (error) {
      console.error('Error updating site:', error);
      alert('Failed to update site');
    }
  };
  
  const handleDelete = async () => {
    try {
      await deleteSite(site.id);
      setConfirmDeleteVisible(false);
      navigation.navigate('Home');
    } catch (error) {
      console.error('Error deleting site:', error);
      alert('Failed to delete site');
    }
  };
  
  const renderColorOption = (color) => {
    const isSelected = color === selectedColor;
    
    return (
      <TouchableOpacity
        key={color}
        style={[
          styles.colorOption,
          { backgroundColor: color },
          isSelected && styles.selectedColorOption,
        ]}
        onPress={() => setSelectedColor(color)}
      >
        {isSelected && <View style={styles.colorCheckmark} />}
      </TouchableOpacity>
    );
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
      
      <Text style={styles.label}>Site Color</Text>
      <View style={styles.colorContainer}>
        {colorOptions.map(renderColorOption)}
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.deleteButton} 
          onPress={() => setConfirmDeleteVisible(true)}
        >
          <Text style={styles.buttonText}>Delete Site</Text>
        </TouchableOpacity>
      </View>
      
      {/* Confirm Delete Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmDeleteVisible}
        onRequestClose={() => setConfirmDeleteVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Delete</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete this site? This will also delete all inventory items associated with this site.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setConfirmDeleteVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmDeleteButton]} 
                onPress={handleDelete}
              >
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  colorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColorOption: {
    borderWidth: 2,
    borderColor: '#000',
  },
  colorCheckmark: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
  },
  buttonContainer: {
    marginTop: 16,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#F44336',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    width: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#757575',
  },
  confirmDeleteButton: {
    backgroundColor: '#F44336',
  },
});

export default EditSiteScreen;