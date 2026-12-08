import React from 'react';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, useData, getUsuario } from '../db';

export default function Inicio() {
  const router = useRouter();
  const user = getUsuario();

  const [datos] = useData(async () => {
    if (!user) return null;
    const usuario = await one('SELECT saldo_creditos FROM usuarios WHERE id_usuario = ?', [user.id_usuario]);
    const movs = await q(
      'SELECT tipo, cantidad, fecha FROM creditos WHERE id_usuario = ? ORDER BY id_credito DESC LIMIT 5',
      [user.id_usuario]
    );
    return {
      saldo: usuario ? usuario.saldo_creditos : 0,
      movs: movs,
    };
  }, [user ? user.id_usuario : null]);

  if (!user) return null;
  if (!datos) return <Cargando title="Inicio" />;

  return (
    <Screen>
      <Header title={`Bienvenido, ${user.nombre}`} />
      <Body>
        <Card>
          <M>Créditos disponibles</M>
          <T color={colors.primary} style={{ fontSize: 26 }}>{datos.saldo} h</T>
        </Card>
        <Row style={{ marginBottom: 12 }}>
          <Btn label="Explorar servicios" onPress={() => router.push('/Catalogo')} />
          <Btn label="Favoritos" onPress={() => router.push('/Favoritos')} />
        </Row>
        <Row style={{ marginBottom: 12 }}>
          <Btn label="Intercambios" onPress={() => router.push('/IntercambioCreditos')} />
          <Btn label="Calificaciones" onPress={() => router.push('/Calificaciones')} />
        </Row>
        <Row style={{ marginBottom: 20 }}>
          <Btn label="Ofrecer servicio" onPress={() => router.push('/RegistrarServicio')} />
          <Btn kind="danger" label="Reportar" onPress={() => router.push('/ReportarQueja')} />
        </Row>
        <T color={colors.textWhite} style={{ marginBottom: 10 }}>Últimas transacciones</T>
        {datos.movs.length === 0 && <M>Aún no tienes movimientos registrados.</M>}
        {datos.movs.map((m, i) => (
          <Card key={i}>
            <Row>
              <T>{m.tipo}</T>
              <T color={m.tipo === 'Gastado' ? colors.danger : colors.success}>
                {m.tipo === 'Gastado' ? '-' : '+'}{m.cantidad} h
              </T>
            </Row>
            <M>{m.fecha}</M>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
