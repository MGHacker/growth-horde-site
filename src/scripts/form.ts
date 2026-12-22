// Formulaires du site (fiche freelance, besoin d'entreprise) : POST FormData vers le webhook n8n, champ piège, état d'envoi,
// vraie erreur si le réseau ou le serveur échoue (jamais de faux succès), puis page merci.
// Ce qui change d'un formulaire à l'autre est écrit dans ses attributs data-* : page merci, événement, texte de l'email de secours.
import { track } from './track';
import { getCanal, getReferrer, getUtm } from './attribution';

const TIMEOUT_MS = 20000;

document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const label = submit?.querySelector('[data-label]');
  const idleText = label?.textContent ?? '';
  const merci = form.dataset.merci || '/';
  form.noValidate = true;

  // Terrain présélectionné quand on arrive d'une page terrain (?terrain=slug), nom de la personne qui a partagé le lien (?apporteur=nom)
  const params = new URLSearchParams(location.search);
  const slug = params.get('terrain');
  if (slug && /^[a-z-]+$/.test(slug)) {
    const opt = form.querySelector<HTMLOptionElement>(`select[name="terrain"] option[data-slug="${slug}"]`);
    if (opt) opt.selected = true;
  }
  const apporteur = form.querySelector<HTMLInputElement>('input[name="apporteur"]');
  if (apporteur && !apporteur.value) apporteur.value = (params.get('apporteur') || '').slice(0, 80);

  const setStatus = (msg: string) => {
    if (!status) return;
    status.textContent = msg;
    status.hidden = !msg;
    if (msg) status.focus();
  };

  // Envoi impossible (n8n ou réseau en panne) : ce qui est déjà rempli part par email ou se copie, sans rien retaper.
  // Les champs repris portent data-mail (leur libellé dans l'email).
  const secours = form.querySelector<HTMLElement>('[data-form-secours]');
  const lienMail = secours?.querySelector<HTMLAnchorElement>('[data-form-mail]');
  const copie = secours?.querySelector<HTMLElement>('[data-form-copie]');
  const texteEmail = (max: number) => {
    const d = new FormData(form);
    const lignes = [...form.querySelectorAll<HTMLInputElement>('[data-mail]')].flatMap((el) => {
      const brut = String(d.get(el.name) || '').trim();
      const v = el.type === 'date' ? brut.split('-').reverse().join('/') : brut;
      return v ? [`${el.dataset.mail} : ${v.length > max ? `${v.slice(0, max)}… (à compléter)` : v}`] : [];
    });
    const fin = form.dataset.mailFin;
    return ['Bonjour Mehdi,', '', form.dataset.mailIntro || '', '', ...lignes, ...(fin ? ['', fin] : [])].join('\r\n');
  };
  const proposerEmail = (on: boolean) => {
    if (!secours || !lienMail) return;
    if (copie) copie.textContent = '';
    // Certaines messageries coupent les liens trop longs : un texte long est limité ici, le bouton « Copier » donne tout.
    if (on) lienMail.href = `${lienMail.href.split('?')[0]}?subject=${encodeURIComponent(form.dataset.mailSujet || '')}&body=${encodeURIComponent(texteEmail(500))}`;
    secours.hidden = !on;
  };
  secours?.querySelector('[data-form-copier]')?.addEventListener('click', async () => {
    if (!copie) return;
    try {
      await navigator.clipboard.writeText(texteEmail(Infinity));
      copie.textContent = 'Copié. Collez-le dans un email à contact@growthconsult.net.';
    } catch { copie.textContent = 'La copie a échoué : utilisez le bouton email.'; }
  });

  const setSending = (on: boolean) => {
    if (!submit) return;
    submit.disabled = on;
    submit.setAttribute('aria-busy', String(on));
    if (label) label.textContent = on ? 'Envoi en cours…' : idleText;
  };

  window.addEventListener('pageshow', (e) => { if (e.persisted) setSending(false); });
  const lien = form.querySelector<HTMLInputElement>('input[name="site_web"]');
  const completerLien = () => { if (lien && lien.value.trim() && !/^https?:\/\//i.test(lien.value.trim())) lien.value = 'https://' + lien.value.trim(); };
  lien?.addEventListener('change', completerLien);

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
        form.querySelectorAll(`[name="${el.name}"]`).forEach((x) => x.removeAttribute('aria-invalid'));
        const err = document.getElementById(`${el.name}-err`);
        if (err) err.hidden = true;
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('');
    proposerEmail(false);
    completerLien();
    if (!form.checkValidity()) {
      const first = form.querySelector<HTMLElement>(':invalid');
      track('form_invalid', { form: form.dataset.form, champ: (first as HTMLInputElement | null)?.name || '' });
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
    const ref = getReferrer();
    data.set('source_referrer', ref === 'direct' ? '' : ref);
    data.set('timestamp', new Date().toISOString());
    data.set('_js', '1');

    setSending(true);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, signal: ctrl.signal });
      if (res.status === 400) { setStatus('Il manque une information : vérifiez les champs obligatoires, puis renvoyez.'); setSending(false); return; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track(form.dataset.evenement || 'generate_lead', { form: form.dataset.form, lead_magnet: data.get('lead_magnet'), terrain: data.get('terrain'), canal: data.get('canal') });
      location.assign(merci);
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setStatus(
        aborted
          ? "L'envoi prend trop de temps. Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, envoyez-moi le même texte par email à contact@growthconsult.net, avec les boutons ci-dessous."
          : "L'envoi n'a pas abouti (connexion ou serveur). Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, envoyez-moi le même texte par email à contact@growthconsult.net, avec les boutons ci-dessous."
      );
      proposerEmail(true);
      track('form_error', { form: form.dataset.form, reason: aborted ? 'timeout' : String(err).slice(0, 60) });
      setSending(false);
    } finally {
      window.clearTimeout(timer);
    }
  });
});
