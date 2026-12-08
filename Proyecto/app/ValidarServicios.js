import React, { useState } from 'react';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData } from '../db';

const estadosMap = {
  Pendientes: 'Pendiente',
  Aprobados: 'Validado',
  Rechazados: 'Rechazado',
};

export default function ValidarServicios() {
  const [tab, setTab] = useState('Pendientes');

  const [lista, recargar] = useData(
    () =>
      q(
        `SELECT s.*, u.nombre AS por, h.nombre AS habilidad
         FROM servicios s
         INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
         INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
         WHERE s.estatus = ?`,
        [estadosMap[tab]]
      ),
    [tab]
  );

  async function cambiar(idServicio, nuevoEstatus) {
    await run('UPDATE servicios SET estatus = ? WHERE id_servicio = ?', [nuevoEstatus, idServicio]);
    recargar();
  }

  return (
    <Screen>
      <Header admin title="Validar servicios" />
      <Tabs items={['Pendientes', 'Rechazados', 'Aprobados']} active={tab} onChange={setTab} />
      <Body>
        {!lista && <Cargando admin title="Validar servicios" />}
        {lista && lista.length === 0 && <M style={{ marginTop: 20 }}>No hay servicios en esta lista.</M>}
        {lista && lista.map((s) => (
          <Card key={s.id_servicio} dark style={{ marginTop: 12 }}>
            <T color={colors.textWhite}>{s.titulo}</T>
            <M>Por {s.por}, {s.habilidad}, {s.horas_credito} h</M>
            {s.estatus === 'Pendiente' && (
              <Row style={{ marginTop: 10 }}>
                <Btn kind="success" label="Aprobar" onPress={() => cambiar(s.id_servicio, 'Validado')} />
                <Btn kind="danger" label="Rechazar" onPress={() => cambiar(s.id_servicio, 'Rechazado')} />
              </Row>
            )}
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
