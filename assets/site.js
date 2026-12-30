{
const $ = id => document.getElementById(id);
const EMAIL = 'tharakadk96@gmail.com';
const WHATSAPP = '94789494463';

// Links in the freelance section preselect the subject
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => { $('topic').value = a.dataset.topic; }));

// The form opens WhatsApp or the visitor's email app with the message written
$('form').onsubmit = e => {
  e.preventDefault();
  const name = $('who').value.trim(), topic = $('topic').value, message = $('msg').value.trim();
  const subject = topic === 'Something else' ? 'Website enquiry' : topic;
  const link = document.createElement('a');
  if (e.submitter?.value === 'email') {
    link.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${subject}: ${name}`)}&body=${encodeURIComponent(`${message}\r\n\r\n${name}`)}`;
    $('status').textContent = `Your email app should open with the message ready to send. If it doesn't, write to ${EMAIL}.`;
  } else {
    link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi Tharaka, I'm ${name}.\n${subject}\n\n${message}`)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    $('status').textContent = 'WhatsApp should open with your message. Press send there to finish.';
  }
  link.click();
};
$('year').textContent = new Date().getFullYear();
}
