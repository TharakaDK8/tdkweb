const courses = [['Combined Mathematics', 7, 14], ['Physics', 9, 12], ['English for Business', 3, 10]].map(([name, done, all]) => ({ name, done, all }));
const skills = { Roots: 62, Discriminant: 48, 'Turning point': 55, Factorising: 71 };
let tasks = [['Quadratic equations', 'Lesson and quiz, due today', 'lesson'], ['Explain a real parabola', 'Short answer, due Friday', 'write']].map(([name, info, go]) => ({ name, info, go }));
const curve = { a: 1, b: -2, c: -3 };
let simple = false, quiz = null, results = [['Physics quiz 5', 82], ['Mathematics quiz 6', 64]], plan = null, days = 14, hours = 2, answer = '', feedback = null;
const pupils = [['Nethmi', 0, 1], ['Kavindu', 81, 0], ['Ishara', 38, 6], ['Dilan', 74, 1], ['Sanduni', 44, 5], ['Ruwan', 67, 2]].map(([name, score, away]) => ({ name, score, away, note: '' }));
const mastery = () => Math.round(Object.values(skills).reduce((a, b) => a + b) / 4);

const QUIZ = [
  ['Roots', 'What are the roots of x² − 5x + 6 = 0?', ['2 and 3', '−2 and −3', '1 and 6'], 0, 'Two numbers that multiply to 6 and add to 5 are 2 and 3.'],
  ['Discriminant', 'For x² + 2x + 5 = 0, what does b² − 4ac tell you?', ['Two real roots', 'One repeated root', 'No real roots'], 2, '4 − 20 = −16. A negative value means no real roots.'],
  ['Turning point', 'Where is the turning point of y = x² − 4x + 1?', ['x = 2', 'x = 4', 'x = −2'], 0, 'x = −b ÷ 2a = 4 ÷ 2 = 2.'],
  ['Factorising', 'Factorise x² − 9.', ['(x − 9)(x + 1)', '(x − 3)(x + 3)', '(x − 3)²'], 1, 'It is a difference of two squares: x² − 3².'],
];
const num = n => String(+n.toFixed(2)).replace('-', '−');
function graph() {
  const { a, b, c } = curve, X = x => 200 + x * 28, Y = y => 130 - y * 11;
  let d = '';
  for (let x = -7; x <= 7; x += .1) { const y = Math.max(-60, Math.min(60, a * x * x + b * x + c)); d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
  const disc = b * b - 4 * a * c, roots = !a ? [] : disc < 0 ? [] : [...new Set([(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)])].sort((p, q) => p - q);
  const text = !a ? 'With a = 0 this is a straight line, not a quadratic.' : disc < 0 ? `b² − 4ac = ${num(disc)}, so the curve never touches the x axis.` : `b² − 4ac = ${num(disc)}, so it crosses at x = ${roots.map(num).join(' and ')}.`;
  return `<svg class="graph" viewBox="0 0 400 260" role="img" aria-label="Graph of the curve"><path d="M0 130H400M200 0V260" stroke="#4b5f68"/><path d="${d}" fill="none" stroke="var(--a)" stroke-width="3"/>${roots.map(r => `<circle cx="${X(r)}" cy="130" r="6" fill="var(--warn)"/>`).join('')}</svg><p style="margin-top:12px"><b>y = ${a === 1 ? '' : a === -1 ? '−' : num(a)}x² ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}x ${c < 0 ? '−' : '+'} ${num(Math.abs(c))}</b><br><span class="soft">${text}</span></p>`;
}
const slider = k => `<label>${k} = <span id="v${k}" data-live>${num(curve[k])}</span><input type="range" min="${k === 'a' ? -3 : -6}" max="${k === 'a' ? 3 : 6}" step="${k === 'a' ? .5 : 1}" value="${curve[k]}" data-in="${k}"></label>`;
const weakest = () => Object.entries(skills).sort((a, b) => a[1] - b[1]);

const views = {
  today: { name: 'Today', html: () => `<div class="two"><div class="stack"><section class="panel row end"><div><p class="soft">Recommended next</p><h2>${tasks[0]?.name || 'All done for today'}</h2><p class="soft">${tasks[0]?.info || 'Build a study plan for the days ahead'}</p></div>${btn(tasks[0] ? 'Start' : 'Make a plan', 'view', tasks[0]?.go || 'planner', 'b')}</section>
    <h3>My courses</h3><section class="panel">${courses.map(c => `<div class="line" style="display:block"><div class="row end"><b>${c.name}</b><span>${Math.round(c.done / c.all * 100)}%</span></div><small>${c.done} of ${c.all} lessons</small><div style="margin-top:8px">${bar(c.done / c.all * 100)}</div></div>`).join('')}</section></div>
    <div class="stack"><h3>My list</h3><section class="panel">${tasks.map(t => `<div class="line"><span>${t.name}<br><small>${t.info}</small></span>${btn('Open', 'view', t.go, 'b o')}</div>`).join('') || '<p class="soft">Nothing left to do.</p>'}</section><h3>What I know: quadratics</h3><section class="panel stack">${Object.entries(skills).map(([s, v]) => `<div><div class="row end"><span>${s}</span><span class="${v < 50 ? 'bad' : ''}">${v}%</span></div>${bar(v, v < 50)}</div>`).join('')}</section></div></div>` },
  lesson: { name: 'Lesson', html() {
    if (quiz) {
      const q = QUIZ[quiz.i];
      if (!q) return `<section class="panel stack"><h2>Quiz marked: ${quiz.right} of ${QUIZ.length}</h2><p>${quiz.weak.length ? `To revise: ${quiz.weak.join(', ').toLowerCase()}. It has been added to your list.` : 'Full marks. The next topic is unlocked.'}</p><div class="row">${btn('Try again', 'quiz', '', 'b')}${btn('Back to lesson', 'leave', '', 'b o')}${btn('See results', 'view', 'results', 'b o')}</div></section>`;
      const picked = quiz.pick;
      return `<section class="panel stack"><p class="soft">Question ${quiz.i + 1} of ${QUIZ.length}, ${q[0].toLowerCase()}</p>${bar(quiz.i / QUIZ.length * 100)}<h2>${q[1]}</h2><div class="opt">${q[2].map((o, i) => btn(o, 'pick', i, picked == null ? '' : i === q[3] ? 'right' : i === picked ? 'wrong' : '', picked != null)).join('')}</div>${picked == null ? '' : `<p class="hint"><b>${picked === q[3] ? 'Correct.' : 'Not quite.'}</b> ${q[4]}</p><div>${btn(quiz.i === 3 ? 'Mark my quiz' : 'Next question', 'next', '', 'b')}</div>`}</section>`;
    }
    return `<h2>Quadratic equations</h2><div class="two"><section class="panel" id="graph" data-live>${graph()}</section><section class="panel stack"><h3>Move the curve</h3>${['a', 'b', 'c'].map(slider).join('')}</section></div>
    <section class="panel stack"><h3>${simple ? 'In simple words' : 'The idea'}</h3><p>${simple ? 'Think of a ball thrown in the air. Its path is a curve. The roots are the places where the ball is at ground level. Some curves touch the ground twice, some once and some never.' : 'A quadratic has the form ax² + bx + c. Its roots are where the curve meets the x axis. The value b² − 4ac shows how many there are: positive gives two, zero gives one, negative gives none.'}</p><div class="row">${btn(simple ? 'Show the full version' : 'Explain it more simply', 'simple', '', 'b o')}${btn('Start the quiz', 'quiz', '', 'b')}</div></section>`;
  } },
  write: { name: 'Assignment', html: () => `<h2>Explain a real parabola</h2><section class="panel stack"><label for="ans">Describe something with a parabola shape and say what its roots and turning point mean. Write at least 25 words.</label><textarea id="ans" rows="6" data-in="answer">${esc(answer)}</textarea><div class="row end"><span id="count" data-live class="soft">${answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span><div class="row">${btn('Use a sample answer', 'sample', '', 'b o')}${btn('Check and submit', 'submit', '', 'b')}</div></div></section>${feedback ? `<section class="panel"><h3>First check: ${feedback.score}%</h3>${feedback.list.map(f => `<div class="line"><span>${f[0]}</span><b class="${f[1] ? 'a' : 'bad'}">${f[1] ? 'Yes' : 'Not yet'}</b></div>`).join('')}<p class="soft" style="margin-top:10px">${feedback.score === 100 ? 'Sent to your teacher for the final mark.' : 'Improve your answer and check it again before it goes to your teacher.'}</p></section>` : ''}` },
  planner: { name: 'Study planner', html: () => `<h2>Study planner</h2><section class="panel stack"><p>Days until the exam</p><div class="row">${[7, 14, 21].map(d => btn(d, 'days', d, 'b o' + (d === days ? ' on' : ''))).join('')}</div><p>Hours a day</p><div class="row">${[1, 2, 3].map(h => btn(h, 'hours', h, 'b o' + (h === hours ? ' on' : ''))).join('')}</div><div>${btn('Build my plan', 'plan', '', 'b')}</div></section>${plan ? `<div class="days">${plan.map((p, i) => `<div><b>Day ${i + 1}</b><br>${p.join('<br>')}</div>`).join('')}</div>` : '<p class="soft">Your weakest topics will get the most time.</p>'}` },
  results: { name: 'Results', html: () => `<h2>Results</h2><section class="panel">${results.map(r => `<div class="line" style="display:block"><div class="row end"><b>${r[0]}</b><span class="${r[1] < 50 ? 'bad' : ''}">${r[1]}%</span></div>${bar(r[1], r[1] < 50)}</div>`).join('')}</section><section class="panel row end"><div><h3>Certificate: quadratics</h3><p class="soft">${mastery() >= 75 ? 'You have reached the level needed.' : `Average topic level is ${mastery()}%. Reach 75% to unlock it.`}</p></div>${btn('Create certificate', 'cert', '', 'b', mastery() < 75)}</section>` },
  teacher: { name: 'Teacher view', html() {
    pupils[0].score = mastery();
    const risk = pupils.filter(p => p.score < 50 || p.away > 4);
    return `<div class="row end"><h2>Class overview</h2>${btn(`Help ${risk.length} students at risk`, 'help', '', 'b', !risk.length || risk.every(p => p.note))}</div><section class="panel">${pupils.map(p => `<div class="line"><span><b>${p.name}</b><br><small>${p.away ? `Last seen ${p.away} day${p.away > 1 ? 's' : ''} ago` : 'Online today'}${p.note ? `. ${p.note}` : ''}</small></span><span class="${risk.includes(p) ? 'bad' : ''}">${p.score}%${risk.includes(p) ? ', at risk' : ''}</span></div>`).join('')}</section>`;
  } },
};
const move = k => v => { curve[k] = +v; };
const actions = {
  a: move('a'), b: move('b'), c: move('c'),
  simple() { simple = !simple; app.auto(simple ? 'Simpler version shown' : 'Full version shown', ['The lesson text changed to match the learner', 'The choice is remembered for this lesson']); },
  quiz() { quiz = { i: 0, right: 0, weak: [], pick: null }; app.view = 'lesson'; },
  leave() { quiz = null; },
  pick(v) { if (!quiz || quiz.pick != null || !QUIZ[quiz.i]) return; quiz.pick = +v; const [skill, , , ok] = QUIZ[quiz.i], good = +v === ok; if (good) quiz.right++; else quiz.weak.push(skill); skills[skill] = Math.max(5, Math.min(100, skills[skill] + (good ? 18 : -8))); app.auto(good ? 'Correct answer' : 'Wrong answer', [`${skill} level is now ${skills[skill]}%`, good ? 'Topic moves up' : 'Explanation shown and topic marked for revision']); },
  next() {
    if (!quiz || quiz.pick == null) return;
    quiz.i++; quiz.pick = null;
    if (quiz.i < QUIZ.length) return;
    const pct = quiz.right / QUIZ.length * 100;
    results.unshift(['Quadratics quiz', pct]);
    if (tasks.some(t => t.name === 'Quadratic equations')) { tasks = tasks.filter(t => t.name !== 'Quadratic equations'); courses[0].done++; }
    tasks = tasks.filter(t => !t.name.startsWith('Revise'));
    quiz.weak.forEach(w => tasks.unshift({ name: `Revise ${w.toLowerCase()}`, info: 'Added after your quiz', go: 'lesson' }));
    app.auto('Quiz marked', [`Score saved: ${pct}%`, 'Course progress updated', quiz.weak.length ? `${quiz.weak.length} revision task${quiz.weak.length > 1 ? 's' : ''} added to the list` : 'No revision needed', 'Teacher view updated']);
  },
  answer(v) { answer = v; feedback = null; },
  sample() { answer = 'A ball thrown into the air follows a parabola. The roots are the two moments when the ball is at ground level, at the start and at the end. The turning point is the highest place it reaches before it falls.'; feedback = null; },
  submit() {
    const t = answer.toLowerCase(), list = [['At least 25 words', answer.trim().split(/\s+/).length >= 25], ['Explains the roots', /\broots?\b/.test(t)], ['Explains the turning point', /turning point|vertex|highest|lowest/.test(t)], ['Uses a real example', /ball|bridge|water|fountain|dish|arch|throw|jump|rocket/.test(t)]];
    feedback = { list, score: list.filter(f => f[1]).length * 25 };
    if (feedback.score === 100) tasks = tasks.filter(x => x.go !== 'write');
    app.auto('Answer checked', ['Length and key ideas checked', `First check: ${feedback.score}%`, feedback.score === 100 ? 'Sent to the teacher and removed from the list' : 'Returned with what to improve']);
  },
  days: v => { days = +v; plan = null; }, hours: v => { hours = +v; plan = null; },
  plan() {
    // Each hour goes to the topic with the most still to learn; the last day is a mock exam
    const need = Object.fromEntries(Object.entries(skills).map(([s, v]) => [s, 105 - v])), start = Object.values(need).reduce((a, b) => a + b), given = {};
    const step = start / Math.max(1, (days - 1) * hours);
    plan = Array.from({ length: days - 1 }, () => Array.from({ length: hours }, () => { const s = Object.entries(need).sort((a, b) => b[1] - a[1])[0][0]; need[s] -= step; given[s] = (given[s] || 0) + 1; return s; }));
    plan.push(['Mock exam']);
    app.auto('Study plan built', [`${weakest()[0][0]} is weakest, so it gets ${given[weakest()[0][0]] || 0} hours`, `${(days - 1) * hours} study hours placed over ${days - 1} days`, 'Mock exam set for the last day']);
  },
  cert() { app.dialog(`<h2>Certificate</h2><p style="margin-top:14px">This demo certificate shows that</p><p class="num big a">Nethmi</p><p>completed Quadratic Equations with an average topic level of ${mastery()}%.</p>`); app.auto('Certificate created', ['Topic levels checked', 'Name and score filled in', 'Added to the student profile']); },
  help() { const r = pupils.filter(p => p.score < 50 || p.away > 4); r.forEach(p => { p.note = 'Reminder and easier lesson prepared'; }); app.auto('Support prepared', [...r.map(p => `${p.name}: ${p.away > 4 ? 'absent, so a reminder is prepared' : 'low score, so an easier lesson is chosen'}`), 'Teacher can review each message before it goes out']); },
};
app.start({ views, actions, intro: 'Open the lesson, move the curve and take the quiz. Each step shows here.',
  tour: [['view', 'lesson'], ['simple'], ['quiz'], ['pick', 0], ['next'], ['pick', 0], ['next'], ['pick', 0], ['next'], ['pick', 1], ['next'], ['view', 'today'], ['view', 'planner'], ['plan'], ['view', 'write'], ['sample'], ['submit'], ['view', 'teacher'], ['help']] });
