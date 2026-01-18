import React, { useCallback } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Linking, Alert, BackHandler } from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; 

export default function DetailsScreen() {
  const pet = useLocalSearchParams();

  // --- TRAVA DE NAVEGAÇÃO: FORÇAR VOLTA PARA O FEED ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        router.replace('/(tabs)/feed'); // Garante que volta pro Feed
        return true;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );
  
  // Função visual para voltar
  const voltarParaFeed = () => {
    router.replace('/(tabs)/feed');
  };
  // ----------------------------------------------------

  const abrirWhatsApp = () => {
    let numero = pet.whatsapp;

    if (!numero) {
        Alert.alert("Ops", "Este pet não tem um WhatsApp cadastrado.");
        return;
    }

    numero = numero.replace(/\D/g, ''); 
    if (numero.length <= 11) {
        numero = "55" + numero;
    }

    const mensagem = `Olá! Vi o ${pet.nome} no app Deu Pet e tenho interesse em adotá-lo.`;
    const url = `whatsapp://send?phone=${numero}&text=${mensagem}`;
    
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://wa.me/${numero}?text=${mensagem}`);
    });
  };

  return (
    <View style={styles.container}>
      {/* Botão Voltar atualizado */}
      <TouchableOpacity style={styles.backButton} onPress={voltarParaFeed}>
        <Ionicons name="arrow-back" size={24} color="#FFF" />
      </TouchableOpacity>

      <ScrollView>
        <Image source={{ uri: pet.img }} style={styles.image} />

        <View style={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.name}>{pet.nome}</Text>
              <Text style={styles.details}>{pet.idade} • {pet.tipo}</Text>
            </View>
            <View style={styles.compatibilityBadge}>
              <Text style={styles.compatibilityText}>Disponível</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Sobre</Text>
          <Text style={styles.description}>
            {pet.descricao || "Sem descrição informada."}
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Porte</Text>
              <Text style={styles.infoValue}>{pet.porte}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Energia</Text>
              <Text style={styles.infoValue}>{pet.energia}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Contato</Text>
              <Text style={styles.infoValue}>WhatsApp</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.whatsappButton} onPress={abrirWhatsApp}>
          <Ionicons name="logo-whatsapp" size={24} color="#FFF" style={{marginRight: 10}} />
          <Text style={styles.buttonText}>Quero Adotar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.5)', padding: 8, borderRadius: 20 },
  image: { width: '100%', height: 400, resizeMode: 'cover' },
  content: { flex: 1, padding: 24, backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  name: { fontSize: 28, fontWeight: 'bold', color: '#1F2937', textTransform: 'capitalize' },
  details: { fontSize: 16, color: '#6B7280', marginTop: 4, textTransform: 'capitalize' },
  compatibilityBadge: { backgroundColor: '#DEF7EC', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  compatibilityText: { color: '#03543F', fontWeight: 'bold' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 10 },
  description: { fontSize: 16, color: '#6B7280', lineHeight: 24, marginBottom: 24 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 80 },
  infoItem: { backgroundColor: '#F9FAFB', padding: 16, borderRadius: 12, alignItems: 'center', width: '30%' },
  infoLabel: { color: '#9CA3AF', fontSize: 12, marginBottom: 4 },
  infoValue: { color: '#1F2937', fontWeight: 'bold', fontSize: 16, textTransform: 'capitalize' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  whatsappButton: { backgroundColor: '#25D366', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 16 },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});