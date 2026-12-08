import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Stars, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, hoy, getUsuario } from '../db';

export default function Calificaciones() {
  const user = getUsuario();
  const params = useLocalSearchParams();
  const idParam = params.id ? Number(params.id) : null;
  const me = user ? user.id_usuario : null;

  const [tab, setTab] = useState(idParam ? 'Calificar' : 'Recibidas');
  const [sel, setSel] = useState(idParam);
  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    if (idParam) {
      setTab('Calificar');
      setSel(idParam);
    }
  }, [idParam]);

  const [datos, recargar] = useData(async () => {
    if (!me) return null;
    const recibidas = await q(
      `SELECT c.*, u.nombre AS de
       FROM calificaciones c
       INNER JOIN usuarios u ON u.id_usuario = c.id_evaluador
       WHERE c.id_evaluado = ?
       ORDER BY c.id_calificacion DESC`,
      [me]
    );

    const completados = await q(
      `SELECT i.id_intercambio, s.titulo, sol.id_solicitante, s.id_usuario AS prest, us.nombre AS nsol, up.nombre AS nprest
       FROM intercambios i
       INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       INNER JOIN usuarios us ON us.id_usuario = sol.id_solicitante
       INNER JOIN usuarios up ON up.id_usuario = s.id_usuario
       WHERE i.estatus = 'Completado' AND (sol.id_solicitante = ? OR s.id_usuario = ?)`,
      [me, me]
    );

    const hechas = await q(
      'SELECT id_intercambio FROM calificaciones WHERE id_evaluador = ?',
      [me]
    );

    const pendientes = [];
    for (let i = 0; i < completados.length; i++) {
      let yaCalificado = false;
      for (let j = 0; j < hechas.length; j++) {
        if (completados[i].id_intercambio === hechas[j].id_intercambio) {
          yaCalificado = true;
        }
      }
      if (!yaCalificado) {
        pendientes.push(completados[i]);
      }
    }

    return { recibidas, pend: pendientes };
  }, [me]);

  if (!user) return null;
  if (!datos) return <Cargando title="Calificaciones" />;

  let promedio = '-';
  if (datos.recibidas.length > 0) {
    let suma = 0;
    for (let i = 0; i < datos.recibidas.length; i++) {
      suma += datos.recibidas[i].puntuacion;
    }
    promedio = (suma / datos.recibidas.length).toFixed(1);
  }

  const seleccionadoId = sel || (datos.pend.length > 0 ? datos.pend[0].id_intercambio : null);

  async function enviar() {
    let intercambio = null;
    for (let i = 0; i < datos.pend.length; i++) {
      if (datos.pend[i].id_intercambio === seleccionadoId) {
        intercambio = datos.pend[i];
      }
    }

    if (!intercambio || !puntuacion) {
      Alert.alert('Falta algo', 'Elige el intercambio y una puntuación.');
      return;
    }

    const evaluado = intercambio.id_solicitante === me ? intercambio.prest : intercambio.id_solicitante;
    await run(
      'INSERT INTO calificaciones (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario, fecha) VALUES (?, ?, ?, ?, ?, ?)',
      [seleccionadoId, me, evaluado, puntuacion, comentario.trim(), hoy()]
    );

    setSel(null);
    setPuntuacion(0);
    setComentario('');
    setTab('Recibidas');
    recargar();
    Alert.alert('Gracias', 'Tu calificación quedó guardada.');
  }

  const opcionesChips = datos.pend.map((p) => ({
    k: p.id_intercambio,
    label: `${p.titulo} con ${p.id_solicitante === me ? p.nprest : p.nsol}`,
  }));

  return (
    <Screen>
      <Header title="Calificaciones" />
      <Tabs items={['Recibidas', 'Calificar']} active={tab} onChange={setTab} />
      <Body>
        {tab === 'Recibidas' ? (
          <>
            <Card style={{ marginTop: 12 }}>
              <M>Tu promedio</M>
              <T color={colors.warning} style={{ fontSize: 26 }}>{promedio} / 5</T>
            </Card>
            {datos.recibidas.length === 0 && <M>Aún no te han calificado.</M>}
            {datos.recibidas.map((r) => (
              <Card key={r.id_calificacion} dark>
                <Row>
                  <T color={colors.textWhite}>{r.de}</T>
                  <Stars n={r.puntuacion} />
                </Row>
                {r.comentario ? <M>{r.comentario}</M> : null}
              </Card>
            ))}
          </>
        ) : datos.pend.length === 0 ? (
          <M style={{ marginTop: 20 }}>No tienes intercambios completados por calificar.</M>
        ) : (
          <>
            <M style={{ marginTop: 14, marginBottom: 8 }}>Intercambio a calificar</M>
            <Chips value={seleccionadoId} onChange={setSel} items={opcionesChips} />
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 16, marginBottom: 8 }}>
              Tu puntuación (1 a 5)
            </Text>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity key={i} onPress={() => setPuntuacion(i)}>
                  <Text style={{ fontSize: 26, fontWeight: 'bold', color: i <= puntuacion ? colors.warning : colors.border }}>
                    {i}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Field label="Comentario" multiline value={comentario} onChangeText={setComentario} style={{ height: 90 }} />
            <Row style={{ marginTop: 20 }}>
              <Btn label="Enviar calificación" onPress={enviar} />
            </Row>
          </>
        )}
      </Body>
    </Screen>
  );
}
