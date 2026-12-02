import * as repo from '../repositories/usuariosRepository';

// Valida y normaliza los datos. Lanza Error con un mensaje claro si algo falla.
const validar = ({ nombre, edad }) => {
  const nombreLimpio = (nombre ?? '').toString().trim();
  const edadTexto = (edad ?? '').toString().trim();

  if (nombreLimpio.length < 3) {
    throw new Error('El nombre debe tener al menos 3 caracteres');
  }
  if (!/^\d+$/.test(edadTexto)) {
    throw new Error('La edad debe ser un número entero');
  }
  const edadNumero = parseInt(edadTexto, 10);
  if (edadNumero < 1 || edadNumero > 120) {
    throw new Error('La edad debe estar entre 1 y 120');
  }
  return { nombre: nombreLimpio, edad: edadNumero };
};

export const registrarUsuario = async (datos) => {
  const usuario = validar(datos);
  return await repo.crearUsuario(usuario);
};

export const editarUsuario = async (id, datos) => {
  const usuario = validar(datos);
  return await repo.actualizarUsuario(id, usuario);
};

export const borrarUsuario = (id) => repo.eliminarUsuario(id);
export const listarUsuarios = () => repo.obtenerUsuarios();
export const buscarUsuario = (id) => repo.obtenerUsuarioPorId(id);
