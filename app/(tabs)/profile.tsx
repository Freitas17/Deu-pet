import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import React, { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);

  const fetchUserData = async () => {
    const user = auth.currentUser;
    if (user) {
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert("Sair", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await signOut(auth);
          router.replace("/");
        },
      },
    ]);
  };

  const MenuOption = ({ label, icon, onPress, color = "#374151" }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View
        style={[
          styles.iconBox,
          { backgroundColor: color === "#EF4444" ? "#FEE2E2" : "#F3F4F6" },
        ]}
      >
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.menuText, { color }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header com Degradê */}
      <LinearGradient colors={["#7C3AED", "#6D28D9"]} style={styles.header}>
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {userData?.nome ? userData.nome.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <View>
            <Text style={styles.userName}>{userData?.nome || "Usuário"}</Text>
            <Text style={styles.userEmail}>{auth.currentUser?.email}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Cartão de Informações */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Minha Conta</Text>

          <View style={styles.infoRow}>
            <View>
              <Text style={styles.label}>Moradia Atual</Text>
              <Text style={styles.value}>
                {userData?.perfil_match?.moradia === "apto"
                  ? "Apartamento"
                  : "Casa com Quintal"}
              </Text>
            </View>
            <Ionicons
              name={
                userData?.perfil_match?.moradia === "apto" ? "business" : "home"
              }
              size={24}
              color="#7C3AED"
            />
          </View>

          <View style={styles.divider} />

          <MenuOption
            label="Meus Pets Cadastrados"
            icon="paw"
            onPress={() => router.push("/my-pets")}
          />
        </View>

        {/* Cartão de Ações */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Configurações</Text>
          {/* Linkando para a tela edit-profile */}
          <MenuOption
            label="Editar Perfil"
            icon="person"
            onPress={() => router.push("/edit-profile")}
          />

          {/* Linkando para a tela support */}
          <MenuOption
            label="Ajuda e Suporte"
            icon="help-circle"
            onPress={() => router.push("/support")}
          />
          <View style={styles.divider} />
          <MenuOption
            label="Sair do Aplicativo"
            icon="log-out"
            onPress={handleLogout}
            color="#EF4444"
          />
        </View>

        <Text style={styles.versionText}>Versão 1.0.2</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },

  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileInfo: { flexDirection: "row", alignItems: "center", gap: 15 },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 24, fontWeight: "bold", color: "#7C3AED" },
  userName: { fontSize: 22, fontWeight: "bold", color: "#FFF" },
  userEmail: { fontSize: 14, color: "rgba(255,255,255,0.8)" },

  content: { padding: 20, marginTop: -20 },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#9CA3AF",
    marginBottom: 15,
    textTransform: "uppercase",
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  label: { fontSize: 12, color: "#6B7280" },
  value: { fontSize: 16, fontWeight: "600", color: "#1F2937" },

  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  menuText: { flex: 1, fontSize: 16, fontWeight: "500" },

  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 10 },
  versionText: {
    textAlign: "center",
    color: "#D1D5DB",
    fontSize: 12,
    marginBottom: 20,
  },
});
