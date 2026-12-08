import React from 'react';
import { Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, hoy, getUsuario } from '../db';

export default function SolicitarServicio() {
  const router = useRouter();
  const user = getUsuario();
  const params = useLocalSearchParams();
  const idServicio = params.id_servicio ? Number(params.id_servicio) : null;

  const [datos] = useData(async () => {
    if (!user) return null;
    const usuario = await one('SELECT saldo_creditos FROM usuarios WHERE id_usuario = ?', [user.id_usuario]);
    let servicio = null;
    if (idServicio) {
      servicio = await one(
        `SELECT s.*, u.nombre AS por, c.nombre AS categoria
         FROM servicios s
         INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
         INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
         INNER JOIN categorias c ON h.id_categoria = c.id_categoria
         WHERE s.id_servicio = ? AND s.estatus = 'Validado'`,
        [idServicio]
      );
    }
    return {
      saldo: usuario ? usuario.saldo_creditos : 0,
      servicio: servicio,
    };
  }, [user ? user.id_usuario : null, idServicio]);

  if (!user) return null;
  if (!datos) return <Cargando title="Solicitar servicio" />;

  const servicio = datos.servicio;
  const saldo = datos.saldo;

  if (!servicio) {
    return (
      <Screen>
        <Header title="Solicitar servicio" />
        <Body>
          <M>Elige un servicio disponible desde el catálogo.</M>
          <Row style={{ marginTop: 14 }}>
            <Btn label="Ir al catálogo" onPress={() => router.push('/Catalogo')} />
          </Row>
        </Body>
      </Screen>
    );
  }

  async function confirmar() {
    if (saldo < servicio.horas_credito) {
      Alert.alert('Saldo insuficiente', `Necesitas ${servicio.horas_credito} h y tienes ${saldo} h.`);
      return;
    }

    const repetida = await q(
      "SELECT id_solicitud FROM solicitudes WHERE id_servicio = ? AND id_solicitante = ? AND estatus = 'Pendiente'",
      [servicio.id_servicio, user.id_usuario]
    );

    if (repetida.length > 0) {
      Alert.alert('Ya la enviaste', 'Esa solicitud sigue pendiente.');
      return;
    }

    await run(
      'INSERT INTO solicitudes (id_servicio, id_solicitante, fecha_solicitud, horas) VALUES (?, ?, ?, ?)',
      [servicio.id_servicio, user.id_usuario, hoy(), servicio.horas_credito]
    );

    Alert.alert('Solicitud enviada', `${servicio.por} la revisará pronto.`);
    router.replace('/Solicitudes');
  }

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/Catalogo');
    }
  }

  return (
    <Screen>
      <Header title="Solicitar servicio" />
      <Body>
        <Card>
          <M>Servicio seleccionado</M>
          <T color={colors.primary}>{servicio.titulo}</T>
          <M>Ofrecido por {servicio.por}</M>
        </Card>
        <Card>
          <T>Detalles</T>
          <M>Categoría: {servicio.categoria}</M>
          <M>Duración: {servicio.horas_credito} h</M>
          <T color={colors.success} style={{ marginTop: 8 }}>Tu saldo: {saldo} h</T>
        </Card>
        <Card dark>
          <T color={colors.textWhite}>¿Estás seguro?</T>
          <M>Los créditos se descuentan cuando el intercambio se complete.</M>
        </Card>
        <Row>
          <Btn kind="ghost" label="Cancelar" onPress={volver} />
          <Btn label="Enviar solicitud" onPress={confirmar} />
        </Row>
      </Body>
    </Screen>
  );
}
