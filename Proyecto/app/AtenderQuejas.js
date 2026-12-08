import React, { useState } from 'react';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Cargando } from '../components';
import { q, run, useData } from '../db';

const estadosMap = {
  Pendientes: 'Abierto',
  'En revisión': 'En revisión',
  Resueltas: 'Resuelto',
};

export default function AtenderQuejas() {
  const [tab, setTab] = useState('Pendientes');

  const [lista, recargar] = useData(
    () =>
      q(
        `SELECT r.*, a.nombre AS quien, b.nombre AS contra
         FROM reportes r
         INNER JOIN usuarios a ON r.id_reportante = a.id_usuario
         INNER JOIN usuarios b ON r.id_usuario_reportado = b.id_usuario
         WHERE r.estatus = ?`,
        [estadosMap[tab]]
      ),
    [tab]
  );

  async function cambiar(idReporte, nuevoEstatus) {
    await run('UPDATE reportes SET estatus = ? WHERE id_reporte = ?', [nuevoEstatus, idReporte]);
    recargar();
  }

  return (
    <Screen>
      <Header admin title="Atender quejas" />
      <Tabs items={['Pendientes', 'En revisión', 'Resueltas']} active={tab} onChange={setTab} />
      <Body>
        {!lista && <Cargando admin title="Atender quejas" />}
        {lista && lista.length === 0 && <M style={{ marginTop: 20 }}>No hay quejas en esta lista.</M>}
        {lista && lista.map((x) => (
          <Card key={x.id_reporte} style={{ marginTop: 12 }}>
            <T>{x.motivo}</T>
            <M>{x.quien} reportó a {x.contra}, {x.fecha}</M>
            {x.estatus !== 'Resuelto' && (
              <Row style={{ marginTop: 10 }}>
                {x.estatus === 'Abierto' ? (
                  <Btn kind="success" label="Atender" onPress={() => cambiar(x.id_reporte, 'En revisión')} />
                ) : (
                  <Btn kind="success" label="Resolver" onPress={() => cambiar(x.id_reporte, 'Resuelto')} />
                )}
                <Btn kind="danger" label="Descartar" onPress={() => cambiar(x.id_reporte, 'Resuelto')} />
              </Row>
            )}
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
