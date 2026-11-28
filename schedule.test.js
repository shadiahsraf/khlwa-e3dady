// تشغيل: node schedule.test.js
const assert = require('assert');
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const S = fs.existsSync(path.join(__dirname, 'schedule.js')) ? require('./schedule.js') : require('../schedule.js');

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('✓', name); };
const cairo = (iso) => Date.parse(iso); // iso بتوقيت UTC

t('START is 2026-11-27', () => assert.strictEqual(S.START, '2026-11-27'));
t('Nov 27 = day 1', () => assert.strictEqual(S.dayNumber('2026-11-27'), 1));
t('Nov 28 = day 2', () => assert.strictEqual(S.dayNumber('2026-11-28'), 2));
t('Dec 1 = day 5', () => assert.strictEqual(S.dayNumber('2026-12-01'), 5));
t('Dec 10 = day 14', () => assert.strictEqual(S.dayNumber('2026-12-10'), 14));
t('Dec 24 = day 28', () => assert.strictEqual(S.dayNumber('2026-12-24'), 28));
t('Dec 25 = day 29 (after end)', () => assert.strictEqual(S.dayNumber('2026-12-25'), 29));
t('Nov 26 = day 0 (before)', () => assert.strictEqual(S.dayNumber('2026-11-26'), 0));
t('month boundary addDays', () => assert.strictEqual(S.addDays('2026-11-27', 4), '2026-12-01'));
t('year boundary addDays', () => assert.strictEqual(S.addDays('2026-12-31', 1), '2027-01-01'));

// البيانات
const ctx = { window: {} }; vm.createContext(ctx);
const dataPath = fs.existsSync(path.join(__dirname, 'retreat-data.js')) ? path.join(__dirname, 'retreat-data.js') : path.join(__dirname, '..', 'retreat-data.js');
vm.runInContext(fs.readFileSync(dataPath, 'utf8'), ctx);
const D = ctx.window.RETREAT_DATA;
t('28 days with sequential ids', () => { assert.strictEqual(D.days.length, 28); D.days.forEach((d, i) => assert.strictEqual(d.dayId, i + 1)); });
t('4 weeks x 7 days', () => [1, 2, 3, 4].forEach(w => assert.strictEqual(D.days.filter(d => d.weekNumber === w).length, 7)));
t('every day has passage, lesson, >=3 questions, application', () => D.days.forEach(d => {
  assert.ok(d.biblePassage && d.spiritualLesson && d.dailyApplication.prompt, 'day ' + d.dayId);
  assert.ok(d.questions.length >= 3, 'day ' + d.dayId);
}));
t('question types are all supported', () => D.days.forEach(d => d.questions.forEach(q =>
  assert.ok(['mc', 'tf', 'fill', 'short', 'parts', 'order'].includes(q.type)))));
t('grades are exactly the three required', () => assert.strictEqual(JSON.stringify(D.grades), JSON.stringify(['أولى إعدادي', 'تانية إعدادي', 'تالتة إعدادي'])));
console.log('\n' + n + ' tests passed');
