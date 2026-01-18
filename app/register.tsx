import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, BackHandler } from 'react-native';
import { router, useFocusEffect, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig'; 

export default function RegisterPetScreen() {
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [descricao, setDescricao] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  
  const [tipo, setTipo] = useState('cachorro'); 
  const [porte, setPorte] = useState('medio');
  const [energia, setEnergia] = useState('media');
  
  const [location, setLocation] = useState(null); 
  const [loading, setLoading] = useState(false);

  // --- CORREÇÃO DEFINITIVA DA TRAVA DE NAVEGAÇÃO ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => { 
        router.replace('/(tabs)/feed'); 
        return true; 
      };

      // 1. Cria a assinatura do evento
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      
      // 2. Remove usando a assinatura (Isso resolve o erro vermelho)
      return () => subscription.remove();
    }, [])
  );
  // ------------------------------------------------

  // PEGAR LOCALIZAÇÃO AO ABRIR A TELA
  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          // Se negar, apenas segue sem localização
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setLocation(location.coords);
      } catch (e) {
        console.log("Erro ao pegar localização:", e);
      }
    })();
  }, []);

  const voltarParaFeed = () => {
    if (router.canDismiss()) { router.dismissAll(); }
    router.replace('/(tabs)/feed');
  };

  const cadastrarPet = async () => {
    if (nome === '' || whatsapp === '') {
      Alert.alert("Atenção", "Nome e WhatsApp são obrigatórios.");
      return;
    }
    setLoading(true);
    try {
      const user = auth.currentUser; 
      const imagemFinal = fotoUrl.trim() === '' 
        ? 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=500&q=60' 
        : fotoUrl;

      const novoPet = {
        nome, idade, descricao, whatsapp,
        img: imagemFinal,
        tipo, porte, energia,
        donoId: user ? user.uid : 'anonimo',
        data_cadastro: new Date(),
        // SALVA LATITUDE E LONGITUDE
        lat: location ? location.latitude : null,
        lng: location ? location.longitude : null,
      };

      await addDoc(collection(db, "pets"), novoPet);
      Alert.alert("Sucesso!", "Pet cadastrado!");
      router.replace('/(tabs)/feed'); 
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao cadastrar.");
    } finally {
      setLoading(false);
    }
  };

  const OptionButton = ({ label, value, selectedValue, onSelect, icon }) => {
    const isSelected = selectedValue === value;
    return (
      <TouchableOpacity 
        style={[styles.optionBtn, isSelected && styles.selectedBtn]}
        onPress={() => onSelect(value)}
      >
        {icon && <Ionicons name={icon} size={20} color={isSelected ? '#FFF' : '#6B7280'} style={{marginBottom: 4}} />}
        <Text style={[styles.optionText, isSelected && styles.selectedText]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ gestureEnabled: false, headerShown: false }} /> 
      <View style={styles.header}>
        <TouchableOpacity onPress={voltarParaFeed} style={styles.backBtn}>
          <Ionicons name="close" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Novo Pet</Text>
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        {!location && (
            <Text style={{color: '#F43F5E', marginBottom: 10, fontSize: 12, textAlign: 'center'}}>
                📍 Ative o GPS para salvar a localização
            </Text>
        )}

        <Text style={styles.sectionLabel}>Categoria</Text>
        <View style={styles.row}>
          <OptionButton label="Cão" value="cachorro" selectedValue={tipo} onSelect={setTipo} icon="paw" />
          <OptionButton label="Gato" value="gato" selectedValue={tipo} onSelect={setTipo} icon="logo-octocat" />
          <OptionButton label="Outro" value="outros" selectedValue={tipo} onSelect={setTipo} icon="apps" />
        </View>

        <Text style={styles.inputLabel}>Dados Básicos</Text>
        <TextInput style={styles.input} placeholder="Nome do Pet" value={nome} onChangeText={setNome} />
        <TextInput style={styles.input} placeholder="WhatsApp (com DDD)" value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Idade (ex: 2 anos)" value={idade} onChangeText={setIdade} />

        <Text style={styles.inputLabel}>Foto</Text>
        <TextInput style={styles.input} placeholder="Link da imagem (URL)" value={fotoUrl} onChangeText={setFotoUrl} autoCapitalize="none" />
        
        <Text style={styles.inputLabel}>Detalhes</Text>
        <TextInput style={[styles.input, styles.textArea]} placeholder="Conte a história dele..." value={descricao} onChangeText={setDescricao} multiline numberOfLines={4} textAlignVertical="top" />

        <Text style={styles.sectionLabel}>Porte</Text>
        <View style={styles.row}>
          <OptionButton label="Pequeno" value="pequeno" selectedValue={porte} onSelect={setPorte} />
          <OptionButton label="Médio" value="medio" selectedValue={porte} onSelect={setPorte} />
          <OptionButton label="Grande" value="grande" selectedValue={porte} onSelect={setPorte} />
        </View>

        <Text style={styles.sectionLabel}>Nível de Energia</Text>
        <View style={styles.row}>
          <OptionButton label="Calmo" value="baixa" selectedValue={energia} onSelect={setEnergia} />
          <OptionButton label="Moderado" value="media" selectedValue={energia} onSelect={setEnergia} />
          <OptionButton label="Ativo" value="alta" selectedValue={energia} onSelect={setEnergia} />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={cadastrarPet} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>Publicar Pet</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  backBtn: { marginRight: 15, padding: 5 },
  title: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  form: { padding: 20, paddingBottom: 60 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10, marginTop: 15, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: '#4B5563', marginBottom: 8, marginTop: 15 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontSize: 16, color: '#1F2937', marginBottom: 5 },
  textArea: { height: 100 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 5 },
  optionBtn: { flex: 1, paddingVertical: 15, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  selectedBtn: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  optionText: { color: '#6B7280', fontWeight: '600', fontSize: 14 },
  selectedText: { color: '#FFF' },
  submitBtn: { backgroundColor: '#10B981', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 40, shadowColor: '#10B981', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, elevation: 4 },
  submitText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});