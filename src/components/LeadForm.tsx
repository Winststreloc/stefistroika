import { useId, useState, type SubmitEvent } from 'react';
import { site } from '../data/site';
import { isPhone } from '../lib/calc';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    ym?: (id: number, method: 'reachGoal', goal: string) => void;
  }
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function LeadForm({ details, withMessage = false, button = 'Жду звонка' }: {
  /** Итог калькулятора, уходит вместе с заявкой */
  details?: string;
  withMessage?: boolean;
  button?: string;
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>('idle');
  const [phoneError, setPhoneError] = useState(false);

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!isPhone(String(data.phone))) {
      setPhoneError(true);
      form.querySelector<HTMLInputElement>('[name=phone]')?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/lead.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, details, page: location.pathname }),
      });
      if (!res.ok || !(await res.json()).ok) throw new Error(`lead ${res.status}`);
    } catch {
      setStatus('error');
      return;
    }
    setStatus('sent');
    try {
      window.gtag?.('event', 'generate_lead');
      if (site.yandexMetrikaId) window.ym?.(site.yandexMetrikaId, 'reachGoal', 'generate_lead');
    } catch {
      // Ошибка счётчика не влияет на уже принятую сервером заявку.
    }
  }

  if (status === 'sent') {
    return <p className="form-done" role="status"><strong>Заявка отправлена.</strong> Мы перезвоним вам. {site.hours}.</p>;
  }

  return (
    <form className="lead-form" onSubmit={submit} noValidate>
      <div className="lead-fields">
        <label htmlFor={`${id}-name`}>Имя
          <input id={`${id}-name`} name="name" autoComplete="name" maxLength={100} />
        </label>
        <label htmlFor={`${id}-phone`}>Телефон
          <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" placeholder="+375 29 000-00-00" maxLength={30}
            aria-invalid={phoneError} aria-describedby={phoneError ? `${id}-err` : undefined} onChange={() => setPhoneError(false)} />
        </label>
      </div>
      {phoneError && <p className="form-error" id={`${id}-err`}>Проверьте номер: нужен код и 7 цифр, например +375 29 904-54-87.</p>}
      {withMessage && (
        <label htmlFor={`${id}-msg`}>Сообщение
          <textarea id={`${id}-msg`} name="message" rows={4} maxLength={1000} />
        </label>
      )}
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Отправляем…' : button}</button>
      {status === 'error' && <p className="form-error" role="alert">Заявка не отправилась. Позвоните нам: <a href={site.phoneHref}>{site.phone}</a>.</p>}
      <p className="form-note">Отправляя заявку, вы соглашаетесь с <a href="/privacy-policy/">политикой конфиденциальности</a>.</p>
    </form>
  );
}
