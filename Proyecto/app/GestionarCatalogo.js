import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Chips, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData } from '../db';

export default function GestionarCatalogo() {
  const [tab, setTab] = useState('Categorías');
  const [nombre, setNombre] = useState('');
  const [cat, setCat] = useState(null);
  const [edit, setEdit] = useState(null);

  const [datos, recargar] = useData(async () => {
    const cats = await q('SELECT * FROM categorias ORDER BY nombre');
    const habs = await q(
      'SELECT h.*, c.nombre AS categoria FROM habilidades h INNER JOIN categorias c ON h.id_categoria = c.id_categoria ORDER BY c.nombre'
    );
    return { cats, habs };
  }, []);

  if (!datos) return <Cargando admin title="Categorías y habilidades" />;

  const esCat = tab === 'Categorías';

  function limpiar() {
    setNombre('');
    setEdit(null);
    recargar();
  }

  async function guardar() {
    if (!nombre.trim()) return;

    try {
      if (esCat) {
        if (edit) {
          await run('UPDATE categorias SET nombre = ? WHERE id_categoria = ?', [nombre.trim(), edit]);
        } else {
          await run('INSERT INTO categorias (nombre) VALUES (?)', [nombre.trim()]);
        }
      } else {
        if (datos.cats.length === 0) {
          Alert.alert('Faltan datos', 'Primero crea una categoría.');
          return;
        }
        const idCategoria = cat || datos.cats[0].id_categoria;
        if (edit) {
          await run(
            'UPDATE habilidades SET nombre = ?, id_categoria = ? WHERE id_habilidad = ?',
            [nombre.trim(), idCategoria, edit]
          );
        } else {
          await run(
            'INSERT INTO habilidades (id_categoria, nombre) VALUES (?, ?)',
            [idCategoria, nombre.trim()]
          );
        }
      }
      limpiar();
    } catch (error) {
      Alert.alert('No se pudo guardar', 'Ese nombre ya existe.');
    }
  }

  async function borrar(item) {
    if (esCat) {
      const hijas = await one('SELECT COUNT(*) AS n FROM habilidades WHERE id_categoria = ?', [item.id_categoria]);
      if (hijas.n > 0) {
        Alert.alert('No se puede eliminar', 'Tiene habilidades asociadas.');
        return;
      }
      await run('DELETE FROM categorias WHERE id_categoria = ?', [item.id_categoria]);
    } else {
      const servicios = await one('SELECT COUNT(*) AS n FROM servicios WHERE id_habilidad = ?', [item.id_habilidad]);
      if (servicios.n > 0) {
        Alert.alert('No se puede eliminar', 'Tiene servicios asociados.');
        return;
      }
      await run('DELETE FROM habilidades WHERE id_habilidad = ?', [item.id_habilidad]);
    }
    recargar();
  }

  const lista = esCat ? datos.cats : datos.habs;

  return (
    <Screen>
      <Header admin title="Categorías y habilidades" />
      <Tabs
        items={['Categorías', 'Habilidades']}
        active={tab}
        onChange={(t) => {
          setTab(t);
          setNombre('');
          setEdit(null);
        }}
      />
      <Body>
        <Field
          label={`${edit ? 'Editar' : 'Nueva'} ${esCat ? 'categoría' : 'habilidad'}`}
          value={nombre}
          onChangeText={setNombre}
        />
        {!esCat && (
          <>
            <M style={{ marginTop: 12, marginBottom: 8 }}>Categoría</M>
            {datos.cats.length === 0 ? (
              <M>Primero registra una categoría.</M>
            ) : (
              <Chips
                value={cat || datos.cats[0].id_categoria}
                onChange={setCat}
                items={datos.cats.map((c) => ({ k: c.id_categoria, label: c.nombre }))}
              />
            )}
          </>
        )}
        <Row style={{ marginVertical: 14 }}>
          {edit && <Btn kind="ghost" label="Cancelar" onPress={limpiar} />}
          <Btn label={edit ? 'Guardar cambios' : 'Agregar'} onPress={guardar} />
        </Row>
        {lista.length === 0 && <M>No hay registros todavía.</M>}
        {lista.map((x) => (
          <Card key={esCat ? x.id_categoria : x.id_habilidad} dark>
            <T color={colors.textWhite}>{x.nombre}</T>
            {!esCat && <M>Categoría: {x.categoria}</M>}
            <Row style={{ marginTop: 8 }}>
              <Btn
                kind="ghost"
                label="Editar"
                onPress={() => {
                  setEdit(esCat ? x.id_categoria : x.id_habilidad);
                  setNombre(x.nombre);
                  if (!esCat) setCat(x.id_categoria);
                }}
              />
              <Btn kind="danger" label="Eliminar" onPress={() => borrar(x)} />
            </Row>
          </Card>
        ))}
      </Body>
    </Screen>
  );
}
