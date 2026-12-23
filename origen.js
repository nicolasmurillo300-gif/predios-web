/* Recuerda de qué red llegó el visitante (?r=tiktok) y lo agrega al mensaje de WhatsApp. */
(function () {
  const REDES = {
    tiktok: 'TikTok', facebook: 'Facebook', instagram: 'Instagram', marketplace: 'Marketplace',
    google: 'Google', whatsapp: 'WhatsApp', youtube: 'YouTube', volante: 'un volante'
  };
  const CLAVE = 'predios_origen';
  let origen = '';
  try {
    const r = (new URLSearchParams(location.search).get('r') || '').toLowerCase();
    if (Object.hasOwn(REDES, r)) sessionStorage.setItem(CLAVE, r);
    origen = sessionStorage.getItem(CLAVE) || '';
  } catch (e) { /* navegación privada: se sigue sin origen */ }
  if (!Object.hasOwn(REDES, origen)) return;

  const conOrigen = url => {
    const u = new URL(url, location.href);
    if (u.hostname !== 'wa.me') return url;
    const texto = u.searchParams.get('text') || 'Hola, quiero más información';
    const nota = '(Los vi en ' + REDES[origen] + ')';
    if (texto.includes(nota)) return url;
    return u.origin + u.pathname + '?text=' + encodeURIComponent(texto + '\n\n' + nota);
  };

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (a) a.href = conOrigen(a.href);
  }, true);

  const abrir = window.open;
  window.open = function (url, ...resto) {
    return abrir.call(window, typeof url === 'string' && url.includes('wa.me/') ? conOrigen(url) : url, ...resto);
  };
})();
