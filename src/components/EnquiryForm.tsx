import { useState, type FormEvent } from 'react';

export function EnquiryForm({ kind }: { kind: 'launch' | 'contact' }) {
  const contact = kind === 'contact';
  const endpoint = import.meta.env.VITE_ODDLY_ENQUIRIES_URL || (import.meta.env.VITE_ODDLY_STATIC !== 'true' ? '/api/enquiries' : '');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const form = event.currentTarget;
    setState('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), kind }),
      });
      const result = await response.json();
      if (!response.ok || result.received !== true) throw new Error('Submission was not received');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }

  if (!endpoint) return <p role="status">{contact ? 'Online enquiries are currently unavailable.' : 'Launch registrations are currently unavailable.'}</p>;

  return (
    <form className="enquiry-form" onSubmit={submit} aria-busy={state === 'sending'}>
      {contact && <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      {contact && <label>Message<textarea name="message" rows={5} required maxLength={3000} /></label>}
      <button className="site-button" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : contact ? 'Send message' : 'Request a launch update'}
      </button>
      {state === 'sent' && <p role="status">{contact ? 'Your message was received.' : 'Your request for an Object 001 launch update was received.'}</p>}
      {state === 'error' && <p role="alert">Your request could not be saved. Please try again.</p>}
    </form>
  );
}
