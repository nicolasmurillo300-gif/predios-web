/* =============================================================
   Predios Inmobiliarios — Simulador de gastos notariales (simulador.js)
   ============================================================= */

const BORDER_RESET_MS = 2000;

// ---- COP formatters ----
function cop(n) {
  if (n === 0) return '<span class="td-zero">$0</span>';
  return '$' + Math.round(n).toLocaleString('es-CO');
}
function copStr(n) { return '$' + Math.round(n).toLocaleString('es-CO'); }

// ---- Main calculation ----
function calcular() {
  const rawVal = document.getElementById('valorInmueble').value.replace(/\D/g, '');
  const valor  = parseFloat(rawVal) || 0;

  if (valor <= 0) {
    const inp = document.getElementById('valorInmueble');
    inp.style.borderColor = '#ef4444';
    inp.focus();
    setTimeout(() => { inp.style.borderColor = ''; }, BORDER_RESET_MS);
    return;
  }

  const esJuridico = document.querySelector('input[name="vendedorJuridico"]:checked').value === 'si';
  const cancelHipV = document.querySelector('input[name="cancelHipotecaV"]:checked').value  === 'si';
  const cancelAfV  = document.querySelector('input[name="cancelAfectV"]:checked').value     === 'si';
  const constHipC  = document.querySelector('input[name="constHipotecaC"]:checked').value   === 'si';
  const constAfC   = document.querySelector('input[name="constAfectC"]:checked').value      === 'si';

  // Notaría: compraventa 0.3% → 50/50
  const notariales = valor * 0.003;
  const not_v = notariales / 2;
  const not_c = notariales / 2;

  // Retención en la fuente 1% → solo vendedor (no aplica si jurídico)
  const retencion_v = esJuridico ? 0 : valor * 0.01;
  const retencion_c = 0;

  // Otros gastos fijos (copias, folios)
  const otros_v = 100000;
  const otros_c = 100000;

  // Hipoteca 0.3%
  const hipoteca_base = valor * 0.003;
  let hipoteca_v, hipoteca_c;
  if (cancelHipV && constHipC)    { hipoteca_v = hipoteca_base / 2; hipoteca_c = hipoteca_base / 2; }
  else if (cancelHipV)            { hipoteca_v = hipoteca_base;     hipoteca_c = 0; }
  else if (constHipC)             { hipoteca_v = 0;                 hipoteca_c = hipoteca_base; }
  else                            { hipoteca_v = 0;                 hipoteca_c = 0; }

  // Afectación vivienda familiar (tarifa fija ~$320.000)
  const afect_base = 320000;
  const afect_v = cancelAfV ? afect_base : 0;
  const afect_c = constAfC  ? afect_base : 0;

  // IVA 19% sobre notariales + hipoteca + afectación
  const iva_v = (not_v + hipoteca_v + afect_v) * 0.19;
  const iva_c = (not_c + hipoteca_c + afect_c) * 0.19;

  const subNot_v = not_v + retencion_v + otros_v + hipoteca_v + afect_v + iva_v;
  const subNot_c = not_c + retencion_c + otros_c + hipoteca_c + afect_c + iva_c;

  // Beneficencia 1% → comprador
  const benef_c = valor * 0.01;
  // Registro 0.91% → comprador
  const reg_c = valor * 0.0091;
  // Timbre 1.5% → solo si valor ≥ $941.300.000, 50/50
  const LIMITE_TIMBRE = 941300000;
  const timbre_v = valor >= LIMITE_TIMBRE ? (valor * 0.015) / 2 : 0;
  const timbre_c = valor >= LIMITE_TIMBRE ? (valor * 0.015) / 2 : 0;

  const subBen_v = timbre_v;
  const subBen_c = benef_c + reg_c + timbre_c;

  const totalV = subNot_v + subBen_v;
  const totalC = subNot_c + subBen_c;
  const totalG = totalV + totalC;

  // Render tabla notaría
  const rowsNot = [
    { concepto:'Gastos compraventa notariales <em style="color:var(--gray);font-size:.78rem">(Aprox. 0.3%)</em>', v:not_v, c:not_c },
    { concepto:'Retención en la Fuente 1% <em style="color:var(--gray);font-size:.78rem">'+(esJuridico?'(No aplica — vendedor es jurídico)':'(Solo vendedor)')+'</em>', v:retencion_v, c:retencion_c },
    { concepto:'Otros gastos <em style="color:var(--gray);font-size:.78rem">(copias, folios aprox.)</em>', v:otros_v, c:otros_c },
    { concepto:'<strong>Cancelación/constitución hipoteca</strong> <em style="color:var(--gray);font-size:.78rem">(0.3%)</em>', v:hipoteca_v, c:hipoteca_c },
    { concepto:'<strong>Cancelación/constitución afectación</strong> <em style="color:var(--gray);font-size:.78rem">vivienda familiar</em>', v:afect_v, c:afect_c },
    { concepto:'IVA del 19%', v:iva_v, c:iva_c },
  ];

  document.getElementById('tbodyNotaria').innerHTML = rowsNot.map(r => `
    <tr>
      <td style="text-align:left">${r.concepto}</td>
      <td class="td-vend">${cop(r.v)}</td>
      <td class="td-comp">${cop(r.c)}</td>
      <td class="td-tot">${cop(r.v + r.c)}</td>
    </tr>
  `).join('') + `
    <tr class="subtotal">
      <td>TOTAL GASTOS NOTARIALES APROXIMADOS</td>
      <td style="color:#059669">${copStr(subNot_v)}</td>
      <td style="color:#2563eb">${copStr(subNot_c)}</td>
      <td>${copStr(subNot_v + subNot_c)}</td>
    </tr>
  `;

  // Render tabla beneficencia
  const rowsBen = [
    { concepto:'Gastos de beneficencia compra <em style="color:var(--gray);font-size:.78rem">(Aprox. 1%)</em>', v:0, c:benef_c },
    { concepto:'Gastos de registro compra <em style="color:var(--gray);font-size:.78rem">(Aprox. 0.91%)</em>', v:0, c:reg_c },
    { concepto:'Impuesto de timbre <em style="color:var(--gray);font-size:.78rem">(1.5% — solo si valor ≥ $941.300.000)</em>', v:timbre_v, c:timbre_c },
  ];

  document.getElementById('tbodyBeneficencia').innerHTML = rowsBen.map(r => `
    <tr>
      <td style="text-align:left">${r.concepto}</td>
      <td class="td-vend">${cop(r.v)}</td>
      <td class="td-comp">${cop(r.c)}</td>
      <td class="td-tot">${cop(r.v + r.c)}</td>
    </tr>
  `).join('') + `
    <tr class="subtotal">
      <td>TOTAL GASTOS BENEFICENCIA Y REGISTRO</td>
      <td style="color:#059669">${copStr(subBen_v)}</td>
      <td style="color:#2563eb">${copStr(subBen_c)}</td>
      <td>${copStr(subBen_v + subBen_c)}</td>
    </tr>
    <tr class="gran-total">
      <td>GRAN TOTAL GASTOS NOTARIALES + BENEFICENCIA Y REGISTRO</td>
      <td>${copStr(totalV)}</td>
      <td>${copStr(totalC)}</td>
      <td>${copStr(totalG)}</td>
    </tr>
  `;

  // Summary cards
  document.getElementById('totalVendedor').textContent  = copStr(totalV);
  document.getElementById('totalComprador').textContent = copStr(totalC);
  document.getElementById('totalGeneral').textContent   = copStr(totalG);
  document.getElementById('granTotal').textContent      = copStr(totalG);

  const res = document.getElementById('resultados');
  res.classList.add('show');
  setTimeout(() => res.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

  window._lastCalc = { valor, totalV, totalC, totalG };
}

// ---- Print ----
function imprimirPDF() { window.print(); }

// ---- Share via WhatsApp ----
function compartirWA() {
  const d = window._lastCalc;
  if (!d) { showToast('Primero calcula los gastos.', 'warning'); return; }
  const msg =
    `Hola, calculé los gastos de compraventa con el simulador de Predios Inmobiliarios:\n\n` +
    `🏠 Valor inmueble: $${d.valor.toLocaleString('es-CO')}\n` +
    `💰 Vendedor paga: $${Math.round(d.totalV).toLocaleString('es-CO')}\n` +
    `💰 Comprador paga: $${Math.round(d.totalC).toLocaleString('es-CO')}\n` +
    `📊 Total: $${Math.round(d.totalG).toLocaleString('es-CO')}\n\n` +
    `¿Me pueden ayudar con más información?`;
  window.open('https://wa.me/573008229131?text=' + encodeURIComponent(msg), '_blank');
}
