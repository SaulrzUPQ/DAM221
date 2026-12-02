import * as SQLite from 'expo-sqlite';

let dbPromise = null;

// Conexión única (singleton) reutilizada por todo el proyecto
export const getDb = () => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('usuariosApp.db');
  }
  return dbPromise;
};

// Crea las tablas si no existen
export const initDatabase = async () => {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      edad INTEGER NOT NULL
    );
  `);
};
