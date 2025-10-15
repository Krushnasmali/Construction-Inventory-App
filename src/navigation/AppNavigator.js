import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Import screens
import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import AddSiteScreen from '../screens/AddSiteScreen';
import AddInventoryScreen from '../screens/AddInventoryScreen';
import SiteDetailsScreen from '../screens/SiteDetailsScreen';
import EditSiteScreen from '../screens/EditSiteScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash">
        <Stack.Screen 
          name="Splash" 
          component={SplashScreen} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Construction Inventory Manager' }}
        />
        <Stack.Screen 
          name="AddSite" 
          component={AddSiteScreen} 
          options={{ title: 'Add New Site' }}
        />
        <Stack.Screen 
          name="AddInventory" 
          component={AddInventoryScreen} 
          options={{ title: 'Add Inventory' }}
        />
        <Stack.Screen 
          name="SiteDetails" 
          component={SiteDetailsScreen} 
          options={({ route }) => ({ title: route.params.siteName })}
        />
        <Stack.Screen 
          name="EditSite" 
          component={EditSiteScreen} 
          options={{ title: 'Edit Site' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;