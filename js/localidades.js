// Filtro, orden y estado de las localidades. Funciones puras.
export const TRIBUNAS = { occidental: 'Occidental', oriental: 'Oriental', sur: 'Sur' };

export function estadoDe({ libres, lleno }) {
  if (libres === 0) return 'agotado';
  return lleno >= 90 ? 'ultimas' : 'disponible';
}

export function visibles(localidades, { tribuna = 'todas', porPrecio = false } = {}) {
  const lista = localidades.filter((l) => tribuna === 'todas' || l.tribuna === tribuna);
  if (!porPrecio) return lista;
  return lista.sort((a, b) =>
    (a.libres === 0) - (b.libres === 0) || a.precio - b.precio);
}
