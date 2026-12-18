// Formulaire de candidature : POST FormData vers le webhook n8n, honeypot, état d'envoi,
// vraie erreur si le réseau ou le serveur échoue (jamais de faux succès), puis page merci.
import { track } from './track';
import { getCanal, getReferrer, getUtm } from './attribution';

const TIMEOUT_MS = 20000;

document.querySelectorAll<HTMLFormElement>('form[data-form="candidature"]').forEach((form) => {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const label = submit?.querySelector('[data-label]');
  const idleText = label?.textContent ?? '';
  const merci = form.dataset.merci || '/rejoindre/merci';

  // Terrain présélectionné quand on arrive d'une page terrain (?terrain=slug)
  const slug = new URLSearchParams(location.search).get('terrain');
  if (slug && /^[a-z-]+$/.test(slug)) {
    const opt = form.querySelector<HTMLOptionElement>(`select[name="terrain"] option[data-slug="${slug}"]`);
    if (opt) opt.selected = true;
  }

  const setStatus = (msg: string) => {
    if (!status) return;
    status.textContent = msg;
    status.hidden = !msg;
    if (msg) status.focus();
  };

  const setSending = (on: boolean) => {
    if (!submit) return;
    submit.disabled = on;
    submit.setAttribute('aria-busy', String(on));
    if (label) label.textContent = on ? 'Envoi en cours…' : idleText;
  };

  // Messages d'erreur en français sur les champs invalides
  form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea').forEach((el) => {
    el.addEventListener('invalid', () => {
      el.setAttribute('aria-invalid', 'true');
      const err = document.getElementById(`${el.name}-err`);
      if (err) {
        err.textContent = el.dataset.msg || 'Ce champ est à compléter.';
        err.hidden = false;
      }
    });
    el.addEventListener('input', () => {
      if (el.checkValidity()) {
        el.removeAttribute('aria-invalid');
        const err = document.getElementById(`${el.name}-err`);
        if (err) err.hidden = true;
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('');
    if (!form.checkValidity()) {
      const first = form.querySelector<HTMLElement>(':invalid');
      form.reportValidity();
      first?.focus();
      return;
    }

    // Honeypot rempli : c'est un robot, on ne transmet rien.
    const trap = form.querySelector<HTMLInputElement>('input[name="website"]');
    if (trap && trap.value) {
      location.assign(merci);
      return;
    }

    const data = new FormData(form);
    const utm = getUtm();
    Object.entries(utm).forEach(([k, v]) => { if (v) data.set(k, v); });
    data.set('canal', getCanal());
    data.set('source_url', location.href);
    data.set('source_referrer', getReferrer());
    data.set('timestamp', new Date().toISOString());
    data.set('_js', '1');

    setSending(true);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track('generate_lead', { form: form.dataset.form, lead_magnet: data.get('lead_magnet'), terrain: data.get('terrain') });
      location.assign(merci);
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setStatus(
        aborted
          ? "L'envoi prend trop de temps. Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, écrivez-moi à contact@growthconsult.net."
          : "L'envoi n'a pas abouti (connexion ou serveur). Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, écrivez-moi à contact@growthconsult.net."
      );
      track('form_error', { form: form.dataset.form, reason: aborted ? 'timeout' : String(err).slice(0, 60) });
      setSending(false);
    } finally {
      window.clearTimeout(timer);
    }
  });
});
