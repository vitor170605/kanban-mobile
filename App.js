import 'react-native-reanimated';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { initDB } from './src/database/db';

import KanbanScreen from './src/screens/KanbanScreen';
import ClienteDetalheScreen from './src/screens/ClienteDetalheScreen';
import ClienteFormScreen from './src/screens/ClienteFormScreen';
import TarefasScreen from './src/screens/TarefasScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function KanbanStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="KanbanBoard" component={KanbanScreen} />
      <Stack.Screen name="ClienteDetalhe" component={ClienteDetalheScreen} />
      <Stack.Screen name="ClienteForm" component={ClienteFormScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    initDB();
  }, []);

  const webContainer = Platform.OS === 'web' ? {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    flex: 1,
  } : { flex: 1 };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#070E1A' }}>
      <StatusBar style="light" />
      <View style={webContainer}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: '#0F172A',
              borderTopColor: '#1E293B',
              borderTopWidth: 1,
              height: 60,
              paddingBottom: 8,
            },
            tabBarActiveTintColor: '#6366F1',
            tabBarInactiveTintColor: '#475569',
            tabBarIcon: ({ focused, color, size }) => {
              const icons = {
                Kanban: focused ? 'grid' : 'grid-outline',
                Tarefas: focused ? 'checkbox' : 'checkbox-outline',
              };
              return <Ionicons name={icons[route.name]} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Kanban" component={KanbanStack}
            options={{ tabBarLabel: 'Board' }} />
          <Tab.Screen name="Tarefas" component={TarefasScreen} />
        </Tab.Navigator>
      </NavigationContainer>
      </View>
    </GestureHandlerRootView>
  );
}
