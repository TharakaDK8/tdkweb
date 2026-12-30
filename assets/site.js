{
const $ = id => document.getElementById(id);
const EMAIL = 'tharakadk96@gmail.com';
const WHATSAPP = '94789494463';
const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches;

// The send buttons are ordinary links. As the visitor types, the links are
// updated so WhatsApp or email opens with the message already written.
const update = () => {
  const name = $('who').value.trim(), topic = $('topic').value, message = $('msg').value.trim();
  const about = topic === 'Something else' ? 'Website enquiry' : topic;
  const subject = encodeURIComponent(`${about}: ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name}`.replace(/\r?\n/g, '\r\n'));
  const mailto = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  $('wa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi Tharaka, I'm ${name}.\n${about}\n\n${message}`)}`;
  $('app').href = mailto;
  // Computers often have no email app set up, so open Gmail in the browser there
  $('mail').href = desktop ? `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${subject}&body=${body}` : mailto;
};
if (desktop) { $('mail').target = '_blank'; $('mail').rel = 'noopener'; $('other').hidden = false; }
$('form').addEventListener('input', update);

const send = text => e => {
  if (!$('form').reportValidity()) { e.preventDefault(); return; }
  update();
  $('status').textContent = text;
};
$('wa').addEventListener('click', send('WhatsApp is opening. Press send there to finish.'));
$('mail').addEventListener('click', send('Your email is opening. Press send there to finish.'));
$('app').addEventListener('click', send('Your email app is opening. Press send there to finish.'));
$('form').addEventListener('submit', e => { e.preventDefault(); $('wa').click(); });

// Links in the freelance section preselect the subject
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => { $('topic').value = a.dataset.topic; update(); }));
$('year').textContent = new Date().getFullYear();
}
