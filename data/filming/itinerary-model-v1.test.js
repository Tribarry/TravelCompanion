const m = require('./itinerary-model-v1.js');
const fs = require('fs');

function memory(failWrite) {
  const bag = new Map();
  return {
    getItem: k => bag.has(k) ? bag.get(k) : null,
    setItem: (k, v) => {
      if (failWrite && failWrite()) throw new Error('quota');
      bag.set(k, String(v));
    }
  };
}
function assert(c, msg) { if (!c) throw new Error(msg); }
function throws(fn, code) {
  try { fn(); } catch (e) { return !code || e.code === code; }
  return false;
}

m.setCatalogue(['exp:vietnam:ho-chi-minh-city:central-post-office', 'exp:vietnam:ho-chi-minh-city:river']);
const store = m.empty();
const project = m.addProject(store, { title: 'Colonial Saigon', narrativePurpose: 'Opening chapter' });
const other = m.addProject(store, { title: 'Night river' });
const a = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  experienceIds: ['exp:vietnam:ho-chi-minh-city:central-post-office', 'missing-card'],
  date: '2027-02-05', timeZone: 'Asia/Bangkok',
  window: { start: '09:00', end: '11:00', flexible: false }, fixed: true,
  source: { mediaFolder: '02-post-office', lightingConditions: 'morning shade', mapZone: 'District 1', logisticsNotes: 'Walk from the hotel' },
  filming: {
    projectIds: [project.id, other.id], story: 'Colonial Saigon', hook: 'The post office still sends letters',
    shots: [
      { title: 'Iron hall wide', priority: 'essential', type: 'a-roll', orientation: 'horizontal' },
      { title: 'Map detail', priority: 'optional', type: 'b-roll', orientation: 'both' },
      { title: 'Hall tone', priority: 'optional', type: 'audio', orientation: 'audio-only' }
    ]
  }
});
const b = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  experienceIds: ['exp:vietnam:ho-chi-minh-city:river'],
  date: '2027-02-06', timeZone: 'Asia/Bangkok',
  window: { start: '19:00', end: '20:00' },
  filming: { projectIds: [project.id], story: 'Colonial Saigon', shots: [
    { title: 'River lights', priority: 'essential', type: 'b-roll', orientation: 'horizontal' }
  ]}
});
assert(a.id !== b.id && a.filming.shots[0].id !== a.filming.shots[1].id, 'ids unique');
assert(a.experienceRefs[0].status === 'resolved' && a.experienceRefs[1].status === 'unresolved', 'unresolved reference is explicit');
assert(!a.titleCopy, 'does not copy an experience record');
assert(a.timeZone === 'Asia/Bangkok', 'time zone is the one supplied');
assert(a.source.mediaFolder === '02-post-office' && a.source.mapZone === 'District 1', 'csv fields kept');
assert(throws(() => m.addProject(store, { id: project.id, title: 'Again' }), 'duplicate-id'), 'duplicate project id rejected');
assert(throws(() => m.addSession(store, { id: a.id, countryId: 'vietnam', destinationId: 'x' }), 'duplicate-id'), 'duplicate session id rejected');
assert(throws(() => m.addSession(store, {
  countryId: 'vietnam', destinationId: 'x', date: '2027-02-10', timeZone: 'Asia/Bangkok',
  filming: { projectIds: [project.id], shots: [{ id: a.filming.shots[0].id, title: 'Dup', priority: 'essential', type: 'a-roll', orientation: 'vertical' }] }
}), 'duplicate-id'), 'duplicate shot id rejected');
assert(throws(() => m.addSession(store, {
  countryId: 'vietnam', destinationId: 'x',
  filming: { projectIds: ['nope'], shots: [{ title: 'X', priority: 'essential', type: 'a-roll', orientation: 'vertical' }] }
}), 'project'), 'unknown project rejected');
assert(throws(() => m.addSession(store, { countryId: 'vietnam', destinationId: 'x', date: '2027-02-31', timeZone: 'Not/AZone' }), 'date'), 'bad date rejected');
assert(throws(() => m.addSession(store, { countryId: 'vietnam', destinationId: 'x', date: '2027-02-11', timeZone: 'Not/AZone' }), 'timezone'), 'bad time zone rejected');
assert(throws(() => m.addSession(store, { countryId: 'vietnam', destinationId: 'x', date: '2027-02-11', window: { start: '18:00', end: '09:00' }, fixed: true }), 'time'), 'bad window rejected');

const shotId = a.filming.shots[0].id;
const hook = a.filming.hook;
m.reschedule(store, a.id, { date: '2027-02-07', window: { start: '08:00', end: '10:00' } });
m.reschedule(store, a.id, { date: '2027-02-12', window: { start: '08:30', end: '10:30' } });
assert(a.date === '2027-02-12' && a.filming.shots[0].id === shotId && a.filming.hook === hook, 'repeated reschedule keeps filming');
assert(a.source.logisticsNotes === 'Walk from the hotel', 'logistics survive reschedule');
assert(a.travelStatus === 'rescheduled', 'travel status updated');

m.setTravelStatus(store, a.id, 'visited');
assert(a.filming.shots.every(s => !s.done), 'visited does not capture shots');
m.setShotDone(store, b.id, b.filming.shots[0].id, true);
assert(b.travelStatus === 'planned' && b.productionStatus === 'captured', 'essential shot completes capture without marking the visit');
m.setShotDone(store, a.id, a.filming.shots[1].id, true);
assert(a.productionStatus === 'planned', 'an optional shot does not complete capture');
m.setShotDone(store, a.id, shotId, true);
assert(a.productionStatus === 'captured', 'the essential shot completes capture');
m.setShotDone(store, a.id, shotId, false);
assert(a.productionStatus === 'planned', 'unchecking the essential shot leaves captured');
assert(m.sessionsForProject(store, project.id).length === 2, 'two sessions, one project');
assert(m.sessionsForProject(store, other.id).map(s => s.id).join() === a.id, 'one session can feed a second project');

const locked = m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
  date: '2027-02-08', timeZone: 'Asia/Bangkok', window: { start: '19:00', end: '21:00' },
  kind: 'experience', protected: true
});
assert(locked.fixed && locked.protected, 'protected is fixed, fixed is not automatically protected');
assert(throws(() => m.reschedule(store, locked.id, { date: '2027-02-09' }), 'protected') && locked.date === '2027-02-08', 'protected session stays put');
assert(throws(() => m.addSession(store, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city', date: '2027-02-08', timeZone: 'Asia/Bangkok',
  window: { start: '19:30', end: '20:30' }, fixed: true
}), 'conflict'), 'a later session cannot take a protected slot');
const early = m.addSession(store, {
  countryId: 'laos', destinationId: 'vang-vieng', date: '2027-03-02', timeZone: 'Asia/Vientiane',
  window: { start: '10:00', end: '12:00' }, fixed: true, kind: 'transport'
});
assert(early.timeZone === 'Asia/Vientiane', 'a Laos session is not given Vietnam’s zone');
assert(throws(() => m.addSession(store, {
  countryId: 'laos', destinationId: 'vang-vieng', date: '2027-03-02', timeZone: 'Asia/Vientiane',
  window: { start: '11:00', end: '13:00' }, protected: true, kind: 'experience'
}), 'conflict'), 'a protected session cannot be inserted over a fixed one');
const loose = m.addSession(store, {
  countryId: 'laos', destinationId: 'vang-vieng', date: '2027-03-03',
  window: { start: '10:30', end: '11:30', flexible: true }, kind: 'experience'
});
assert(loose.window.flexible && !loose.fixed, 'a flexible session is not fixed');
const alsoLoose = m.addSession(store, {
  countryId: 'laos', destinationId: 'vang-vieng', date: '2027-03-03',
  window: { start: '10:15', end: '10:45', flexible: true }
});
assert(alsoLoose.id !== loose.id, 'overlapping flexible sessions are kept');
const untimed = m.addSession(store, { countryId: 'laos', destinationId: 'vang-vieng', date: '2027-03-02', kind: 'rest' });
assert(untimed.window.flexible && untimed.window.start === null, 'an untimed session does not take the booked clock');

const progress = JSON.stringify({ ratings: { 'exp:vietnam:ho-chi-minh-city:x': 'must' }, rankResetAt: '2026-12-08', saved: { a: true } });
const storage = memory();
storage.setItem('sea2027-v02', progress);
const first = m.migrate(storage, '2026-12-09T00:00:00Z');
assert(storage.getItem('sea2027-v02') === progress, 'live ratings untouched');
assert(first.created && first.store.sessions.length === 0, 'empty store until a real itinerary is imported');
const backupsAfterFirst = JSON.parse(storage.getItem(m.BACKUP_KEY));
m.migrate(storage, '2026-12-09T01:00:00Z');
m.migrate(storage, '2026-12-09T02:00:00Z');
const backups = JSON.parse(storage.getItem(m.BACKUP_KEY));
assert(backups.length === backupsAfterFirst.length, 'repeated migration does not pile up backups');
assert(backups[0].keys['sea2027-v02'] === progress, 'travel progress is in the backup');
assert(backups[backups.length - 1].keys[m.STORE_KEY], 'filming store is in the backup');

const filming = m.load(storage);
const projectRow = m.addProject(filming, { title: 'Recover me' });
const filmed = m.addSession(filming, {
  countryId: 'vietnam', destinationId: 'ho-chi-minh-city', date: '2027-02-13', timeZone: 'Asia/Bangkok',
  filming: { projectIds: [projectRow.id], shots: [{ title: 'Keep me', priority: 'essential', type: 'a-roll', orientation: 'vertical' }] }
});
m.setShotDone(filming, filmed.id, filmed.filming.shots[0].id, true);
m.save(storage, filming);
const exported = m.exportDocument(filming, '2026-12-09T03:00:00Z');
storage.setItem(m.STORE_KEY, '{"version":2,"nope":true}');
assert(throws(() => m.load(storage), 'store') || throws(() => m.load(storage), 'malformed') || throws(() => m.load(storage)), 'bad store is refused');
assert(storage.getItem(m.STORE_KEY).includes('nope'), 'refused load does not delete the raw record');
storage.setItem(m.STORE_KEY, '{');
assert(throws(() => m.load(storage), 'malformed'), 'malformed json is refused');
assert(storage.getItem(m.STORE_KEY) === '{', 'malformed json is left in place');
const restored = m.restore(storage, JSON.stringify(exported), '2026-12-09T04:00:00Z');
assert(restored.sessions[0].filming.shots[0].done && storage.getItem('sea2027-v02') === progress, 'restore brings filming back and leaves travel data');

let arm = false;
const fragile = memory(() => arm);
fragile.setItem('sea2027-v02', progress);
fragile.setItem(m.STORE_KEY, JSON.stringify(m.empty()));
arm = true;
assert(throws(() => m.migrate(fragile), 'storage'), 'a failed write does not pretend migration worked');
assert(fragile.getItem('sea2027-v02') === progress, 'failed write leaves travel data');

const legacy = {
  version: 1,
  projects: [{ id: 'project:old', title: 'Old' }],
  sessions: [{
    id: 'session:old', countryId: 'vietnam', destinationId: 'ho-chi-minh-city',
    experienceIds: ['exp:vietnam:ho-chi-minh-city:central-post-office'],
    date: '2027-02-05', timeZone: 'Asia/Ho_Chi_Minh',
    window: { start: '09:00', end: '10:00', flexible: false },
    kind: 'experience', fixed: true, protected: false, travelStatus: 'planned', productionStatus: 'planned',
    filming: { projectId: 'project:old', shots: [{ id: 'shot:old', kind: 'essential', title: 'Hall', done: false }] }
  }]
};
const upgraded = m.validateStore(legacy);
assert(upgraded.version === 2 && upgraded.sessions[0].filming.projectIds[0] === 'project:old', 'version 1 project link upgrades');
assert(upgraded.sessions[0].filming.shots[0].priority === 'essential' && upgraded.sessions[0].filming.shots[0].type === 'a-roll', 'old shot kind splits into priority and type');
assert(upgraded.sessions[0].timeZoneAssumed === true, 'the old Vietnam default is marked as assumed');

const hcm = require('./hcmc-import-status.json');
assert(hcm.status === 'blocked' && hcm.sessionsImported === 0, 'HCMC shooting import stayed blocked');
assert(!/function\s+\w*hcmc/i.test(fs.readFileSync(__filename.replace('.test.js', '.js'), 'utf8')), 'no HCMC-specific function');
assert(!/timeZone \|\| 'Asia\/Ho_Chi_Minh'/.test(fs.readFileSync(__filename.replace('.test.js', '.js'), 'utf8')), 'no Vietnam time-zone default');

console.log('phase1.1 data-layer tests passed');
