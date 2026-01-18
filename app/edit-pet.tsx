import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, BackHandler } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // <--- CORRIGIDO PARA ../

export default function EditPetScreen() {
  const params = useLocalSearchParams();
  
  const [nome, setNome] = useState(params.nome);
  const [idade, setIdade] = useState(params.idade);
  const [descricao, setDescricao] = useState(params.descricao);
  const [fotoUrl, setFotoUrl] = useState(params.img);
  const [whatsapp, setWhatsapp] = useState(params.whatsapp);
  const [porte, setPorte] = useState(params.porte);
  
  const [loading, setLoading] = useState(false);

  // --- TRAVA: VOLTAR PARA 'MEUS PETS' ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        router.replace('/my-pets'); 
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  const voltarParaLista = () => {
    router.replace('/my-pets');
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, "pets", params.id);
      
      await updateDoc(docRef, {
        nome, idade, descricao, whatsapp, porte,
        img: fotoUrl
      });

      Alert.alert("Sucesso", "Dados atualizados!");
      router.replace('/my-pets'); 
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível atualizar.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
        "Excluir Pet",
        "Tem certeza? Essa ação não pode ser desfeita.",
        [
            { text: "Cancelar", style: "cancel" },
            { 
                text: "Excluir", 
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteDoc(doc(db, "pets", params.id));
                        Alert.alert("Excluído", "Pet removido da adoção.");
                        router.replace('/my-pets');
                    } catch (error) {
                        Alert.alert("Erro ao excluir.");
                    }
                }
            }
        ]
    );
  };

  const OptionButton = ({ label, value, selectedValue, onSelect }) => (
    <TouchableOpacity 
      style={[styles.optionBtn, selectedValue === value && styles.selectedBtn]}
      onPress={() => onSelect(value)}
    >
      <Text style={[styles.optionText, selectedValue === value && styles.selectedText]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={voltarParaLista} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Editar Pet</Text>
        <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.label}>Nome</Text>
        <TextInput style={styles.input} value={nome} onChangeText={setNome} />

        <Text style={styles.label}>Foto (Link)</Text>
        <TextInput style={styles.input} value={fotoUrl} onChangeText={setFotoUrl} autoCapitalize="none" />

        <Text style={styles.label}>Idade</Text>
        <TextInput style={styles.input} value={idade} onChangeText={setIdade} />

        <Text style={styles.label}>WhatsApp</Text>
        <TextInput style={styles.input} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />

        <Text style={styles.label}>Descrição</Text>
        <TextInput style={[styles.input, styles.textArea]} value={descricao} onChangeText={setDescricao} multiline />

        <Text style={styles.label}>Porte</Text>
        <View style={styles.row}>
          <OptionButton label="Pequeno" value="pequeno" selectedValue={porte} onSelect={setPorte} />
          <OptionButton label="Médio" value="medio" selectedValue={porte} onSelect={setPorte} />
          <OptionButton label="Grande" value="grande" selectedValue={porte} onSelect={setPorte} />
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF"/> : <Text style={styles.saveText}>Salvar Alterações</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#FFF' },
  backBtn: { marginRight: 10 },
  title: { fontSize: 20, fontWeight: 'bold' },
  form: { padding: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 15, color: '#374151' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12 },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10 },
  optionBtn: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#7C3AED', alignItems: 'center' },
  selectedBtn: { backgroundColor: '#7C3AED' },
  optionText: { color: '#7C3AED', fontWeight: 'bold' },
  selectedText: { color: '#FFF' },
  saveBtn: { backgroundColor: '#10B981', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 30 },
  saveText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});