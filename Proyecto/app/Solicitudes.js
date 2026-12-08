import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, hoy, getUsuario } from '../db';

const coloresEstado = {
  Aceptada: colors.success,
  Pendiente: colors.warning,
  Rechazada: colors.danger,
  Cancelada: colors.textMuted,
};

export default function Solicitudes() {
  const router = useRouter();
  const user = getUsuario();
  const [tab, setTab] = useState('Enviadas');

  const [lista, recargar] = useData(async () => {
    if (!user) return null;
    if (tab === 'Enviadas') {
      return q(
        `SELECT sol.*, s.titulo, u.nombre AS otro
         FROM solicitudes sol
         INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
         INNER JOIN usuarios u ON u.id_usuario = s.id_usuario
         WHERE sol.id_solicitante = ?
         ORDER BY sol.id_solicitud DESC`,
        [user.id_usuario]
      );
    } else {
      return q(
        `SELECT sol.*, s.titulo, u.nombre AS otro
         FROM solicitudes sol
         INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
         INNER JOIN usuarios u ON u.id_usuario = sol.id_solicitante
         WHERE s.id_usuario = ?
         ORDER BY sol.id_solicitud DESC`,
        [user.id_usuario]
      );
    }
  }, [tab, user ? user.id_usuario : null]);

  if (!user) return null;

  async function cambiarEstado(idSolicitud, nuevoEstatus) {
    await run('UPDATE solicitudes SET estatus = ? WHERE id_solicitud = ?', [nuevoEstatus, idSolicitud]);
    recargar();
  }

  async function aceptar(solicitud) {
    await run("UPDATE solicitudes SET estatus = 'Aceptada' WHERE id_solicitud = ?", [solicitud.id_solicitud]);
    await run(
      'INSERT OR IGNORE INTO intercambios (id_solicitud, fecha_intercambio, horas_realizadas) VALUES (?, ?, ?)',
      [solicitud.id_solicitud, hoy(), solicitud.horas]
    );
    recargar();
  }

  return (
    <Screen>
      <Header title="Solicitudes" />
      <Tabs items={['Enviadas', 'Recibidas']} active={tab} onChange={setTab} />
      <Body>
        {!lista && <Cargando title="Solicitudes" />}
        {lista && lista.length === 0 && (
          <M style={{ marginTop: 20 }}>Aquí aparecerán tus solicitudes {tab.toLowerCase()}.</M>
        )}
        {lista && lista.map((x) => (
          <Card key={x.id_solicitud} dark style={{ marginTop: 12 }}>
            <Row>
              <T color={colors.textWhite}>{x.titulo}</T>
              <T color={coloresEstado[x.estatus]}>{x.estatus}</T>
            </Row>
            <M>
              {tab === 'Enviadas' ? 'Pedido a' : 'Solicitado por'} {x.otro}, {x.horas} h, {x.fecha_solicitud}
            </M>
            {x.estatus === 'Pendiente' && tab === 'Enviadas' && (
              <Row style={{ marginTop: 10 }}>
                <Btn kind="danger" label="Cancelar solicitud" onPress={() => cambiarEstado(x.id_solicitud, 'Cancelada')} />
              </Row>
            )}
            {x.estatus === 'Pendiente' && tab === 'Recibidas' && (
              <Row style={{ marginTop: 10 }}>
                <Btn kind="success" label="Aceptar" onPress={() => aceptar(x)} />
                <Btn kind="danger" label="Rechazar" onPress={() => cambiarEstado(x.id_solicitud, 'Rechazada')} />
              </Row>
            )}
            {x.estatus === 'Aceptada' && (
              <Row style={{ marginTop: 10 }}>
                <Btn kind="success" label="Ver intercambio" onPress={() => router.push('/IntercambioCreditos')} />
              </Row>
            )}
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
