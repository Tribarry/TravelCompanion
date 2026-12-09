const m = require('./itinerary-model-v1.js');

function memory() {
  const bag = new Map();
  return {
    getItem: k => bag.has(k) ? bag.get(k) : null,
    setItem: (k, v) => bag.set(k, String(v))
  };
}
function assert(c, msg) { if (!c) throw new Error(msg); }

const store = m.empty();
const project = m.addProject(store, { title: 'Colonial Saigon', narrativePurpose: 'Opening chapter' });
const other = m.addProject(store, { title: 'Night river' });
const a = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  experienceIds: ['exp:vietnam:ho-chi-minh-city:central-post-office'],
  date: '2027-02-05', timeZone: 'Asia/Ho_Chi_Minh',
  window: { start: '09:00', end: '11:00', flexible: false },
  filming: { projectId: project.id, story: 'Colonial Saigon', hook: 'The post office still sends letters', shots: [
    { title: 'Iron hall wide', kind: 'essential' },
    { title: 'Map detail', kind: 'optional' }
  ]}
});
const b = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  experienceIds: ['exp:vietnam:ho-chi-minh-city:saigon-river-night-cruise'],
  date: '2027-02-06',
  filming: { projectId: project.id, story: 'Colonial Saigon', shots: [{ title: 'River lights', kind: 'b-roll' }] }
});
assert(a.id !== b.id, 'ids unique');
assert(store.sessions[0].experienceIds[0].startsWith('exp:'), 'references an experience id');
assert(!store.sessions[0].titleCopy, 'does not copy an experience record');

const shotId = a.filming.shots[0].id;
m.reschedule(store, a.id, { date: '2027-02-07', window: { start: '08:00', end: '10:00' } });
assert(a.date === '2027-02-07', 'date moved');
assert(a.filming.shots[0].id === shotId && a.filming.hook.includes('post office'), 'filming survived reschedule');
assert(a.travelStatus === 'rescheduled', 'travel status updated');

m.setTravelStatus(store, a.id, 'visited');
assert(a.filming.shots.every(s => !s.done), 'visited does not capture shots');
m.setShotDone(store, b.id, b.filming.shots[0].id, true);
assert(b.travelStatus === 'planned', 'a finished shot does not mark the visit done');
assert(m.sessionsForProject(store, project.id).length === 2, 'two sessions, one project');
assert(m.sessionsForProject(store, other.id).length === 0, 'other project is empty');

const locked = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  date: '2027-02-08', window: { start: '19:00', end: '21:00' },
  kind: 'experience', protected: true, fixed: true
});
let blocked = false;
try { m.reschedule(store, locked.id, { date: '2027-02-09' }); } catch (e) { blocked = /Protected/.test(e.message); }
assert(blocked && locked.date === '2027-02-08', 'protected session stays put');
let clash = false;
try {
  m.addSession(store, {
    countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
    date: '2027-02-08', window: { start: '19:30', end: '20:30' }
  });
} catch (e) { clash = /protected/i.test(e.message); }
assert(clash, 'a new session cannot take a protected slot');

const storage = memory();
const progress = JSON.stringify({ ratings: { 'exp:vietnam:ho-chi-minh-city:x': 'must' }, rankResetAt: '2026-12-08', saved: { a: true } });
storage.setItem('sea2027-pwa-v2', progress);
const migrated = m.migrate(storage, '2026-12-09T00:00:00Z');
assert(storage.getItem('sea2027-pwa-v2') === progress, 'ratings untouched');
assert(migrated.created && migrated.store.sessions.length === 0, 'empty store until a real itinerary is imported');
const again = m.migrate(storage);
assert(!again.created, 'second migrate does not replace the store');
const backups = JSON.parse(storage.getItem(m.BACKUP_KEY));
assert(backups.length === 2 && backups[0].keys['sea2027-pwa-v2'] === progress, 'backup is recoverable');

const hcm = require('./hcmc-import-status.json');
assert(hcm.status === 'blocked' && hcm.sessionsImported === 0, 'HCMC shooting import stayed blocked');
assert(!/function\s+\w*hcmc/i.test(require('fs').readFileSync(__filename.replace('.test.js', '.js'), 'utf8')), 'no HCMC-specific logic');

console.log('phase1 data-layer tests passed');
