import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, Body, Card, T, M, Row, Btn, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, run, useData, getUsuario } from '../db';

export default function Catalogo() {
  const router = useRouter();
  const user = getUsuario();
  const [cat, setCat] = useState(0);

  const [datos] = useData(async () => {
    if (!user) return null;
    const cats = await q('SELECT * FROM categorias ORDER BY nombre');
    const lista = await q(
      `SELECT s.*, u.nombre AS por, h.nombre AS habilidad, c.nombre AS categoria, c.id_categoria
       FROM servicios s
       INNER JOIN usuarios u ON s.id_usuario = u.id_usuario
       INNER JOIN habilidades h ON s.id_habilidad = h.id_habilidad
       INNER JOIN categorias c ON h.id_categoria = c.id_categoria
       WHERE s.estatus = 'Validado' AND s.id_usuario <> ? AND u.estatus = 'Activo'`,
      [user.id_usuario]
    );
    return { cats, lista };
  }, [user ? user.id_usuario : null]);

  if (!user) return null;
  if (!datos) return <Cargando title="Servicios" />;

  async function guardarFavorito(servicio) {
    await run(
      'INSERT OR IGNORE INTO favoritos (id_usuario, id_servicio) VALUES (?, ?)',
      [user.id_usuario, servicio.id_servicio]
    );
    Alert.alert('Guardado', 'El servicio se agregó a tus favoritos.');
  }

  const filtrados = datos.lista.filter((s) => cat === 0 || s.id_categoria === cat);
  const opcionesChips = [{ k: 0, label: 'Todas' }];
  for (let i = 0; i < datos.cats.length; i++) {
    opcionesChips.push({ k: datos.cats[i].id_categoria, label: datos.cats[i].nombre });
  }

  return (
    <Screen>
      <Header title="Servicios disponibles" />
      <Body>
        <Chips value={cat} onChange={setCat} items={opcionesChips} />
        {filtrados.length === 0 && (
          <M style={{ marginTop: 20 }}>No hay servicios en esta categoría todavía.</M>
        )}
        {filtrados.map((s) => (
          <Card key={s.id_servicio} dark style={{ marginTop: 14 }}>
            <T color={colors.textWhite}>{s.titulo}</T>
            <M>Por {s.por}, {s.categoria}, {s.habilidad}</M>
            {s.descripcion ? <M>{s.descripcion}</M> : null}
            <T color={colors.success} style={{ marginTop: 4 }}>{s.horas_credito} h</T>
            <Row style={{ marginTop: 10 }}>
              <Btn
                label="Solicitar"
                onPress={() => router.push({ pathname: '/SolicitarServicio', params: { id_servicio: s.id_servicio } })}
              />
              <Btn kind="ghost" label="Favorito" onPress={() => guardarFavorito(s)} />
            </Row>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
