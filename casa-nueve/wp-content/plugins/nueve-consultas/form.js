// Checks the form in the browser first. WordPress checks everything again on the server.
document.querySelectorAll('.nf').forEach(f => {
  const rules = {
    nombre: v => v.trim() ? '' : 'Escribe tu nombre.',
    telefono: v => /^\+?[\d\s().-]{9,20}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9 ? '' : 'Escribe un teléfono de al menos 9 cifras.',
    correo: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Escribe un correo válido, como ana@ejemplo.es.',
    mensaje: v => v.trim() ? '' : 'Cuéntanos qué necesitas.'
  };
  const el = k => f.querySelector('#nf-' + k);
  const check = k => { const m = rules[k](el(k).value); f.querySelector(`#nf-${k}-e`).textContent = m; m ? el(k).setAttribute('aria-invalid', 'true') : el(k).removeAttribute('aria-invalid'); return !m; };
  Object.keys(rules).forEach(k => el(k).addEventListener('input', () => el(k).hasAttribute('aria-invalid') && check(k)));
  f.addEventListener('submit', e => {
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) { e.preventDefault(); el(bad[0]).focus(); return; }
    if (f.dataset.demo) { e.preventDefault(); location.href = f.dataset.demo; return; } // static preview: nothing is sent
    const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Enviando…';
  });
});
