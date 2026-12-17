/* =============================================================
   Predios Inmobiliarios — Consignación form logic (publicar.js)
   ============================================================= */

const EJ_SERVICE  = 'service_hvem2vy';
const EJ_TEMPLATE = 'template_i4t5yhp';
const EJ_KEY      = 'SY2rTgYN82099IJqX';

let tipoSel  = 'Apartamento';
let modalSel = 'Arriendo';
let secActual = 1;
let fotosB64  = [];

// ---- Tipo inmueble ----
function selTipo(el) {
  document.querySelectorAll('.tipo-card').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  tipoSel = el.dataset.tipo;
}

// ---- Modalidad ----
function selModal(el) {
  document.querySelectorAll('.mchip').forEach(c => c.classList.remove('sel','sel-arr','sel-vac'));
  modalSel = el.dataset.modal;
  if (modalSel === 'Arriendo' || modalSel === 'Arriendo y Venta') el.classList.add('sel-arr');
  else if (modalSel === 'Vacacional') el.classList.add('sel-vac');
  else el.classList.add('sel');
  actualizarCamposPrecio();
}

function actualizarCamposPrecio() {
  document.getElementById('campos-arriendo').style.display =
    (modalSel === 'Arriendo' || modalSel === 'Arriendo y Venta') ? '' : 'none';
  document.getElementById('campos-venta').style.display =
    (modalSel === 'Venta' || modalSel === 'Arriendo y Venta') ? '' : 'none';
  document.getElementById('campos-vacacional').style.display =
    (modalSel === 'Vacacional') ? '' : 'none';
}

// ---- Section navigation ----
function irASec(n) {
  [1, 2, 3, 4, 5].forEach(s => {
    const el = document.getElementById('sec' + s);
    if (el) el.style.display = (s === n) ? '' : 'none';
  });
  document.getElementById('submitArea').style.display = (n === 6) ? '' : 'none';
  secActual = n;

  for (let i = 1; i <= 5; i++) {
    const st = document.getElementById('step-' + i);
    if (!st) continue;
    st.classList.remove('act', 'done');
    if (i < n)      st.classList.add('done');
    else if (i === n) st.classList.add('act');
  }

  const prog = Math.min(Math.round((n / 5) * 100), 100);
  document.getElementById('progressFill').style.width = (n === 6 ? 100 : prog) + '%';

  if (n === 6) generarResumen();
  window.scrollTo({ top: document.getElementById('form-inicio').offsetTop - 70, behavior: 'smooth' });
}

function validarSec2() {
  let ok = true;
  const campos = [
    { id:'pNombre', err:'e-nombre', fn: v => v.trim().length > 2 },
    { id:'pDoc',    err:'e-doc',    fn: v => v.trim().length > 4 },
    { id:'pTel',    err:'e-tel',    fn: v => v.replace(/\D/g,'').length >= 7 },
    { id:'pEmail',  err:'e-email',  fn: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
  ];
  campos.forEach(c => {
    const el = document.getElementById(c.id);
    const valid = c.fn(el.value);
    el.classList.toggle('err', !valid);
    document.getElementById(c.err).classList.toggle('sh', !valid);
    if (!valid) ok = false;
  });
  if (ok) irASec(3);
}

function validarSec3() {
  let ok = true;
  const campos = [
    { id:'iDir',  err:'e-dir',  fn: v => v.trim().length > 5 },
    { id:'iMuni', err:'e-muni', fn: v => v !== '' },
    { id:'iArea', err:'e-area', fn: v => parseFloat(v) > 0 },
  ];
  campos.forEach(c => {
    const el = document.getElementById(c.id);
    const valid = c.fn(el.value);
    el.classList.toggle('err', !valid);
    document.getElementById(c.err).classList.toggle('sh', !valid);
    if (!valid) ok = false;
  });
  if (ok) { actualizarCamposPrecio(); irASec(4); }
}

// ---- Photos ----
function handleFotos(input) {
  const files = Array.from(input.files).slice(0, 8);
  fotosB64 = [];
  const preview = document.getElementById('fotoPreview');
  preview.innerHTML = '';
  document.getElementById('fotoCount').classList.remove('sh');
  let loaded = 0;
  files.forEach(file => {
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = e => {
      fotosB64.push({ name: file.name, data: e.target.result });
      const img = document.createElement('img');
      img.src = e.target.result;
      img.className = 'foto-thumb';
      preview.appendChild(img);
      loaded++;
      document.getElementById('fotoCountTxt').textContent = loaded + ' foto(s) seleccionada(s)';
      if (loaded > 0) document.getElementById('fotoCount').classList.add('sh');
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('submitArea').style.display = '';
  document.getElementById('progressFill').style.width = '100%';
}

// ---- Characteristics ----
function getCaracteristicas() {
  const sel = [];
  for (let i = 1; i <= 12; i++) {
    const cb = document.getElementById('c' + i);
    if (cb && cb.checked) sel.push(cb.value);
  }
  return sel.join(', ') || 'Ninguna seleccionada';
}

// ---- Summary ----
function generarResumen() {
  const nombre = document.getElementById('pNombre').value;
  const tel    = document.getElementById('pTel').value;
  const dir    = document.getElementById('iDir').value;
  const muni   = document.getElementById('iMuni').value;
  const area   = document.getElementById('iArea').value;
  document.getElementById('resumenContent').innerHTML =
    `<strong>Propietario:</strong> ${nombre} · ${tel}<br/>
     <strong>Inmueble:</strong> ${tipoSel} en ${modalSel}<br/>
     <strong>Ubicación:</strong> ${dir}, ${muni}<br/>
     <strong>Área:</strong> ${area} m²`;
}

// ---- Submit ----
async function enviarConsignacion() {
  const consent = document.getElementById('consent');
  if (!consent.checked) {
    document.getElementById('e-consent').classList.add('sh');
    return;
  }
  document.getElementById('e-consent').classList.remove('sh');
  const btn  = document.getElementById('submitBtn');
  const spin = document.getElementById('btnSpin');
  const icon = document.getElementById('btnIcon');
  btn.disabled = true; spin.style.display = 'block'; icon.style.display = 'none';

  const params = {
    tipo_inmueble:   tipoSel,
    modalidad:       modalSel,
    prop_nombre:     document.getElementById('pNombre').value,
    prop_doc:        document.getElementById('pDoc').value,
    prop_tel:        document.getElementById('pTel').value,
    prop_email:      document.getElementById('pEmail').value,
    prop_residencia: document.getElementById('pResidencia').value,
    prop_como:       document.getElementById('pConocio').value,
    inm_dir:         document.getElementById('iDir').value,
    inm_muni:        document.getElementById('iMuni').value,
    inm_barrio:      document.getElementById('iBarrio').value,
    inm_area:        document.getElementById('iArea').value + ' m²',
    inm_areac:       document.getElementById('iAreaC').value + ' m²',
    inm_estrato:     document.getElementById('iEstrato').value,
    inm_hab:         document.getElementById('iHab').value,
    inm_banos:       document.getElementById('iBanos').value,
    inm_garaje:      document.getElementById('iGaraje').value,
    inm_piso:        document.getElementById('iPiso').value || 'N/A',
    inm_antiguedad:  document.getElementById('iAntiguedad').value,
    inm_caract:      getCaracteristicas(),
    precio_canon:    document.getElementById('pCanon').value || 'N/A',
    precio_admon:    document.getElementById('pAdmon').value || 'N/A',
    precio_venta:    document.getElementById('pVenta').value || 'N/A',
    precio_predial:  document.getElementById('pPredial').value || 'N/A',
    precio_noche:    document.getElementById('pNoche').value || 'N/A',
    precio_finsem:   document.getElementById('pFinSem').value || 'N/A',
    capacidad:       document.getElementById('pCapacidad').value || 'N/A',
    disponibilidad:  document.getElementById('pDisponibilidad').value,
    observaciones:   document.getElementById('pObs').value || 'Ninguna',
    fotos_cantidad:  fotosB64.length + ' foto(s)',
    fecha:           new Date().toLocaleDateString('es-CO', { year:'numeric', month:'long', day:'numeric' }),
    to_email:        'prediosinmobiliarios@gmail.com',
  };

  try {
    if (EJ_SERVICE !== 'TU_SERVICE_ID') {
      await emailjs.send(EJ_SERVICE, EJ_TEMPLATE, params);
    }
    document.getElementById('formArea').style.display = 'none';
    document.getElementById('successArea').classList.add('sh');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    showToast('Error al enviar. Contáctanos en prediosinmobiliarios@gmail.com o +57 300 822 9131', 'error');
    btn.disabled = false; spin.style.display = 'none'; icon.style.display = 'block';
  }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  emailjs.init(EJ_KEY);
  actualizarCamposPrecio();

  // If arriving from index with ?modal=venta param
  const p = new URLSearchParams(location.search);
  if (p.get('modal')) {
    const m = p.get('modal');
    document.querySelectorAll('.mchip').forEach(c => {
      if (c.dataset.modal.toLowerCase() === m.toLowerCase()) selModal(c);
    });
  }

  // Tipo card clicks
  document.querySelectorAll('.tipo-card').forEach(card => {
    card.addEventListener('click', () => selTipo(card));
  });

  // Modalidad chip clicks
  document.querySelectorAll('.mchip').forEach(chip => {
    chip.addEventListener('click', () => selModal(chip));
  });

  // Submit button
  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) submitBtn.addEventListener('click', enviarConsignacion);
});
