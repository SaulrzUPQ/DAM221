import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Row, Btn, Field, Chips, M, Cargando } from '../components';
import { q, run, useData, hoy, getUsuario } from '../db';

export default function ReportarQueja() {
  const router = useRouter();
  const user = getUsuario();
  const [quien, setQuien] = useState(null);
  const [motivo, setMotivo] = useState('');

  const [usuarios] = useData(async () => {
    if (!user) return null;
    return q(
      'SELECT id_usuario, nombre FROM usuarios WHERE id_usuario <> ? AND rol = ?',
      [user.id_usuario, 'Usuario']
    );
  }, [user ? user.id_usuario : null]);

  if (!user) return null;
  if (!usuarios) return <Cargando title="Reportar queja" />;

  async function enviar() {
    if (!quien || !motivo.trim()) {
      Alert.alert('Faltan datos', 'Elige a quién reportas y cuenta qué pasó.');
      return;
    }

    await run(
      'INSERT INTO reportes (id_reportante, id_usuario_reportado, motivo, fecha) VALUES (?, ?, ?, ?)',
      [user.id_usuario, quien, motivo.trim(), hoy()]
    );

    Alert.alert('Queja enviada', 'Un administrador la va a revisar.');
    router.replace('/Inicio');
  }

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/Inicio');
    }
  }

  return (
    <Screen>
      <Header title="Reportar queja" />
      <Body>
        <M style={{ marginBottom: 8 }}>Usuario reportado</M>
        {usuarios.length === 0 ? (
          <M style={{ marginBottom: 12 }}>No hay otros usuarios disponibles para reportar.</M>
        ) : (
          <Chips
            value={quien}
            onChange={setQuien}
            items={usuarios.map((u) => ({ k: u.id_usuario, label: u.nombre }))}
          />
        )}
        <Field label="¿Qué pasó?" multiline value={motivo} onChangeText={setMotivo} style={{ height: 110 }} />
        <Row style={{ marginTop: 25 }}>
          <Btn kind="ghost" label="Cancelar" onPress={volver} />
          <Btn kind="danger" label="Enviar queja" onPress={enviar} />
        </Row>
      </Body>
    </Screen>
  );
}
