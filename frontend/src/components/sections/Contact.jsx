import { useEffect, useRef, useState } from 'react';
import ContactCircuit from '../effects/ContactCircuit.jsx';

// Mismos límites que valida el backend (backend/app/validation.py).
const MAX_MB = 5;
const ACCEPT = '.pdf,.docx,.png,.jpg,.jpeg';
const ALLOWED_EXT = ACCEPT.split(',');
// tiempo mínimo de la animación de envío, para que no sea un parpadeo si el servidor responde al instante
const MIN_SENDING_MS = 1100;
const SENT_MS = 3200;

const ICON = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

const LABEL = { idle: 'Enviar mensaje', sending: 'Enviando', sent: 'Mensaje enviado', error: 'Enviar mensaje' };

export default function Contact() {
  const sectionRef = useRef(null);
  const introRef = useRef(null);
  const formRef = useRef(null);
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [phase, setPhase] = useState('idle'); // idle | sending | sent | error
  const resetTimer = useRef(0);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const settle = (next, ms) => {
    clearTimeout(resetTimer.current);
    setPhase(next);
    resetTimer.current = setTimeout(() => setPhase('idle'), ms);
  };

  const onFile = (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) { setFileName(''); return; }
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      input.value = ''; setFileName('');
      setStatus({ type: 'error', text: 'Ese tipo de archivo no se acepta. Usá PDF, Word (.docx) o una imagen PNG o JPG.' });
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      input.value = ''; setFileName('');
      setStatus({ type: 'error', text: `El archivo pesa más de ${MAX_MB} MB. Elegí uno más liviano.` });
      return;
    }
    setFileName(file.name);
    setStatus({ type: '', text: '' });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (phase === 'sending') return;
    const form = formRef.current;
    clearTimeout(resetTimer.current);
    setPhase('sending');
    setStatus({ type: '', text: '' });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    const minWait = new Promise((r) => { setTimeout(r, MIN_SENDING_MS); });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        body: new FormData(form),
        signal: controller.signal,
        credentials: 'omit',
      });
      const data = await res.json().catch(() => ({}));
      await minWait;
      if (res.ok) {
        form.reset(); setFileName('');
        setStatus({ type: 'ok', text: 'Gracias por escribirme. Te respondo a la brevedad.' });
        settle('sent', SENT_MS);
      } else {
        setStatus({ type: 'error', text: data.error || 'No se pudo enviar el mensaje. Probá de nuevo en unos minutos.' });
        settle('error', 600);
      }
    } catch {
      await minWait;
      setStatus({ type: 'error', text: 'No hay conexión con el servidor. Revisá tu conexión y probá de nuevo.' });
      settle('error', 600);
    } finally {
      clearTimeout(timer);
    }
  };

  return (
    <section className={`contact is-${phase}`} id="contacto" ref={sectionRef}>
      <ContactCircuit sectionRef={sectionRef} formRef={formRef} introRef={introRef} />
      <div className="wrap contact-grid">
        <div className="contact-intro" ref={introRef}>
          <h2 className="reveal">¿Tenés una búsqueda abierta o un proyecto?</h2>
          <p className="reveal" style={{ '--d': '.08s' }}>Completá el formulario y te respondo por mail o por teléfono. Si querés, sumá una descripción del puesto o del proyecto.</p>
        </div>
        <form className="form reveal" style={{ '--d': '.12s' }} ref={formRef} onSubmit={onSubmit} aria-busy={phase === 'sending'}>
          {/* trampa para bots: las personas no lo ven ni lo completan */}
          <div className="hp" aria-hidden="true">
            <label>Sitio web<input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <label>Nombre y apellido
            <input type="text" name="nombre" autoComplete="name" required minLength={2} maxLength={100} />
          </label>
          <div className="form-row">
            <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
            <label>Número de contacto
              <input type="tel" name="telefono" autoComplete="tel" inputMode="tel" placeholder="+54 9 11 ..." pattern="[0-9+()\s\-]{6,25}" maxLength={25} />
            </label>
          </div>
          <label>Mensaje<textarea name="mensaje" required minLength={10} maxLength={5000} /></label>
          <label className={`file${fileName ? ' has-file' : ''}`}>
            <span>Adjuntar archivo <small>(opcional, PDF, Word o imagen, hasta {MAX_MB} MB)</small></span>
            <input type="file" name="adjunto" accept={ACCEPT} onChange={onFile} />
            <span className="file-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
              <span>{fileName || 'Elegir archivo'}</span>
            </span>
          </label>
          <button className={`btn primary send is-${phase}`} type="submit" disabled={phase === 'sending'}>
            <span className="send-icon" aria-hidden="true">
              {phase === 'sent' ? (
                <svg {...ICON}><path className="send-check" d="M4 12.5l5 5L20 6.5" /></svg>
              ) : (
                <svg {...ICON}><path d="M14.54 21.69a.5.5 0 0 0 .93-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.03.93l7.93 3.18a2 2 0 0 1 1.11 1.11z" /><path d="m21.85 2.15-10.94 10.94" /></svg>
              )}
            </span>
            <span className="send-label">{LABEL[phase]}</span>
          </button>
          <p className={`form-status ${status.type}`} role="status">{status.text}</p>
        </form>
      </div>
    </section>
  );
}
