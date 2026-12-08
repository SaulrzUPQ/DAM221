import React, { useState } from 'react';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData } from '../db';

export default function EstadisticasReportes() {
  const [tab, setTab] = useState('Abierto');

  const [datos] = useData(async () => {
    const u = await one("SELECT COUNT(*) AS n FROM usuarios WHERE rol = 'Usuario'");
    const s = await one("SELECT COUNT(*) AS n FROM servicios WHERE estatus = 'Validado'");
    const inter = await one("SELECT COUNT(*) AS n FROM intercambios WHERE estatus = 'Completado'");
    const cal = await one('SELECT ROUND(AVG(puntuacion), 1) AS p FROM calificaciones');
    const top = await q(
      `SELECT u.nombre, ROUND(AVG(c.puntuacion), 1) AS p, COUNT(*) AS n
       FROM calificaciones c
       INNER JOIN usuarios u ON u.id_usuario = c.id_evaluado
       GROUP BY u.id_usuario
       ORDER BY p DESC
       LIMIT 3`
    );
    const pedidos = await q(
      `SELECT s.titulo, COUNT(*) AS n
       FROM solicitudes sol
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       GROUP BY s.id_servicio
       ORDER BY n DESC
       LIMIT 3`
    );
    const reportes = await q(
      `SELECT r.*, b.nombre AS contra
       FROM reportes r
       INNER JOIN usuarios b ON r.id_usuario_reportado = b.id_usuario`
    );

    return {
      usuarios: u.n,
      servicios: s.n,
      inter: inter.n,
      prom: cal.p,
      top: top,
      pedidos: pedidos,
      reportes: reportes,
    };
  }, []);

  if (!datos) return <Cargando admin title="Informes y reportes" />;

  const reportesFiltrados = datos.reportes.filter((r) => r.estatus === tab);

  return (
    <Screen>
      <Header admin title="Informes y reportes" />
      <Body>
        <Row style={{ flexWrap: 'wrap' }}>
          <Stat value={datos.usuarios} label="Usuarios" color={colors.primary} />
          <Stat value={datos.servicios} label="Servicios activos" color={colors.warning} />
          <Stat value={datos.inter} label="Intercambios completados" color={colors.success} />
          <Stat value={datos.prom ?? '-'} label="Calificación promedio" color={colors.warning} />
        </Row>
        <T color={colors.textWhite} style={{ marginBottom: 8 }}>Mejor calificados</T>
        {datos.top.length === 0 && <M style={{ marginBottom: 8 }}>Aún no hay calificaciones.</M>}
        {datos.top.map((t, i) => (
          <Card key={i}>
            <Row>
              <T>{t.nombre}</T>
              <T color={colors.warning}>{t.p} ({t.n})</T>
            </Row>
          </Card>
        ))}
        <T color={colors.textWhite} style={{ marginVertical: 8 }}>Servicios más solicitados</T>
        {datos.pedidos.length === 0 && <M style={{ marginBottom: 8 }}>Aún no hay solicitudes.</M>}
        {datos.pedidos.map((t, i) => (
          <Card key={i}>
            <Row>
              <T>{t.titulo}</T>
              <T color={colors.primary}>{t.n}</T>
            </Row>
          </Card>
        ))}
      </Body>
      <Tabs items={['Abierto', 'En revisión', 'Resuelto']} active={tab} onChange={setTab} />
      <Body>
        {reportesFiltrados.map((r) => (
          <Card key={r.id_reporte} dark>
            <T color={colors.textWhite}>{r.motivo}</T>
            <M>Contra {r.contra}, {r.fecha}</M>
          </Card>
        ))}
        {reportesFiltrados.length === 0 && <M>Sin reportes en este estatus.</M>}
      </Body>
    </Screen>
  );
}
