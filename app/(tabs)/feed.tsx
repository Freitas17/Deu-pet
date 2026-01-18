import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet, Text, View, Image, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator, ScrollView, BackHandler, Alert, StatusBar } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location'; 
import { LinearGradient } from 'expo-linear-gradient';

import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  if(!lat1 || !lon1 || !lat2 || !lon2) return null;
  var R = 6371; var dLat = deg2rad(lat2-lat1); var dLon = deg2rad(lon2-lon1); 
  var a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; 
}
function deg2rad(deg) { return deg * (Math.PI/180) }

export default function FeedScreen() {
  const [listaPets, setListaPets] = useState([]); 
  const [loading, setLoading] = useState(true); 
  const [filtroSmart, setFiltroSmart] = useState(""); 
  const [categoria, setCategoria] = useState('todos'); 
  const [userLocation, setUserLocation] = useState(null); 

  // Trava de navegação (Código Correto)
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert('Sair', 'Deseja sair do app?', [{text: 'Não'}, {text: 'Sim', onPress: () => BackHandler.exitApp()}]);
        return true; 
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await Location.getCurrentPositionAsync({});
          setUserLocation(location.coords);
        }
      } catch (e) {}
    })();
  }, []);

  const carregarFeed = async () => {
    setLoading(true);
    const user = auth.currentUser;
    if (!user) { router.replace('/'); return; }

    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      const dadosUsuario = userDoc.data();
      const tipoMoradia = dadosUsuario?.perfil_match?.moradia || 'casa'; 
      
      // TEXTOS LIMPOS (SEM EMOJIS)
      setFiltroSmart(tipoMoradia === 'apto' ? "Ideal para seu Apartamento" : "Explorando todos os pets");

      const querySnapshot = await getDocs(collection(db, "pets"));
      let todosPets = [];
      querySnapshot.forEach((doc) => {
        const petData = doc.data();
        let distancia = null;
        if (userLocation && petData.lat && petData.lng) {
            distancia = getDistanceFromLatLonInKm(userLocation.latitude, userLocation.longitude, petData.lat, petData.lng);
        }
        todosPets.push({ id: doc.id, ...petData, distanciaKm: distancia });
      });

      let petsFiltrados = todosPets.filter(pet => {
        if (tipoMoradia === 'apto' && pet.porte === 'grande') return false;
        if (categoria !== 'todos' && pet.tipo !== categoria) return false;
        return true; 
      });

      petsFiltrados.sort((a, b) => {
        if (a.distanciaKm === null) return 1; if (b.distanciaKm === null) return -1;
        return a.distanciaKm - b.distanciaKm;
      });

      setListaPets(petsFiltrados);
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { carregarFeed(); }, [categoria, userLocation]));

  // Botão de Filtro usando ÍCONES REAIS (Ionicons) em vez de emojis
  const FilterButton = ({ label, value, iconName }) => (
    <TouchableOpacity onPress={() => setCategoria(value)} style={[styles.filterBtn, categoria === value && styles.filterBtnActive]}>
        <Ionicons name={iconName} size={16} color={categoria === value ? "#FFF" : "#374151"} style={{marginRight: 6}} />
        <Text style={[styles.filterText, categoria === value && styles.filterTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const renderPet = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => router.push({ pathname: "/details", params: item })}>
      <Image source={{ uri: item.img || 'https://via.placeholder.com/400' }} style={styles.cardImage} />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.cardOverlay}>
        <View>
            <Text style={styles.petName}>{item.nome}</Text>
            <Text style={styles.petInfo}>{item.idade} • {item.porte}</Text>
            {item.distanciaKm !== null && (
                <View style={styles.distTag}>
                    <Ionicons name="location-sharp" size={10} color="#FFF"/>
                    <Text style={styles.distText}> {item.distanciaKm.toFixed(1)} km</Text>
                </View>
            )}
        </View>
        <View style={styles.actionBtn}>
            <Ionicons name="heart-outline" size={24} color="#FFF" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <View>
            {/* Título sem Emoji */}
            <Text style={styles.welcomeText}>Olá, Humano!</Text>
            <View style={styles.subtitleContainer}>
                <Ionicons name="options-outline" size={14} color="#7C3AED" />
                <Text style={styles.subtitleText}>{filtroSmart}</Text>
            </View>
        </View>
        <TouchableOpacity onPress={carregarFeed} style={styles.refreshBtn}>
            <Ionicons name="notifications-outline" size={24} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 10, paddingHorizontal: 20}}>
            <FilterButton label="Todos" value="todos" iconName="grid-outline" />
            <FilterButton label="Cães" value="cachorro" iconName="paw-outline" />
            <FilterButton label="Gatos" value="gato" iconName="logo-octocat" />
            <FilterButton label="Outros" value="outros" iconName="apps-outline" />
        </ScrollView>
      </View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#7C3AED" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={listaPets}
          renderItem={renderPet}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{alignItems: 'center', marginTop: 50}}>
                <Ionicons name="search-outline" size={40} color="#D1D5DB" />
                <Text style={{color: '#9CA3AF', marginTop: 10}}>Nenhum pet encontrado.</Text>
            </View>
          }
        />
      )}
      
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/register')}>
        <LinearGradient colors={['#7C3AED', '#F43F5E']} style={styles.fabGradient}>
            <Ionicons name="add" size={32} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 10 },
  welcomeText: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  subtitleContainer: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  subtitleText: { fontSize: 13, color: '#7C3AED', fontWeight: '600' },
  refreshBtn: { width: 45, height: 45, borderRadius: 25, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 2 },
  
  filterRow: { height: 50, marginBottom: 10 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 30, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F3F4F6' },
  filterBtnActive: { backgroundColor: '#1F2937', borderColor: '#1F2937' },
  filterText: { fontWeight: '600', color: '#374151', fontSize: 13 },
  filterTextActive: { color: '#FFF' },

  listContent: { padding: 20, paddingBottom: 100 },
  card: { height: 320, borderRadius: 25, marginBottom: 20, overflow: 'hidden', backgroundColor: '#FFF', elevation: 4 },
  cardImage: { width: '100%', height: '100%' },
  cardOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, justifyContent: 'flex-end', padding: 20, paddingBottom: 25, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  
  petName: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  petInfo: { color: '#E5E7EB', fontSize: 14, marginTop: 2 },
  distTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, marginTop: 6, alignSelf: 'flex-start' },
  distText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  
  actionBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  fab: { position: 'absolute', bottom: 30, right: 20, borderRadius: 35, elevation: 8 },
  fabGradient: { width: 70, height: 70, borderRadius: 35, alignItems: 'center', justifyContent: 'center' },
});