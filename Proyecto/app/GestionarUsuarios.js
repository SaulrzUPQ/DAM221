import React, { useState } from 'react';
import { Text, Alert } from 'react-native';
import { Screen, Header, Body, Tabs, Card, T, M, Row, Btn, Field, Cargando } from '../components';
import { colors } from '../theme';
import { q, one, run, useData, hoy, getUsuario } from '../db';

export default function GestionarUsuarios() {
  const adminActual = getUsuario();
  const [tab, setTab] = useState('Activos');
  const [form, setForm] = useState(null);
  const [lista, recargar] = useData(() => q('SELECT * FROM usuarios ORDER BY id_usuario'), []);

  if (!lista) return <Cargando admin title="Gestionar usuarios" />;

  const filtrados = lista.filter((u) => {
    if (tab === 'Todos') return true;
    if (tab === 'Activos') return u.estatus === 'Activo';
    return u.estatus === 'Suspendido';
  });

  function abrirNuevo() {
    setForm({ id_usuario: null, nombre: '', correo: '', rol: 'Usuario', estatus: 'Activo' });
  }

  async function guardar() {
    if (!form.nombre.trim() || !form.correo.trim()) {
      Alert.alert('Faltan datos', 'Nombre y correo son obligatorios.');
      return;
    }

    if (adminActual && form.id_usuario === adminActual.id_usuario && form.estatus === 'Suspendido') {
      Alert.alert('Acción no permitida', 'No puedes suspender tu propia cuenta mientras tienes la sesión abierta.');
      return;
    }

    try {
      if (form.id_usuario) {
        await run(
          'UPDATE usuarios SET nombre = ?, correo = ?, rol = ?, estatus = ? WHERE id_usuario = ?',
          [form.nombre.trim(), form.correo.trim().toLowerCase(), form.rol, form.estatus, form.id_usuario]
        );
      } else {
        await run(
          'INSERT INTO usuarios (nombre, correo, contrasena, rol, estatus, fecha_registro) VALUES (?, ?, ?, ?, ?, ?)',
          [form.nombre.trim(), form.correo.trim().toLowerCase(), '123456', form.rol, form.estatus, hoy()]
        );
      }
      setForm(null);
      recargar();
    } catch (error) {
      Alert.alert('No se pudo guardar', 'Ese correo ya está registrado.');
    }
  }

  function borrar(usuario) {
    if (adminActual && usuario.id_usuario === adminActual.id_usuario) {
      Alert.alert('Acción no permitida', 'No puedes eliminar tu propia cuenta mientras tienes la sesión abierta.');
      return;
    }

    Alert.alert('Eliminar usuario', `¿Eliminar a ${usuario.nombre}?`, [
      { text: 'Cancelar' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const servs = await one('SELECT COUNT(*) AS n FROM servicios WHERE id_usuario = ?', [usuario.id_usuario]);
          const sols = await one('SELECT COUNT(*) AS n FROM solicitudes WHERE id_solicitante = ?', [usuario.id_usuario]);
          const cals = await one(
            'SELECT COUNT(*) AS n FROM calificaciones WHERE id_evaluador = ? OR id_evaluado = ?',
            [usuario.id_usuario, usuario.id_usuario]
          );
          const reps = await one(
            'SELECT COUNT(*) AS n FROM reportes WHERE id_reportante = ? OR id_usuario_reportado = ?',
            [usuario.id_usuario, usuario.id_usuario]
          );
          if (servs.n > 0 || sols.n > 0 || cals.n > 0 || reps.n > 0) {
            Alert.alert('No se puede eliminar', 'Tiene historial en el sistema. Mejor márcalo como Suspendido.');
            return;
          }
          await run('DELETE FROM creditos WHERE id_usuario = ?', [usuario.id_usuario]);
          await run('DELETE FROM favoritos WHERE id_usuario = ?', [usuario.id_usuario]);
          await run('DELETE FROM usuarios WHERE id_usuario = ?', [usuario.id_usuario]);
          recargar();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Header admin title="Gestionar usuarios" />
      <Tabs items={['Activos', 'Inactivos', 'Todos']} active={tab} onChange={setTab} />
      <Body>
        {form ? (
          <>
            <T color={colors.textWhite} style={{ marginTop: 12 }}>
              {form.id_usuario ? 'Editar usuario' : 'Nuevo usuario'}
            </T>
            <Field label="Nombre" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v })} />
            <Field label="Correo" autoCapitalize="none" value={form.correo} onChangeText={(v) => setForm({ ...form, correo: v })} />
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 14, marginBottom: 6 }}>Rol</Text>
            <Row>
              {['Usuario', 'Administrador'].map((v) => (
                <Btn key={v} kind={form.rol === v ? 'primary' : 'ghost'} label={v} onPress={() => setForm({ ...form, rol: v })} />
              ))}
            </Row>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 14, marginBottom: 6 }}>Estatus</Text>
            <Row>
              {['Activo', 'Suspendido'].map((v) => (
                <Btn key={v} kind={form.estatus === v ? 'primary' : 'ghost'} label={v} onPress={() => setForm({ ...form, estatus: v })} />
              ))}
            </Row>
            {!form.id_usuario && <M style={{ marginTop: 12 }}>La contraseña inicial será 123456.</M>}
            <Row style={{ marginTop: 22 }}>
              <Btn kind="ghost" label="Cancelar" onPress={() => setForm(null)} />
              <Btn kind="success" label="Guardar" onPress={guardar} />
            </Row>
          </>
        ) : (
          <>
            <Row style={{ marginVertical: 12 }}>
              <Btn label="Nuevo usuario" onPress={abrirNuevo} />
            </Row>
            {filtrados.length === 0 && <M>No hay usuarios en esta lista.</M>}
            {filtrados.map((u) => (
              <Card key={u.id_usuario} dark>
                <Row>
                  <T color={colors.textWhite}>{u.nombre}</T>
                  <T color={u.estatus === 'Activo' ? colors.success : colors.danger}>{u.estatus}</T>
                </Row>
                <M>{u.correo}, {u.rol}, {u.saldo_creditos} h</M>
                <Row style={{ marginTop: 10 }}>
                  <Btn kind="ghost" label="Editar" onPress={() => setForm(u)} />
                  <Btn kind="danger" label="Eliminar" onPress={() => borrar(u)} />
                </Row>
              </Card>
            ))}
          </>
        )}
      </Body>
    </Screen>
  );
}
