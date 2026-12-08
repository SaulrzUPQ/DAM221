import React from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, completarIntercambio, getUsuario } from '../db';

const coloresTipo = {
  Bono: colors.primary,
  Ganado: colors.success,
  Gastado: colors.danger,
};

export default function IntercambioCreditos() {
  const router = useRouter();
  const user = getUsuario();
  const id = user ? user.id_usuario : null;

  const [datos, recargar] = useData(async () => {
    if (!id) return null;
    const usuario = await one('SELECT saldo_creditos FROM usuarios WHERE id_usuario = ?', [id]);
    const inter = await q(
      `SELECT i.*, s.titulo, sol.id_solicitante, s.id_usuario AS prestador, us.nombre AS nsol, up.nombre AS nprest
       FROM intercambios i
       INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       INNER JOIN usuarios us ON us.id_usuario = sol.id_solicitante
       INNER JOIN usuarios up ON up.id_usuario = s.id_usuario
       WHERE sol.id_solicitante = ? OR s.id_usuario = ?
       ORDER BY i.id_intercambio DESC`,
      [id, id]
    );
    const hist = await q(
      'SELECT * FROM creditos WHERE id_usuario = ? ORDER BY id_credito DESC LIMIT 10',
      [id]
    );
    return {
      saldo: usuario ? usuario.saldo_creditos : 0,
      inter: inter,
      hist: hist,
    };
  }, [id]);

  if (!user) return null;
  if (!datos) return <Cargando title="Intercambios" />;

  async function completar(intercambio) {
    const resultado = await completarIntercambio(intercambio.id_intercambio);
    if (resultado === 'ok') {
      Alert.alert('Intercambio completado', 'Los créditos ya se movieron.');
    } else {
      Alert.alert('No se pudo completar', resultado);
    }
    recargar();
  }

  function cancelar(intercambio) {
    Alert.alert('Cancelar intercambio', '¿Seguro que deseas cancelar este intercambio?', [
      { text: 'No' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: async () => {
          await run("UPDATE intercambios SET estatus = 'Cancelado' WHERE id_intercambio = ?", [intercambio.id_intercambio]);
          recargar();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Header title="Intercambio de créditos" />
      <Body>
        <Card>
          <M>Tu saldo actual</M>
          <T color={colors.primary} style={{ fontSize: 28 }}>{datos.saldo} h</T>
        </Card>
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Mis intercambios</T>
        {datos.inter.length === 0 && <M>Todavía no tienes intercambios.</M>}
        {datos.inter.map((x) => {
          const soyCliente = x.id_solicitante === id;
          let colorEstatus = colors.warning;
          if (x.estatus === 'Completado') colorEstatus = colors.success;
          if (x.estatus === 'Cancelado') colorEstatus = colors.danger;

          return (
            <Card key={x.id_intercambio} dark>
              <Row>
                <T color={colors.textWhite}>{x.titulo}</T>
                <T color={colorEstatus}>{x.estatus}</T>
              </Row>
              <M>{soyCliente ? `Con ${x.nprest}` : `Para ${x.nsol}`}, {x.horas_realizadas} h</M>
              {x.estatus === 'En proceso' && (
                <Row style={{ marginTop: 10 }}>
                  {soyCliente ? (
                    <Btn kind="success" label="Completar" onPress={() => completar(x)} />
                  ) : (
                    <M style={{ flex: 1 }}>Esperando que el solicitante lo complete</M>
                  )}
                  <Btn kind="danger" label="Cancelar" onPress={() => cancelar(x)} />
                </Row>
              )}
              {x.estatus === 'Completado' && (
                <Row style={{ marginTop: 10 }}>
                  <Btn
                    kind="ghost"
                    label="Calificar"
                    onPress={() => router.push({ pathname: '/Calificaciones', params: { id: x.id_intercambio } })}
                  />
                </Row>
              )}
            </Card>
          );
        })}
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Historial de créditos</T>
        {datos.hist.length === 0 && <M>Sin movimientos registrados.</M>}
        {datos.hist.map((h) => (
          <Card key={h.id_credito}>
            <Row>
              <T color={coloresTipo[h.tipo]}>{h.tipo}</T>
              <T color={coloresTipo[h.tipo]}>
                {h.tipo === 'Gastado' ? '-' : '+'}{h.cantidad} h
              </T>
            </Row>
            <M>{h.fecha}</M>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
