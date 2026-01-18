import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#7C3AED', // Roxo quando selecionado
        tabBarInactiveTintColor: '#9CA3AF', // Cinza quando inativo
        headerShown: false, // Removemos o cabeçalho padrão feio
        tabBarStyle: {
            paddingBottom: 5,
            height: 60,
        }
      }}>
      
      {/* 1. Escondemos a tela de Login do menu (Index) */}
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Isso faz o botão sumir do menu
          tabBarStyle: { display: 'none' }, // Isso esconde a barra na tela de login
        }}
      />

      {/* 2. Aba FEED */}
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'paw' : 'paw-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* 3. Aba PERFIL */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Meu Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}