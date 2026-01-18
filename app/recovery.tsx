import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Função do Firebase para resetar senha
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function PasswordRecoveryScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRecovery = async () => {
    if (email === '') {
      Alert.alert("Erro", "Por favor, digite seu e-mail.");
      return;
    }

    setLoading(true);
    try {
      // O Firebase envia um e-mail automático com link de redefinição
      await sendPasswordResetEmail(auth, email);
      
      Alert.alert(
        "E-mail Enviado! 📧", 
        "Verifique sua caixa de entrada (e o spam) para criar uma nova senha.",
        [
            { text: "Voltar ao Login", onPress: () => router.back() }
        ]
      );
    } catch (error) {
      console.error(error);
      if (error.code === 'auth/user-not-found') {
        Alert.alert("Erro", "E-mail não encontrado no sistema.");
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert("Erro", "Formato de e-mail inválido.");
      } else {
        Alert.alert("Erro", "Não foi possível enviar o e-mail.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color="#7C3AED" />
      </TouchableOpacity>

      <View style={styles.header}>
        <Ionicons name="lock-open" size={60} color="#7C3AED" style={{marginBottom: 10}} />
        <Text style={styles.title}>Recuperar Senha</Text>
        <Text style={styles.subtitle}>
            Digite seu e-mail cadastrado e enviaremos um link para você redefinir sua senha.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>E-mail cadastrado</Text>
        <TextInput 
            style={styles.input} 
            placeholder="ex: nome@email.com" 
            value={email} 
            onChangeText={setEmail} 
            autoCapitalize="none"
            keyboardType="email-address"
        />

        <TouchableOpacity style={styles.button} onPress={handleRecovery} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>Enviar Link de Recuperação</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', padding: 20 },
  backBtn: { marginTop: 40 },
  header: { marginTop: 40, marginBottom: 40, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1F2937' },
  subtitle: { fontSize: 16, color: '#6B7280', marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
  form: { gap: 15 },
  label: { fontSize: 16, fontWeight: '600', color: '#374151' },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 15, fontSize: 16 },
  button: { backgroundColor: '#7C3AED', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});