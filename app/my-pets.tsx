import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Image, ActivityIndicator, BackHandler } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig'; // <--- CORRIGIDO PARA ../

export default function MyPetsScreen() {
  const [meusPets, setMeusPets] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- TRAVA: VOLTAR PARA O PERFIL ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        router.replace('/(tabs)/profile'); 
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  const voltarParaPerfil = () => {
    router.replace('/(tabs)/profile');
  };

  const buscarMeusPets = async () => {
    setLoading(true);
    const user = auth.currentUser;
    if (!user) return;

    try {
      const q = query(collection(db, "pets"), where("donoId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      
      const lista = [];
      querySnapshot.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() });
      });
      setMeusPets(lista);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { buscarMeusPets(); }, []));

  const renderItem = ({ item }) => (
    <TouchableOpacity 
        style={styles.card}
        onPress={() => router.push({ pathname: "/edit-pet", params: item })}
    >
      <Image source={{ uri: item.img }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name}>{item.nome}</Text>
        <Text style={styles.status}>Toque para editar</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#CCC" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={voltarParaPerfil} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Meus Pets</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#7C3AED" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={meusPets}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <Text style={styles.empty}>Você ainda não cadastrou nenhum pet.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#FFF' },
  backBtn: { marginRight: 15 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 2 },
  image: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  status: { color: '#7C3AED', fontSize: 12 },
  empty: { textAlign: 'center', color: '#999', marginTop: 50, marginHorizontal: 20 }
});