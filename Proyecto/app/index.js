import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../theme';
import { getUsuario } from '../db';

// ───── Pantalla de carga inicial ─────
// Para poner tu logo: reemplaza el archivo  assets/logo.png  (mismo nombre)
// o cambia la ruta en la línea de abajo.
const LOGO = require('../assets/logo.png');
const DURACION_MS = 2500; // tiempo que se muestra la pantalla de carga

export default function Index() {
  const router = useRouter();
  const opacidad = useRef(new Animated.Value(0)).current;
  const escala = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacidad, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(escala, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      const user = getUsuario();
      if (!user) {
        router.replace('/IniciarSesion');
      } else if (user.rol === 'Administrador') {
        router.replace('/PanelAdmin');
      } else {
        router.replace('/Inicio');
      }
    }, DURACION_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Animated.View style={{ alignItems: 'center', opacity: opacidad, transform: [{ scale: escala }] }}>
        <Image source={LOGO} style={{ width: 160, height: 160 }} resizeMode="contain" />
        <Text style={{ color: colors.textWhite, fontSize: 26, fontWeight: 'bold', marginTop: 20 }}>
          Banco de Tiempo y Talento
        </Text>
        <Text style={{ color: colors.textMuted, marginTop: 6 }}>Intercambia tiempo, comparte talento</Text>
      </Animated.View>
      <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
    </View>
  );
}
