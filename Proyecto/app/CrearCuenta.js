import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Field, Btn } from '../components';
import { q, run, hoy } from '../db';

export default function CrearCuenta() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');

  async function crear() {
    const correoLimpio = correo.trim().toLowerCase();

    if (!nombre.trim() || !correoLimpio || !pass) {
      Alert.alert('Faltan datos', 'Llena nombre, correo y contraseña.');
      return;
    }

    if (pass !== pass2) {
      Alert.alert('Contraseñas distintas', 'Las contraseñas deben coincidir.');
      return;
    }

    const existe = await q('SELECT id_usuario FROM usuarios WHERE correo = ?', [correoLimpio]);
    if (existe.length > 0) {
      Alert.alert('Correo repetido', 'Ya existe una cuenta con ese correo.');
      return;
    }

    const res = await run(
      'INSERT INTO usuarios (nombre, correo, contrasena, telefono, fecha_registro) VALUES (?, ?, ?, ?, ?)',
      [nombre.trim(), correoLimpio, pass, telefono.trim(), hoy()]
    );

    if (res && res.lastInsertRowId) {
      await run(
        'INSERT INTO creditos (id_usuario, tipo, cantidad, fecha) VALUES (?, ?, ?, ?)',
        [res.lastInsertRowId, 'Bono', 2, hoy()]
      );
    }

    Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión. Recibiste 2 horas de bienvenida.');
    router.replace('/IniciarSesion');
  }

  return (
    <Screen>
      <Header title="Crear cuenta" />
      <Body>
        <Field label="Nombre completo" value={nombre} onChangeText={setNombre} />
        <Field label="Teléfono" keyboardType="phone-pad" value={telefono} onChangeText={setTelefono} />
        <Field label="Correo" keyboardType="email-address" autoCapitalize="none" value={correo} onChangeText={setCorreo} />
        <Field label="Contraseña" secureTextEntry value={pass} onChangeText={setPass} />
        <Field label="Confirmar contraseña" secureTextEntry value={pass2} onChangeText={setPass2} />
        <View style={{ marginTop: 25, flexDirection: 'row', gap: 10 }}>
          <Btn kind="ghost" label="Volver" onPress={() => router.replace('/IniciarSesion')} />
          <Btn label="Crear cuenta" onPress={crear} />
        </View>
      </Body>
    </Screen>
  );
}
