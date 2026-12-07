(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  const button = form.querySelector('button[type="submit"]');
  button.disabled = false;
  let startedAt = Date.now();
  let pending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    if (Date.now() - startedAt < 2500) {
      status.textContent = 'Please take a moment to review your message, then send it.';
      return;
    }
    pending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    const values = Object.fromEntries(new FormData(form).entries());
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('https://www.gizops.com/api/contact-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ ...values, accountSlug: 'acire-innovations-inc', source: 'website', form_started_at: startedAt, consentToContact: values.consentToContact === 'on' }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Your message could not be sent.');
      // A saved inquiry remains successful even if the notification service is unavailable.
      status.textContent = 'Thank you! We received your message. We’ll respond within 2 business days.';
      form.reset();
      startedAt = Date.now();
    } catch (error) {
      status.textContent = error.name === 'AbortError'
        ? 'We could not confirm receipt. Please try again or email info@acireinnovationsinc.com. Your message is still here.'
        : `${error.message || 'We could not send your message.'} Please try again or email info@acireinnovationsinc.com.`;
    } finally {
      clearTimeout(timeout);
      pending = false;
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
})();
