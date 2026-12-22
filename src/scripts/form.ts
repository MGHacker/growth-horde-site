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
  form.noValidate = true;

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

  // Envoi impossible (n8n ou réseau en panne) : la fiche déjà remplie part par email, sans rien retaper.
  const secours = form.querySelector<HTMLElement>('[data-form-secours]');
  const proposerEmail = (on: boolean) => {
    const lienMail = secours?.querySelector<HTMLAnchorElement>('[data-form-mail]');
    if (!secours || !lienMail) return;
    if (on) {
      const d = new FormData(form);
      const v = (nom: string) => String(d.get(nom) || '').trim();
      const lignes = [
        'Bonjour Mehdi,', '', "Le formulaire de growth-horde.com n'a pas pu envoyer ma fiche. La voici.", '',
        `Prénom : ${v('prenom')}`, `Email : ${v('email')}`, `Terrain : ${v('terrain')}`, `TJM minimum : ${v('tjm_min')} € HT par jour`,
        `Forfait : ${v('forfait')}`, `Rythme : ${v('rythme')}`, `Disponibilité : ${v('disponibilite')}`, `Statut : ${v('statut')}`,
        `Ville : ${v('ville')}`, `Préférence de travail : ${v('remote_pref')}`, `Lien : ${v('site_web')}`,
        // Certaines messageries coupent les liens trop longs : la preuve est limitée, la personne complète dans son email.
        ...(v('preuve') ? [`Preuve : ${v('preuve').slice(0, 500)}`] : []), '',
        "J'ai coché la case d'accord du formulaire.",
      ];
      lienMail.href = `${lienMail.href.split('?')[0]}?subject=${encodeURIComponent('Ma fiche pour la Growth Horde')}&body=${encodeURIComponent(lignes.join('\r\n'))}`;
    }
    secours.hidden = !on;
  };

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
      if (res.status === 400) { setStatus("Il manque une information : vérifiez votre prénom, votre email, votre terrain et la case d'accord, puis renvoyez."); setSending(false); return; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track('generate_lead', { form: form.dataset.form, lead_magnet: data.get('lead_magnet'), terrain: data.get('terrain'), canal: data.get('canal') });
      location.assign(merci);
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setStatus(
        aborted
          ? "L'envoi prend trop de temps. Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, envoyez-moi la même fiche par email à contact@growthconsult.net, avec le bouton ci-dessous."
          : "L'envoi n'a pas abouti (connexion ou serveur). Vos réponses sont toujours là : réessayez dans un instant. Si ça bloque encore, envoyez-moi la même fiche par email à contact@growthconsult.net, avec le bouton ci-dessous."
      );
      proposerEmail(true);
      track('form_error', { form: form.dataset.form, reason: aborted ? 'timeout' : String(err).slice(0, 60) });
      setSending(false);
    } finally {
      window.clearTimeout(timer);
    }
  });
});
