import React from 'react';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData, getUsuario, setUsuario } from '../db';

export default function Perfil() {
  const router = useRouter();
  const user = getUsuario();
  const id = user ? user.id_usuario : null;

  const [datos] = useData(async () => {
    if (!id) return null;
    const u = await one('SELECT * FROM usuarios WHERE id_usuario = ?', [id]);
    const cal = await one('SELECT ROUND(AVG(puntuacion), 1) AS p FROM calificaciones WHERE id_evaluado = ?', [id]);
    const inter = await one(
      `SELECT COUNT(*) AS n
       FROM intercambios i
       INNER JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
       INNER JOIN servicios s ON sol.id_servicio = s.id_servicio
       WHERE i.estatus = 'Completado' AND (sol.id_solicitante = ? OR s.id_usuario = ?)`,
      [id, id]
    );
    const servs = await q('SELECT titulo, horas_credito, estatus FROM servicios WHERE id_usuario = ?', [id]);
    return {
      u: u,
      prom: cal ? cal.p : null,
      hechos: inter ? inter.n : 0,
      servs: servs,
    };
  }, [id]);

  if (!user) return null;
  if (!datos) return <Cargando title="Mi perfil" />;

  return (
    <Screen>
      <Header title="Mi perfil" />
      <Body>
        <T color={colors.textWhite}>{datos.u.nombre}</T>
        <M>{datos.u.correo}, Miembro desde {datos.u.fecha_registro}</M>
        <Row style={{ flexWrap: 'wrap', marginTop: 15 }}>
          <Stat value={datos.prom ?? '-'} label="Calificación" color={colors.warning} />
          <Stat value={datos.hechos} label="Intercambios" color={colors.success} />
          <Stat value={`${datos.u.saldo_creditos} h`} label="Saldo" color={colors.primary} />
        </Row>
        <Card>
          <T>Servicios que ofreces</T>
          {datos.servs.length === 0 && <M>Aún no registras ninguno.</M>}
          {datos.servs.map((s, i) => (
            <M key={i}>{s.titulo} ({s.horas_credito} h), {s.estatus}</M>
          ))}
          <Row style={{ marginTop: 10 }}>
            <Btn kind="ghost" label="Agregar servicio" onPress={() => router.push('/RegistrarServicio')} />
          </Row>
        </Card>
        <Row style={{ marginBottom: 10 }}>
          <Btn kind="ghost" label="Favoritos" onPress={() => router.push('/Favoritos')} />
          <Btn kind="ghost" label="Calificaciones" onPress={() => router.push('/Calificaciones')} />
        </Row>
        <Row>
          <Btn kind="danger" label="Reportar" onPress={() => router.push('/ReportarQueja')} />
          <Btn kind="danger" label="Cerrar sesión" onPress={() => { setUsuario(null); router.replace('/IniciarSesion'); }} />
        </Row>
      </Body>
    </Screen>
  );
}
