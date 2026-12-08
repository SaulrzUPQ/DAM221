import React from 'react';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, Row, Btn, Stat, Cargando } from '../components';
import { colors } from '../theme';
import { one, useData, setUsuario } from '../db';

export default function PanelAdmin() {
  const router = useRouter();

  const [datos] = useData(async () => {
    const u = await one("SELECT COUNT(*) AS n FROM usuarios WHERE rol = 'Usuario'");
    const inter = await one("SELECT COUNT(*) AS n FROM intercambios WHERE estatus = 'Completado'");
    const servs = await one("SELECT COUNT(*) AS n FROM servicios WHERE estatus = 'Pendiente'");
    const quejas = await one("SELECT COUNT(*) AS n FROM reportes WHERE estatus <> 'Resuelto'");
    return {
      usuarios: u.n,
      inter: inter.n,
      porValidar: servs.n,
      quejas: quejas.n,
    };
  }, []);

  if (!datos) return <Cargando admin title="Panel de administrador" />;

  return (
    <Screen>
      <Header admin title="Panel de administrador" />
      <Body>
        <Row style={{ flexWrap: 'wrap' }}>
          <Stat value={datos.usuarios} label="Usuarios" color={colors.primary} />
          <Stat value={datos.inter} label="Intercambios completados" color={colors.success} />
        </Row>
        <Row style={{ marginBottom: 12 }}>
          <Btn label="Usuarios" onPress={() => router.push('/GestionarUsuarios')} />
          <Btn label="Catálogo" onPress={() => router.push('/GestionarCatalogo')} />
        </Row>
        <Row style={{ marginBottom: 12 }}>
          <Btn label="Validar servicios" onPress={() => router.push('/ValidarServicios')} />
          <Btn label="Atender quejas" onPress={() => router.push('/AtenderQuejas')} />
        </Row>
        <Row style={{ marginBottom: 20 }}>
          <Btn label="Informes" onPress={() => router.push('/EstadisticasReportes')} />
          <Btn kind="danger" label="Cerrar sesión" onPress={() => { setUsuario(null); router.replace('/IniciarSesion'); }} />
        </Row>
        <Card><T>{datos.porValidar} servicios por validar</T></Card>
        <Card><T>{datos.quejas} reportes sin resolver</T></Card>
      </Body>
    </Screen>
  );
}
