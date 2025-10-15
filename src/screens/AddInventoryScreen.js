import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import { useMockData } from '../services/mockDataService';

const AddInventoryScreen = ({ navigation }) => {
  const [sites, setSites] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pricePerProduct, setPricePerProduct] = useState('');
  const [totalCost, setTotalCost] = useState('0.00');
  const { getAllSites } = useMockData();

  useEffect(() => {
    loadSites();
  }, []);

  useEffect(() => {
    // Calculate total cost whenever quantity or price changes
    if (quantity && pricePerProduct) {
      const total = parseFloat(quantity) * parseFloat(pricePerProduct);
      setTotalCost(total.toFixed(2));
    } else {
      setTotalCost('0.00');
    }
  }, [quantity, pricePerProduct]);

  const loadSites = () => {
    getAllSites()
      .then((sitesData) => {
        const formattedSites = sitesData.map(site => ({
          label: site.name,
          value: site.id
        }));
        setSites(formattedSites);
        
        // Set first site as default if available
        if (formattedSites.length > 0) {
          setSelectedSite(formattedSites[0].value);
        }
      })
      .catch((error) => {
        console.error(error);
        Alert.alert('Error', 'Failed to load sites');
      });
  };

  const handleSave = () => {
    // Validate inputs
    if (!selectedSite) {
      Alert.alert('Error', 'Please select a site');
      return;
    }
    if (!productName.trim()) {
      Alert.alert('Error', 'Please enter a product name');
      return;
    }
    if (!quantity || isNaN(quantity) || parseFloat(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }
    if (!pricePerProduct || isNaN(pricePerProduct) || parseFloat(pricePerProduct) <= 0) {
      Alert.alert('Error', 'Please enter a valid price per product');
      return;
    }

    const inventoryItem = {
      siteId: selectedSite,
      productName: productName,
      quantity: parseFloat(quantity),
      unit: 'units', // Default unit
      pricePerUnit: parseFloat(pricePerProduct),
      totalCost: parseFloat(totalCost)
    };

    const { addInventory } = useMockData();
    addInventory(inventoryItem)
      .then(() => {
        Alert.alert('Success', 'Inventory added successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      })
      .catch((error) => {
        console.error(error);
        Alert.alert('Error', 'Failed to add inventory');
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Site</Text>
      <View style={styles.pickerContainer}>
        <RNPickerSelect
          onValueChange={(value) => setSelectedSite(value)}
          items={sites}
          value={selectedSite}
          style={pickerSelectStyles}
          placeholder={{ label: 'Select a site...', value: null }}
        />
      </View>

      <Text style={styles.label}>Product Name</Text>
      <TextInput
        style={styles.input}
        value={productName}
        onChangeText={setProductName}
        placeholder="Enter product name (e.g., Cement, Sand)"
      />

      <Text style={styles.label}>Quantity</Text>
      <TextInput
        style={styles.input}
        value={quantity}
        onChangeText={setQuantity}
        placeholder="Enter quantity"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Price Per Product (₹)</Text>
      <TextInput
        style={styles.input}
        value={pricePerProduct}
        onChangeText={setPricePerProduct}
        placeholder="Enter price per product"
        keyboardType="numeric"
      />

      <View style={styles.totalContainer}>
        <Text style={styles.label}>Total Cost:</Text>
        <Text style={styles.totalCost}>₹{totalCost}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save Inventory</Text>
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
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  totalCost: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007bff',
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

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    color: 'black',
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: 'black',
  },
});

export default AddInventoryScreen;