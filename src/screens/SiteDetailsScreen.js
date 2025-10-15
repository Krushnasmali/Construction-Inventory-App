import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { useMockData } from '../services/mockDataService';

const SiteDetailsScreen = ({ navigation, route }) => {
  const { siteId, siteName } = route.params;
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCost, setTotalCost] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('units');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  
  const { getInventoryBySiteId, addInventory, updateInventory, deleteInventory, getSiteById } = useMockData();

  useEffect(() => {
    loadInventory();
  }, []);

  // Reload inventory when returning from other screens
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadInventory();
    });

    return unsubscribe;
  }, [navigation]);

  const loadInventory = () => {
    setLoading(true);
    getInventoryBySiteId(siteId)
      .then((inventoryData) => {
        setInventory(inventoryData);
        
        // Calculate total cost
        const total = inventoryData.reduce(
          (sum, item) => sum + parseFloat(item.totalCost),
          0
        );
        setTotalCost(total);
        
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  };

  const handleAddInventory = () => {
    // Open modal instead of navigating
    setModalVisible(true);
  };
  
  const handleSaveProduct = () => {
    if (!productName.trim() || !quantity || !pricePerUnit) {
      // Will replace with custom modal later
      alert('Please fill all fields');
      return;
    }
    
    const newItem = {
      siteId: siteId,
      productName: productName,
      quantity: parseFloat(quantity),
      unit: unit,
      pricePerUnit: parseFloat(pricePerUnit),
      totalCost: parseFloat(quantity) * parseFloat(pricePerUnit)
    };
    
    addInventory(newItem)
      .then(() => {
        // Reset form and close modal
        setProductName('');
        setQuantity('');
        setPricePerUnit('');
        setModalVisible(false);
        // Reload inventory
        loadInventory();
      })
      .catch(error => {
        console.error(error);
        alert('Failed to add product');
      });
  };
  
  const handleEditItem = (item) => {
    setEditingItem(item);
    setProductName(item.productName);
    setQuantity(item.quantity.toString());
    setUnit(item.unit);
    setPricePerUnit(item.pricePerUnit.toString());
    setEditModalVisible(true);
  };
  
  const handleUpdateProduct = () => {
    if (!productName.trim() || !quantity || !pricePerUnit) {
      alert('Please fill all fields');
      return;
    }
    
    const updatedItem = {
      ...editingItem,
      productName: productName,
      quantity: parseFloat(quantity),
      unit: unit,
      pricePerUnit: parseFloat(pricePerUnit),
      totalCost: parseFloat(quantity) * parseFloat(pricePerUnit)
    };
    
    // Update in mock data service
    const updatedInventory = inventory.map(item => 
      item.id === editingItem.id ? updatedItem : item
    );
    
    setInventory(updatedInventory);
    
    // Reset form and close modal
    setProductName('');
    setQuantity('');
    setPricePerUnit('');
    setEditingItem(null);
    setEditModalVisible(false);
    
    // Recalculate total cost
    const total = updatedInventory.reduce(
      (sum, item) => sum + parseFloat(item.totalCost),
      0
    );
    setTotalCost(total);
  };
  
  const handleDeleteItem = (item) => {
    setItemToDelete(item);
    setConfirmDeleteVisible(true);
  };
  
  const confirmDelete = () => {
    // Remove from inventory
    const updatedInventory = inventory.filter(item => item.id !== itemToDelete.id);
    setInventory(updatedInventory);
    
    // Recalculate total cost
    const total = updatedInventory.reduce(
      (sum, item) => sum + parseFloat(item.totalCost),
      0
    );
    setTotalCost(total);
    
    // Close modal
    setConfirmDeleteVisible(false);
    setItemToDelete(null);
  };

  const renderInventoryItem = ({ item }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.productName}>{item.productName}</Text>
        <View style={styles.detailRow}>
          <Text>Quantity: {item.quantity} {item.unit}</Text>
          <Text>Price: ₹{item.pricePerUnit}/unit</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Total Cost:</Text>
          <Text style={styles.costValue}>₹{item.totalCost.toFixed(2)}</Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]} 
            onPress={() => handleEditItem(item)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]} 
            onPress={() => handleDeleteItem(item)}
          >
            <Text style={styles.actionButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.totalLabel}>Total Site Cost:</Text>
        <Text style={styles.totalValue}>₹{totalCost.toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleAddInventory}>
        <Text style={styles.buttonText}>Add More Products</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.centerContent}>
          <Text>Loading inventory...</Text>
        </View>
      ) : inventory.length > 0 ? (
        <FlatList
          data={inventory}
          renderItem={renderInventoryItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.centerContent}>
          <Text style={styles.noDataText}>No Inventory Yet</Text>
          <Text>Add products to this site</Text>
        </View>
      )}
      
      {/* Add Product Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Product</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              value={productName}
              onChangeText={setProductName}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Quantity"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Unit (e.g., bags, pieces)"
              value={unit}
              onChangeText={setUnit}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Price Per Unit"
              value={pricePerUnit}
              onChangeText={setPricePerUnit}
              keyboardType="numeric"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setModalVisible(false);
                  setProductName('');
                  setQuantity('');
                  setPricePerUnit('');
                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleSaveProduct}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Edit Product Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Product</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Product Name"
              value={productName}
              onChangeText={setProductName}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Quantity"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Unit (e.g., bags, pieces)"
              value={unit}
              onChangeText={setUnit}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Price Per Unit"
              value={pricePerUnit}
              onChangeText={setPricePerUnit}
              keyboardType="numeric"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setEditModalVisible(false);
                  setProductName('');
                  setQuantity('');
                  setPricePerUnit('');
                  setEditingItem(null);
                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleUpdateProduct}
              >
                <Text style={styles.buttonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Confirm Delete Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmDeleteVisible}
        onRequestClose={() => setConfirmDeleteVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModalContent}>
            <Text style={styles.modalTitle}>Confirm Delete</Text>
            <Text style={styles.confirmText}>
              Are you sure you want to delete this product?
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setConfirmDeleteVisible(false);
                  setItemToDelete(null);
                }}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.deleteButton]} 
                onPress={confirmDelete}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    elevation: 2,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
    marginBottom: 12,
  },
  costLabel: {
    fontWeight: 'bold',
  },
  costValue: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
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
    width: '100%',
    maxHeight: '80%',
  },
  confirmModalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  confirmText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 16,
    fontSize: 16,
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
  saveButton: {
    backgroundColor: '#2196F3',
  },
  cancelButton: {
    backgroundColor: '#757575',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  // Action buttons in card
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: '#2196F3',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default SiteDetailsScreen;