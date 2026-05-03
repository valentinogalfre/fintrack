// claves para localStorage
const KEY_TX = 'fintrack:transacciones';
const KEY_USER = 'fintrack:usuario';
const KEY_TEMA = 'fintrack:tema';

const storage = {
  getTransacciones() {
    const raw = localStorage.getItem(KEY_TX);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },
  setTransacciones(lista) {
    localStorage.setItem(KEY_TX, JSON.stringify(lista));
  },

  getUsuario() {
    const raw = localStorage.getItem(KEY_USER);
    return raw ? JSON.parse(raw) : null;
  },
  setUsuario(data) {
    localStorage.setItem(KEY_USER, JSON.stringify(data));
  },

  getTema() {
    return localStorage.getItem(KEY_TEMA) || 'oscuro';
  },
  setTema(valor) {
    localStorage.setItem(KEY_TEMA, valor);
  }
};
