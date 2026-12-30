{
const $ = id => document.getElementById(id);

// Contact: links preselect the subject; the form posts to Formspree
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => { $('topic').value = a.dataset.topic; }));
$('form').onsubmit = async e => {
  e.preventDefault();
  $('send').disabled = true;
  $('status').textContent = 'Sending…';
  try {
    const r = await fetch(e.target.action, { method: 'POST', body: new FormData(e.target), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    e.target.reset();
    $('status').textContent = "Message sent. I'll reply by email.";
  } catch {
    $('status').textContent = "That didn't send. Please email me at tharakadk96@gmail.com instead.";
  }
  $('send').disabled = false;
};
$('year').textContent = new Date().getFullYear();
}
