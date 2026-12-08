import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Field, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, getUsuario } from '../db';

export default function RegistrarServicio() {
  const router = useRouter();
  const user = getUsuario();
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [horas, setHoras] = useState('');
  const [hab, setHab] = useState(null);

  const [habs] = useData(
    () => q('SELECT h.*, c.nombre AS categoria FROM habilidades h INNER JOIN categorias c ON h.id_categoria = c.id_categoria ORDER BY c.nombre'),
    []
  );

  if (!user) return null;
  if (!habs) return <Cargando title="Registrar servicio" />;

  async function guardar() {
    const h = parseFloat(horas.replace(',', '.'));
    if (!titulo.trim() || !hab || !Number.isFinite(h) || h <= 0) {
      Alert.alert('Faltan datos', 'Pon título, habilidad y horas (mayor a 0).');
      return;
    }

    await run(
      'INSERT INTO servicios (id_usuario, id_habilidad, titulo, descripcion, horas_credito) VALUES (?, ?, ?, ?, ?)',
      [user.id_usuario, hab, titulo.trim(), descripcion.trim(), h]
    );

    Alert.alert('Servicio registrado', 'Un administrador lo validará antes de publicarlo.');
    router.replace('/Perfil');
  }

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/Perfil');
    }
  }

  return (
    <Screen>
      <Header title="Registrar servicio" />
      <Body>
        <Field label="Título del servicio" value={titulo} onChangeText={setTitulo} />
        <Field label="Descripción" value={descripcion} onChangeText={setDescripcion} />
        <Field label="Duración (horas)" keyboardType="numeric" value={horas} onChangeText={setHoras} />
        <M style={{ marginTop: 14, marginBottom: 8 }}>Habilidad</M>
        {habs.length === 0 ? (
          <M>No hay habilidades registradas en el catálogo todavía.</M>
        ) : (
          <Chips
            value={hab}
            onChange={setHab}
            items={habs.map((h) => ({ k: h.id_habilidad, label: `${h.categoria}: ${h.nombre}` }))}
          />
        )}
        <Card dark style={{ marginTop: 20 }}>
          <T color={colors.textWhite}>¿Estás seguro?</T>
          <M>Recibirás los créditos cuando completes el servicio.</M>
        </Card>
        <Row>
          <Btn kind="ghost" label="Cancelar" onPress={volver} />
          <Btn label="Registrar" onPress={guardar} />
        </Row>
      </Body>
    </Screen>
  );
}
