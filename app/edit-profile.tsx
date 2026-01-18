import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, BackHandler } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig'; 

export default function EditProfileScreen() {
  const [nome, setNome] = useState('');
  const [moradia, setMoradia] = useState('casa');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // --- TRAVA DE NAVEGAÇÃO (BOTÃO FÍSICO/GESTO) ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Ao clicar no botão voltar do celular, força ir para o Perfil
        router.replace('/(tabs)/profile');
        return true; // Impede o comportamento padrão
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );
  // ------------------------------------------------

  // Buscar dados atuais
  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (user) {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setNome(data.nome || '');
          setMoradia(data.perfil_match?.moradia || 'casa');
        }
      }
      setFetching(false);
    };
    fetchUser();
  }, []);

  const handleSave = async () => {
    if (nome.trim() === '') {
      Alert.alert("Erro", "O nome não pode ficar vazio.");
      return;
    }
    setLoading(true);
    try {
      const user = auth.currentUser;
      const userRef = doc(db, "users", user.uid);
      
      await updateDoc(userRef, {
        nome: nome,
        "perfil_match.moradia": moradia 
      });

      Alert.alert("Sucesso", "Perfil atualizado!", [
        { 
          text: "OK", 
          onPress: () => router.replace('/(tabs)/profile') 
        }
      ]);
      
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar.");
    } finally {
      setLoading(false);
    }
  };

  const OptionButton = ({ label, value, icon }) => (
    <TouchableOpacity 
      style={[styles.optionBtn, moradia === value && styles.selectedBtn]}
      onPress={() => setMoradia(value)}
    >
      <Ionicons name={icon} size={24} color={moradia === value ? '#FFF' : '#374151'} />
      <Text style={[styles.optionText, moradia === value && styles.selectedText]}>{label}</Text>
      {moradia === value && <View style={styles.checkIcon}><Ionicons name="checkmark" size={12} color="#7C3AED"/></View>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Botão voltar da tela (Seta) */}
        <TouchableOpacity onPress={() => router.replace('/(tabs)/profile')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Editar Perfil</Text>
      </View>

      {fetching ? (
        <ActivityIndicator size="large" color="#7C3AED" style={{marginTop: 50}} />
      ) : (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.label}>Seu Nome</Text>
          <TextInput 
            style={styles.input} 
            value={nome} 
            onChangeText={setNome} 
            placeholder="Como quer ser chamado?"
          />

          <Text style={styles.label}>Onde você mora?</Text>
          <Text style={styles.helperText}>Isso ajuda a recomendar pets ideais para seu espaço.</Text>
          
          <View style={styles.row}>
            <OptionButton label="Casa / Quintal" value="casa" icon="home-outline" />
            <OptionButton label="Apartamento" value="apto" icon="business-outline" />
          </View>

          <TouchableOpacity onPress={handleSave} disabled={loading} style={{marginTop: 30}}>
            <LinearGradient colors={['#7C3AED', '#6D28D9']} style={styles.saveBtn}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Salvar Alterações</Text>}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#FFF' },
  backBtn: { marginRight: 15 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  form: { padding: 20 },
  label: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 8, marginTop: 15 },
  helperText: { fontSize: 13, color: '#6B7280', marginBottom: 15 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 15, fontSize: 16, color: '#1F2937' },
  row: { flexDirection: 'row', gap: 15 },
  optionBtn: { flex: 1, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  selectedBtn: { backgroundColor: '#1F2937', borderColor: '#1F2937' },
  optionText: { marginTop: 8, fontWeight: '600', color: '#374151' },
  selectedText: { color: '#FFF' },
  checkIcon: { position: 'absolute', top: 10, right: 10, backgroundColor: '#FFF', width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#7C3AED', shadowOpacity: 0.3, shadowOffset: {width:0, height:4}, elevation: 5 },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});