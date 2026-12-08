import React from 'react';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, getUsuario } from '../db';

export default function Favoritos() {
  const router = useRouter();
  const user = getUsuario();

  const [lista, recargar] = useData(async () => {
    if (!user) return null;
    return q(
      `SELECT f.id_favorito, s.*, u.nombre AS por, h.nombre AS habilidad, c.nombre AS categoria
       FROM favoritos f
       INNER JOIN servicios s ON f.id_servicio = s.id_servicio
       INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
       INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
       INNER JOIN categorias c ON h.id_categoria = c.id_categoria
       WHERE f.id_usuario = ? AND s.estatus = 'Validado' AND u.estatus = 'Activo'`,
      [user.id_usuario]
    );
  }, [user ? user.id_usuario : null]);

  if (!user) return null;
  if (!lista) return <Cargando title="Favoritos" />;

  async function quitar(idFavorito) {
    await run('DELETE FROM favoritos WHERE id_favorito = ?', [idFavorito]);
    recargar();
  }

  return (
    <Screen>
      <Header title="Servicios favoritos" />
      <Body>
        {lista.length === 0 && (
          <M>Todavía no tienes favoritos. Guárdalos desde Servicios con el botón Favorito.</M>
        )}
        {lista.map((f) => (
          <Card key={f.id_favorito} dark>
            <T color={colors.textWhite}>{f.titulo}</T>
            <M>Por {f.por}, {f.categoria}, {f.horas_credito} h</M>
            <Row style={{ marginTop: 10 }}>
              <Btn
                kind="success"
                label="Solicitar"
                onPress={() => router.push({ pathname: '/SolicitarServicio', params: { id_servicio: f.id_servicio } })}
              />
              <Btn kind="danger" label="Quitar" onPress={() => quitar(f.id_favorito)} />
            </Row>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
