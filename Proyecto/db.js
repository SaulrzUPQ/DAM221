import * as SQLite from 'expo-sqlite';
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';

export function hoy() {
  return new Date().toISOString().slice(0, 10);
}

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  contrasena TEXT NOT NULL,
  telefono TEXT,
  rol TEXT NOT NULL DEFAULT 'Usuario',
  saldo_creditos REAL NOT NULL DEFAULT 2,
  estatus TEXT NOT NULL DEFAULT 'Activo',
  fecha_registro TEXT
);
CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS habilidades (
  id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
  id_categoria INTEGER NOT NULL REFERENCES categorias(id_categoria),
  nombre TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS servicios (
  id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  id_habilidad INTEGER NOT NULL REFERENCES habilidades(id_habilidad),
  titulo TEXT NOT NULL,
  descripcion TEXT,
  horas_credito REAL NOT NULL,
  estatus TEXT NOT NULL DEFAULT 'Pendiente'
);
CREATE TABLE IF NOT EXISTS solicitudes (
  id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
  id_servicio INTEGER NOT NULL REFERENCES servicios(id_servicio),
  id_solicitante INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  fecha_solicitud TEXT,
  horas REAL NOT NULL,
  estatus TEXT NOT NULL DEFAULT 'Pendiente'
);
CREATE TABLE IF NOT EXISTS intercambios (
  id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
  id_solicitud INTEGER NOT NULL UNIQUE REFERENCES solicitudes(id_solicitud),
  fecha_intercambio TEXT,
  horas_realizadas REAL NOT NULL,
  estatus TEXT NOT NULL DEFAULT 'En proceso'
);
CREATE TABLE IF NOT EXISTS creditos (
  id_credito INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  id_intercambio INTEGER,
  tipo TEXT NOT NULL,
  cantidad REAL NOT NULL,
  fecha TEXT
);
CREATE TABLE IF NOT EXISTS calificaciones (
  id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT,
  id_intercambio INTEGER NOT NULL,
  id_evaluador INTEGER NOT NULL,
  id_evaluado INTEGER NOT NULL,
  puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario TEXT,
  fecha TEXT
);
CREATE TABLE IF NOT EXISTS favoritos (
  id_favorito INTEGER PRIMARY KEY AUTOINCREMENT,
  id_usuario INTEGER NOT NULL,
  id_servicio INTEGER NOT NULL,
  UNIQUE (id_usuario, id_servicio)
);
CREATE TABLE IF NOT EXISTS reportes (
  id_reporte INTEGER PRIMARY KEY AUTOINCREMENT,
  id_reportante INTEGER NOT NULL,
  id_usuario_reportado INTEGER NOT NULL,
  id_servicio INTEGER,
  motivo TEXT NOT NULL,
  estatus TEXT NOT NULL DEFAULT 'Abierto',
  fecha TEXT
);
`;

const DATOS_INICIALES = `
INSERT INTO usuarios (nombre, correo, contrasena, telefono, rol, saldo_creditos, estatus, fecha_registro) VALUES
('Administrador General', 'admin@upq.edu.mx', '123456', '4421000001', 'Administrador', 2, 'Activo', '2026-11-01'),
('Carlos Ramirez', 'carlos@upq.edu.mx', '123456', '4421000002', 'Usuario', 4, 'Activo', '2026-11-02'),
('Laura Gomez', 'laura@upq.edu.mx', '123456', '4421000003', 'Usuario', 2, 'Activo', '2026-11-03');

INSERT INTO categorias (nombre) VALUES
('Tecnología'),
('Asesorías');

INSERT INTO habilidades (id_categoria, nombre) VALUES
(1, 'Desarrollo web'),
(2, 'Matemáticas');

INSERT INTO servicios (id_usuario, id_habilidad, titulo, descripcion, horas_credito, estatus) VALUES
(2, 1, 'Creación de páginas web', 'Apoyo con HTML, CSS y JavaScript básico', 2, 'Validado'),
(3, 2, 'Asesoría de álgebra', 'Repaso de ecuaciones y ejercicios para examen', 1, 'Pendiente');

INSERT INTO solicitudes (id_servicio, id_solicitante, fecha_solicitud, horas, estatus) VALUES
(1, 3, '2026-11-05', 2, 'Aceptada');

INSERT INTO intercambios (id_solicitud, fecha_intercambio, horas_realizadas, estatus) VALUES
(1, '2026-11-06', 2, 'Completado');

INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES
(2, 1, 'Ganado', 2, '2026-11-06'),
(3, 1, 'Gastado', 2, '2026-11-06');

INSERT INTO calificaciones (id_intercambio, id_evaluador, id_evaluado, puntuacion, comentario, fecha) VALUES
(1, 3, 2, 5, 'Excelente explicación y puntualidad', '2026-11-06');

INSERT INTO favoritos (id_usuario, id_servicio) VALUES
(3, 1);

INSERT INTO reportes (id_reportante, id_usuario_reportado, id_servicio, motivo, estatus, fecha) VALUES
(3, 2, 1, 'Retraso de 10 minutos en la sesión acordada', 'Abierto', '2026-11-07');
`;

let _dbPromise = null;
let _usuarioActual = null;

export function getUsuario() {
  return _usuarioActual;
}

export function setUsuario(usuario) {
  _usuarioActual = usuario;
}

export function db() {
  if (!_dbPromise) {
    _dbPromise = (async () => {
      const d = await SQLite.openDatabaseAsync('banco_tiempo_v2.db');
      await d.execAsync(SCHEMA);

      const totalUsuarios = await d.getFirstAsync('SELECT COUNT(*) AS n FROM usuarios');
      if (totalUsuarios.n === 0) {
        await d.execAsync(DATOS_INICIALES);
      }
      return d;
    })();
  }
  return _dbPromise;
}

export async function q(sql, params = []) {
  const database = await db();
  return database.getAllAsync(sql, params);
}

export async function one(sql, params = []) {
  const database = await db();
  return database.getFirstAsync(sql, params);
}

export async function run(sql, params = []) {
  const database = await db();
  return database.runAsync(sql, params);
}

export function useData(fn, deps = []) {
  const [datos, setDatos] = useState(null);

  const cargar = useCallback(() => {
    fn()
      .then((res) => setDatos(res))
      .catch((error) => console.log(error));
  }, deps);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  return [datos, cargar];
}

export async function completarIntercambio(id) {
  const d = await db();
  const intercambio = await d.getFirstAsync(
    `SELECT i.estatus, i.horas_realizadas AS horas, sol.id_solicitante AS sol, s.id_usuario AS prest
     FROM intercambios i
     JOIN solicitudes sol ON i.id_solicitud = sol.id_solicitud
     JOIN servicios s ON sol.id_servicio = s.id_servicio
     WHERE i.id_intercambio = ?`,
    [id]
  );

  if (!intercambio || intercambio.estatus !== 'En proceso') {
    return 'El intercambio no está en proceso.';
  }

  const solicitante = await d.getFirstAsync(
    'SELECT saldo_creditos FROM usuarios WHERE id_usuario = ?',
    [intercambio.sol]
  );

  if (!solicitante || solicitante.saldo_creditos < intercambio.horas) {
    return 'Saldo de créditos insuficiente.';
  }

  await d.withTransactionAsync(async () => {
    await d.runAsync(
      'UPDATE usuarios SET saldo_creditos = saldo_creditos - ? WHERE id_usuario = ?',
      [intercambio.horas, intercambio.sol]
    );
    await d.runAsync(
      'UPDATE usuarios SET saldo_creditos = saldo_creditos + ? WHERE id_usuario = ?',
      [intercambio.horas, intercambio.prest]
    );
    await d.runAsync(
      'INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES (?, ?, ?, ?, ?)',
      [intercambio.sol, id, 'Gastado', intercambio.horas, hoy()]
    );
    await d.runAsync(
      'INSERT INTO creditos (id_usuario, id_intercambio, tipo, cantidad, fecha) VALUES (?, ?, ?, ?, ?)',
      [intercambio.prest, id, 'Ganado', intercambio.horas, hoy()]
    );
    await d.runAsync(
      "UPDATE intercambios SET estatus = 'Completado' WHERE id_intercambio = ?",
      [id]
    );
  });

  return 'ok';
}
