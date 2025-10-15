import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList, 
  Alert,
  Modal,
  TextInput,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { useMockData } from '../services/mockDataService';

function HomeScreen({ navigation }) {
  const [sites, setSites] = useState([]);
  const [allSites, setAllSites] = useState([]);
  const { getAllSites, addSite, getSiteSummary } = useMockData();
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterRelativeMonths, setFilterRelativeMonths] = useState('3');

  useEffect(() => {
    loadSites();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadSites();
    });
    return unsubscribe;
  }, [navigation]);

  const loadSites = async () => {
    setLoading(true);
    try {
      const sitesData = await getAllSites();
      const sitesWithSummary = await Promise.all(
        sitesData.map(async (site) => {
          const summary = await getSiteSummary(site.id);
          return { ...site, summary };
        })
      );
      setAllSites(sitesWithSummary);
      setSites(sitesWithSummary);
    } catch (error) {
      console.error('Error loading sites:', error);
      Alert.alert('Error', 'Failed to load sites');
    } finally {
      setLoading(false);
    }
  };
  
  const applyFilters = () => {
    if (filterType === 'all') {
      setSites(allSites);
      setFilterModalVisible(false);
      return;
    }
    
    let filteredSites = [...allSites];
    
    if (filterType === 'date' && filterValue) {
      const filterDate = new Date(filterValue);
      filteredSites = allSites.filter(site => {
        const siteDate = new Date(site.createdAt);
        return siteDate.toDateString() === filterDate.toDateString();
      });
    } else if (filterType === 'month' && filterMonth && filterYear) {
      const month = parseInt(filterMonth) - 1;
      const year = parseInt(filterYear);
      filteredSites = allSites.filter(site => {
        const siteDate = new Date(site.createdAt);
        return siteDate.getMonth() === month && siteDate.getFullYear() === year;
      });
    } else if (filterType === 'year' && filterYear) {
      const year = parseInt(filterYear);
      filteredSites = allSites.filter(site => {
        const siteDate = new Date(site.createdAt);
        return siteDate.getFullYear() === year;
      });
    } else if (filterType === 'relative' && filterRelativeMonths) {
      const months = parseInt(filterRelativeMonths);
      const now = new Date();
      const cutoffDate = new Date();
      cutoffDate.setMonth(now.getMonth() - months);
      filteredSites = allSites.filter(site => {
        const siteDate = new Date(site.createdAt);
        return siteDate >= cutoffDate;
      });
    }
    
    setSites(filteredSites);
    setFilterModalVisible(false);
  };

  const handleAddSite = () => {
    navigation.navigate('AddSite');
  };

  const handleAddInventory = () => {
    if (sites.length === 0) {
      Alert.alert(
        'No Sites Available',
        'Please add a site first before adding inventory.',
        [{ text: 'OK', onPress: () => navigation.navigate('AddSite') }]
      );
    } else {
      navigation.navigate('AddInventory');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const renderSiteCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={[
          styles.card, 
          { borderLeftWidth: 6, borderLeftColor: item.color || '#667eea' }
        ]}
        onPress={() => navigation.navigate('SiteDetails', { 
          siteId: item.id,
          siteName: item.name,
          siteColor: item.color
        })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.siteName}>{item.name}</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => navigation.navigate('EditSite', { site: item })}
          >
            <Text style={styles.editButtonText}>✏️ Edit</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.dateText}>📅 Created: {formatDate(item.createdAt)}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.itemCount}</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>₹{parseFloat(item.totalCost).toFixed(0)}</Text>
            <Text style={styles.statLabel}>Total Cost</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Sites</Text>
        <Text style={styles.headerSubtitle}>Manage your inventory locations</Text>
      </View>

      <View style={styles.container}>
        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={styles.primaryButton} 
            onPress={handleAddSite}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>+ Add New Site</Text>
          </TouchableOpacity>
        </View>
        
        {/* Filter Section */}
        <View style={styles.filterSection}>
          <TouchableOpacity 
            style={styles.filterButton} 
            onPress={() => setFilterModalVisible(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.filterButtonText}>🔍 Filter Sites</Text>
          </TouchableOpacity>
          
          {filterType !== 'all' && (
            <TouchableOpacity 
              style={styles.clearFilterButton} 
              onPress={() => {
                setFilterType('all');
                setSites(allSites);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.clearFilterText}>✖ Clear</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {/* Sites List */}
        {loading ? (
          <View style={styles.centerContent}>
            <Text style={styles.loadingText}>🔄 Loading sites...</Text>
          </View>
        ) : sites.length > 0 ? (
          <FlatList
            data={sites}
            renderItem={renderSiteCard}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.centerContent}>
            <Text style={styles.noDataIcon}>🏗️</Text>
            <Text style={styles.noDataText}>No Sites Found</Text>
            <Text style={styles.noDataSubtext}>Add a new site to get started</Text>
          </View>
        )}
      </View>

      {/* Filter Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Sites</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <View style={styles.filterTypeContainer}>
                {[
                  { key: 'all', label: 'All Sites', icon: '📋' },
                  { key: 'date', label: 'By Date', icon: '📅' },
                  { key: 'month', label: 'By Month', icon: '🗓️' },
                  { key: 'year', label: 'By Year', icon: '📆' },
                  { key: 'relative', label: 'Last X Months', icon: '⏰' }
                ].map(type => (
                  <TouchableOpacity
                    key={type.key}
                    style={[
                      styles.filterTypeButton,
                      filterType === type.key && styles.activeFilterType
                    ]}
                    onPress={() => setFilterType(type.key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[
                      styles.filterTypeIcon,
                      filterType === type.key && styles.activeFilterTypeIcon
                    ]}>
                      {type.icon}
                    </Text>
                    <Text style={[
                      styles.filterTypeText,
                      filterType === type.key && styles.activeFilterTypeText
                    ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              {filterType === 'date' && (
                <View style={styles.filterInputSection}>
                  <Text style={styles.inputLabel}>Select Date:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={filterValue}
                    onChangeText={setFilterValue}
                    placeholderTextColor="#999"
                  />
                </View>
              )}
              
              {filterType === 'month' && (
                <View style={styles.filterInputSection}>
                  <Text style={styles.inputLabel}>Month (1-12):</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="MM"
                    value={filterMonth}
                    onChangeText={setFilterMonth}
                    keyboardType="numeric"
                    maxLength={2}
                    placeholderTextColor="#999"
                  />
                  
                  <Text style={styles.inputLabel}>Year:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY"
                    value={filterYear}
                    onChangeText={setFilterYear}
                    keyboardType="numeric"
                    maxLength={4}
                    placeholderTextColor="#999"
                  />
                </View>
              )}
              
              {filterType === 'year' && (
                <View style={styles.filterInputSection}>
                  <Text style={styles.inputLabel}>Year:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY"
                    value={filterYear}
                    onChangeText={setFilterYear}
                    keyboardType="numeric"
                    maxLength={4}
                    placeholderTextColor="#999"
                  />
                </View>
              )}
              
              {filterType === 'relative' && (
                <View style={styles.filterInputSection}>
                  <Text style={styles.inputLabel}>Last X Months:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="3"
                    value={filterRelativeMonths}
                    onChangeText={setFilterRelativeMonths}
                    keyboardType="numeric"
                    maxLength={2}
                    placeholderTextColor="#999"
                  />
                </View>
              )}
            </ScrollView>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => setFilterModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.applyButton} 
                onPress={applyFilters}
                activeOpacity={0.8}
              >
                <Text style={styles.applyButtonText}>Apply Filter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default HomeScreen;

const styles = StyleSheet.create({
  // Safe Area
  safeArea: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  
  // Header Section
  header: {
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  
  headerSubtitle: {
    fontSize: 16,
    color: '#e8f0fe',
    opacity: 0.9,
  },
  
  // Container
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: 20,
  },
  
  // Action Section
  actionSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  
  primaryButton: {
    backgroundColor: '#667eea',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  
  // Filter Section
  filterSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  
  filterButton: {
    flex: 1,
    backgroundColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  
  filterButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  
  clearFilterButton: {
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  
  clearFilterText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // List Container
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  
  // Card Styles
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  
  siteName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
    marginRight: 10,
  },
  
  editButton: {
    backgroundColor: '#6b7280',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    elevation: 1,
  },
  
  editButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  
  // Stats Container
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 4,
  },
  
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  
  // Center Content
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  
  loadingText: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: '500',
  },
  
  noDataIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  
  noDataText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  
  noDataSubtext: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    maxHeight: '80%',
    elevation: 10,
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  
  modalCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  modalCloseText: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  
  // Filter Type Container
  filterTypeContainer: {
    marginBottom: 20,
  },
  
  filterTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  activeFilterType: {
    backgroundColor: '#eff6ff',
    borderColor: '#667eea',
  },
  
  filterTypeIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  
  activeFilterTypeIcon: {
    fontSize: 20,
  },
  
  filterTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    flex: 1,
  },
  
  activeFilterTypeText: {
    color: '#667eea',
  },
  
  // Filter Input Section
  filterInputSection: {
    marginBottom: 20,
  },
  
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    marginBottom: 12,
  },
  
  // Modal Footer
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
  },
  
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  
  applyButton: {
    flex: 1,
    backgroundColor: '#667eea',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
