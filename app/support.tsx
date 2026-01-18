import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback } from "react";
import {
  BackHandler,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function SupportScreen() {
  // --- TRAVA DE NAVEGAÇÃO (BOTÃO FÍSICO/GESTO) ---
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Força a volta para o Perfil
        router.replace("/(tabs)/profile");
        return true;
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );
      return () => subscription.remove();
    }, [])
  );
  // ------------------------------------------------

  const FAQItem = ({ question, answer }) => (
    <View style={styles.faqItem}>
      <Text style={styles.question}>{question}</Text>
      <Text style={styles.answer}>{answer}</Text>
    </View>
  );

  const contactSupport = () => {
    // Abre o app de email já com o destinatário e assunto preenchidos
    const email = "suporte.deupet@gmail.com"; // Coloque o email que você criou
    const subject = encodeURIComponent("Ajuda com o App Deu Pet");
    const body = encodeURIComponent("Olá, estou tendo um problema com...");

    Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Botão da seta forçando ir para o Perfil */}
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)/profile")}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Ajuda e Suporte</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Perguntas Frequentes</Text>

          <FAQItem
            question="Como adoto um pet?"
            answer="Basta clicar no pet desejado no Feed e tocar no botão 'Quero Adotar' para falar com o dono no WhatsApp."
          />
          <FAQItem
            question="Como cadastro um animal?"
            answer="Toque no botão '+' na tela inicial ou vá em Perfil > Meus Pets Cadastrados."
          />
          <FAQItem
            question="O aplicativo é gratuito?"
            answer="Sim! O Deu Pet é um projeto 100% gratuito para conectar animais a novos lares."
          />
        </View>

        <View style={styles.contactBox}>
          <Ionicons
            name="headset"
            size={40}
            color="#7C3AED"
            style={{ marginBottom: 10 }}
          />
          <Text style={styles.contactTitle}>Ainda precisa de ajuda?</Text>
          <Text style={styles.contactText}>
            Nossa equipe está pronta para te atender.
          </Text>

          <TouchableOpacity style={styles.contactBtn} onPress={contactSupport}>
            <Text style={styles.contactBtnText}>Enviar E-mail</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#FFF",
  },
  backBtn: { marginRight: 15 },
  title: { fontSize: 20, fontWeight: "bold", color: "#1F2937" },
  content: { padding: 20 },

  section: { marginBottom: 30 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 15,
  },

  faqItem: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  question: { fontWeight: "700", color: "#374151", marginBottom: 5 },
  answer: { color: "#6B7280", lineHeight: 20 },

  contactBox: {
    backgroundColor: "#EDE9FE",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#5B21B6",
    marginBottom: 5,
  },
  contactText: { color: "#7C3AED", marginBottom: 20, textAlign: "center" },

  contactBtn: {
    backgroundColor: "#7C3AED",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
  },
  contactBtnText: { color: "#FFF", fontWeight: "bold" },
});
