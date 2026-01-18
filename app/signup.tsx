import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Firebase
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function SignUpScreen() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Novos Campos
  const [fotoUrl, setFotoUrl] = useState('');
  const [tempo, setTempo] = useState('medio'); // pouco, medio, muito
  
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (email === '' || password === '' || nome === '') {
      Alert.alert("Erro", "Preencha Nome, E-mail e Senha.");
      return;
    }

    setLoading(true);
    try {
      // 1. Cria o Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Salva os dados extras no Banco
      await setDoc(doc(db, "users", user.uid), {
        nome: nome,
        email: email,
        foto: fotoUrl || '', // Salva a foto (ou vazio)
        perfil_match: {
            moradia: 'casa', // Padrão
            tempo_livre: tempo, // Salva o tempo escolhido
            outros_animais: false
        },
        criado_em: new Date()
      });

      Alert.alert("Sucesso!", "Conta criada! Bem-vindo(a).");
      router.replace('/(tabs)/feed'); 
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao criar conta. Verifique os dados.");
    } finally {
      setLoading(false);
    }
  };

  // Botão de Seleção Personalizado
  const OptionButton = ({ label, value, selectedValue, onSelect }) => (
    <TouchableOpacity 
      style={[styles.optionBtn, selectedValue === value && styles.selectedBtn]}
      onPress={() => onSelect(value)}
    >
      <Text style={[styles.optionText, selectedValue === value && styles.selectedText]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color="#7C3AED" />
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>Crie sua conta</Text>
        <Text style={styles.subtitle}>Vamos montar seu perfil.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Seu Nome</Text>
        <TextInput style={styles.input} placeholder="Ex: André Ribeiro" value={nome} onChangeText={setNome} />

        <Text style={styles.label}>Foto de Perfil (Link/URL)</Text>
        <TextInput 
            style={styles.input} 
            placeholder="Cole o link da sua foto aqui" 
            value={fotoUrl} 
            onChangeText={setFotoUrl} 
            autoCapitalize="none"
        />
        {/* Prévia da Foto */}
        {fotoUrl.length > 10 && (
            <View style={{alignItems: 'center', marginBottom: 15}}>
                <Image source={{ uri: fotoUrl }} style={{width: 80, height: 80, borderRadius: 40}} />
            </View>
        )}

        <Text style={styles.label}>Quanto tempo livre você tem?</Text>
        <View style={styles.row}>
          <OptionButton label="Pouco" value="pouco" selectedValue={tempo} onSelect={setTempo} />
          <OptionButton label="Médio" value="medio" selectedValue={tempo} onSelect={setTempo} />
          <OptionButton label="Muito" value="muito" selectedValue={tempo} onSelect={setTempo} />
        </View>

        <Text style={styles.label}>E-mail</Text>
        <TextInput 
            style={styles.input} 
            placeholder="seu@email.com" 
            value={email} 
            onChangeText={setEmail} 
            autoCapitalize="none"
            keyboardType="email-address"
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput 
            style={styles.input} 
            placeholder="Mínimo 6 caracteres" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Finalizar Cadastro</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  backBtn: { marginTop: 40 },
  header: { marginTop: 20, marginBottom: 30 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#7C3AED' },
  subtitle: { fontSize: 18, color: '#6B7280', marginTop: 5 },
  form: { gap: 15, paddingBottom: 50 },
  label: { fontSize: 16, fontWeight: '600', color: '#374151', marginTop: 10 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 15, fontSize: 16 },
  button: { backgroundColor: '#7C3AED', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', gap: 10 },
  optionBtn: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#7C3AED', alignItems: 'center' },
  selectedBtn: { backgroundColor: '#7C3AED' },
  optionText: { color: '#7C3AED', fontWeight: 'bold' },
  selectedText: { color: '#FFF' },
});