// Mock data service to replace SQLite functionality
import { useState, useEffect } from 'react';

// Initial mock data
let mockSites = [
  { id: 1, name: 'Construction Site A', color: '#4CAF50', createdAt: new Date('2023-12-15').toISOString() },
  { id: 2, name: 'Construction Site B', color: '#2196F3', createdAt: new Date('2024-01-10').toISOString() },
];

let mockInventory = [
  { 
    id: 1, 
    siteId: 1, 
    productName: 'Cement', 
    quantity: 50, 
    unit: 'bags', 
    pricePerUnit: 10.5, 
    totalCost: 525 
  },
  { 
    id: 2, 
    siteId: 1, 
    productName: 'Steel Bars', 
    quantity: 100, 
    unit: 'pieces', 
    pricePerUnit: 15, 
    totalCost: 1500 
  },
  { 
    id: 3, 
    siteId: 2, 
    productName: 'Bricks', 
    quantity: 1000, 
    unit: 'pieces', 
    pricePerUnit: 0.5, 
    totalCost: 500 
  },
];

let nextSiteId = 3;
let nextInventoryId = 4;

// Mock data service functions
export const MockDataService = {
  // Site operations
  getAllSites: () => {
    return Promise.resolve([...mockSites]);
  },
  
  addSite: (siteName, color = '#2196F3') => {
    const newSite = { 
      id: nextSiteId++, 
      name: siteName,
      color: color,
      createdAt: new Date().toISOString()
    };
    mockSites.push(newSite);
    return Promise.resolve(newSite);
  },
  
  updateSite: (siteId, updates) => {
    const index = mockSites.findIndex(site => site.id === siteId);
    if (index !== -1) {
      mockSites[index] = { ...mockSites[index], ...updates };
      return Promise.resolve(mockSites[index]);
    }
    return Promise.reject(new Error('Site not found'));
  },
  
  deleteSite: (siteId) => {
    const index = mockSites.findIndex(site => site.id === siteId);
    if (index !== -1) {
      const deletedSite = mockSites.splice(index, 1)[0];
      // Also delete all inventory items for this site
      mockInventory = mockInventory.filter(item => item.siteId !== siteId);
      return Promise.resolve(deletedSite);
    }
    return Promise.reject(new Error('Site not found'));
  },
  
  getSiteById: (id) => {
    const site = mockSites.find(site => site.id === id);
    return Promise.resolve(site || null);
  },
  
  // Inventory operations
  getInventoryBySiteId: (siteId) => {
    const items = mockInventory.filter(item => item.siteId === siteId);
    return Promise.resolve([...items]);
  },
  
  addInventory: (inventoryItem) => {
    const newItem = { 
      ...inventoryItem,
      id: nextInventoryId++,
      totalCost: inventoryItem.quantity * inventoryItem.pricePerUnit
    };
    mockInventory.push(newItem);
    return Promise.resolve(newItem);
  },
  
  updateInventory: (updatedItem) => {
    const index = mockInventory.findIndex(item => item.id === updatedItem.id);
    if (index !== -1) {
      mockInventory[index] = { ...updatedItem };
      return Promise.resolve(mockInventory[index]);
    }
    return Promise.reject(new Error('Inventory item not found'));
  },
  
  deleteInventory: (itemId) => {
    const index = mockInventory.findIndex(item => item.id === itemId);
    if (index !== -1) {
      const deletedItem = mockInventory.splice(index, 1)[0];
      return Promise.resolve(deletedItem);
    }
    return Promise.reject(new Error('Inventory item not found'));
  },
  
  // Site summary with total cost
  getSiteSummary: () => {
    const summary = mockSites.map(site => {
      const siteInventory = mockInventory.filter(item => item.siteId === site.id);
      const totalCost = siteInventory.reduce((sum, item) => sum + item.totalCost, 0);
      const itemCount = siteInventory.length;
      
      return {
        ...site,
        totalCost,
        itemCount
      };
    });
    
    return Promise.resolve(summary);
  }
};

// Custom hook for using mock data
export const useMockData = () => {
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);
  
  return {
    // Site operations
    getAllSites: MockDataService.getAllSites,
    addSite: MockDataService.addSite,
    updateSite: MockDataService.updateSite,
    deleteSite: MockDataService.deleteSite,
    getSiteById: MockDataService.getSiteById,
    
    // Inventory operations
    getInventoryBySiteId: MockDataService.getInventoryBySiteId,
    addInventory: MockDataService.addInventory,
    updateInventory: MockDataService.updateInventory,
    deleteInventory: MockDataService.deleteInventory,
    
    // Site summary
    getSiteSummary: MockDataService.getSiteSummary,
    
    // Loading state
    loading: isLoading
  };
};