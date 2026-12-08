import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Body, Field, Btn, M } from '../components';
import { colors } from '../theme';
import { q, setUsuario } from '../db';

export default function IniciarSesion() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [pass, setPass] = useState('');

  async function login() {
    const correoLimpio = correo.trim().toLowerCase();
    if (!correoLimpio || !pass) {
      Alert.alert('Faltan datos', 'Escribe tu correo y contraseña.');
      return;
    }

    const resultados = await q(
      'SELECT * FROM usuarios WHERE correo = ? AND contrasena = ?',
      [correoLimpio, pass]
    );

    if (resultados.length === 0) {
      Alert.alert('Datos incorrectos', 'Revisa tu correo y contraseña.');
      return;
    }

    if (resultados[0].estatus !== 'Activo') {
      Alert.alert('Cuenta suspendida', 'Comunícate con el administrador.');
      return;
    }

    setUsuario(resultados[0]);
    if (resultados[0].rol === 'Administrador') {
      router.replace('/PanelAdmin');
    } else {
      router.replace('/Inicio');
    }
  }

  return (
    <Screen>
      <Body>
        <View style={{ alignItems: 'center', marginTop: 50, marginBottom: 25 }}>
          <Text style={{ color: colors.textWhite, fontSize: 30, fontWeight: 'bold' }}>TC</Text>
          <Text style={{ color: colors.textMuted }}>Banco de Tiempo y Talento</Text>
        </View>
        <Text style={{ color: colors.textWhite, fontSize: 20 }}>Bienvenido</Text>
        <Field label="Correo" keyboardType="email-address" autoCapitalize="none" value={correo} onChangeText={setCorreo} />
        <Field label="Contraseña" secureTextEntry value={pass} onChangeText={setPass} />
        <View style={{ marginTop: 25, flexDirection: 'row' }}>
          <Btn label="Iniciar sesión" onPress={login} />
        </View>
        <View style={{ marginTop: 12, flexDirection: 'row' }}>
          <Btn kind="ghost" label="Crear cuenta" onPress={() => router.push('/CrearCuenta')} />
        </View>
        <M style={{ marginTop: 20 }}>Ingresa con tu correo y contraseña registrados.</M>
      </Body>
    </Screen>
  );
}
