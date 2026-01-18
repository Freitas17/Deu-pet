import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Importamos o listener de estado do Firebase
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Estado para controlar a verificação inicial
  const [checkingUser, setCheckingUser] = useState(true);

  // --- VERIFICAÇÃO AUTOMÁTICA DE LOGIN ---
  useEffect(() => {
    // O Firebase dispara isso automaticamente ao abrir o app
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Se já tem usuário, manda pro Feed direto!
        if (router.canDismiss()) router.dismissAll();
        router.replace("/(tabs)/feed");
      } else {
        // Se não tem, para de carregar e mostra a tela de login
        setCheckingUser(false);
      }
    });

    return () => unsubscribe(); // Limpa a memória ao sair
  }, []);
  // ---------------------------------------

  const handleLogin = async () => {
    if (email === "" || password === "") {
      Alert.alert("Erro", "Preencha e-mail e senha.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // O useEffect acima vai perceber o login e redirecionar automaticamente
    } catch (error) {
      Alert.alert("Login Falhou", "Verifique seus dados.");
      setLoading(false);
    }
  };

  // Se estiver verificando o login salvo, mostra apenas o logo carregando
  if (checkingUser) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#7C3AED",
        }}
      >
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="light" />

      <LinearGradient
        colors={["#7C3AED", "#F43F5E"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Image
                source={require("../assets/logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.appName}>Deu Pet!</Text>
            <Text style={styles.tagline}>Seu novo melhor amigo está aqui.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.loginTitle}>Bem-vindo de volta!</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#9CA3AF"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Seu E-mail"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#9CA3AF"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Sua Senha"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => router.push("/recovery")}
            >
              <Text style={styles.forgotText}>Esqueceu a senha?</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleLogin} disabled={loading}>
              <LinearGradient
                colors={["#7C3AED", "#6D28D9"]}
                style={styles.primaryButton}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>ENTRAR</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.orText}>ou</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity
              onPress={() => router.push("/signup")}
              style={styles.outlineBtn}
            >
              <Text style={styles.outlineText}>Criar nova conta</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  background: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 20 },

  header: { alignItems: "center", marginBottom: 30, marginTop: 40 },
  logoCircle: {
    width: 100,
    height: 100,
    backgroundColor: "#FFF",
    borderRadius: 50,
    padding: 10,
    elevation: 10,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: { width: 70, height: 70 },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
    letterSpacing: 1,
  },
  tagline: { color: "#E5E7EB", fontSize: 16, marginTop: 5 },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 30,
    padding: 25,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 20,
    textAlign: "center",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 55,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: "#374151" },

  forgotBtn: { alignSelf: "flex-end", marginBottom: 25 },
  forgotText: { color: "#7C3AED", fontWeight: "600" },

  primaryButton: {
    height: 55,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    elevation: 5,
  },
  primaryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  divider: { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: "#E5E7EB" },
  orText: { marginHorizontal: 10, color: "#9CA3AF" },

  outlineBtn: {
    height: 55,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  outlineText: { color: "#4B5563", fontSize: 16, fontWeight: "bold" },
});
