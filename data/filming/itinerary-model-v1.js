/* Phase 1 data layer. Not loaded by index.html.
   Sessions point at existing experience ids. They do not copy experience records.
   Travel status and production status are separate.
   This file does not read or write ratings. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TC1Itinerary = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const VERSION = 1;
  const STORE_KEY = 'tc1-itinerary-v1';
  const BACKUP_KEY = 'tc1-user-backup-v1';
  const TRAVEL = ['planned', 'visited', 'skipped', 'rescheduled'];
  const PRODUCTION = ['not-required', 'planned', 'partially-captured', 'captured', 'backed-up', 'edited', 'published'];
  const KNOWN_STATE_KEYS = ['sea2027-pwa-v2'];

  function id(prefix) {
    const rand = Math.random().toString(36).slice(2, 10);
    return prefix + '-' + Date.now().toString(36) + '-' + rand;
  }
  function empty() {
    return { version: VERSION, projects: [], sessions: [] };
  }
  function assert(cond, message) {
    if (!cond) throw new Error(message);
  }
  function find(store, sessionId) {
    const s = store.sessions.find(x => x.id === sessionId);
    assert(s, 'Unknown session ' + sessionId);
    return s;
  }
  function overlaps(a, b) {
    if (!a.date || !b.date || a.date !== b.date) return false;
    const as = a.window && a.window.start;
    const bs = b.window && b.window.start;
    if (!as || !bs) return true;
    const ae = (a.window && a.window.end) || as;
    const be = (b.window && b.window.end) || bs;
    return as < be && bs < ae;
  }
  function addProject(store, project) {
    assert(project && project.title, 'A project needs a title');
    const row = {
      id: project.id || id('project'),
      title: project.title,
      narrativePurpose: project.narrativePurpose || ''
    };
    store.projects.push(row);
    return row;
  }
  function addSession(store, input) {
    assert(input && input.countryId && input.destinationId, 'A session needs a country and a destination');
    if (input.travelStatus) assert(TRAVEL.includes(input.travelStatus), 'Bad travel status');
    if (input.productionStatus) assert(PRODUCTION.includes(input.productionStatus), 'Bad production status');
    const experienceIds = [...new Set(input.experienceIds || [])];
    const filming = input.filming ? normaliseFilming(input.filming) : null;
    const row = {
      id: input.id || id('session'),
      countryId: input.countryId,
      destinationId: input.destinationId,
      experienceIds,
      date: input.date || null,
      timeZone: input.timeZone || 'Asia/Ho_Chi_Minh',
      window: input.window ? { start: input.window.start || null, end: input.window.end || null, flexible: !!input.window.flexible } : { start: null, end: null, flexible: true },
      kind: input.kind || 'experience',
      fixed: !!input.fixed,
      protected: !!input.protected,
      travelStatus: input.travelStatus || 'planned',
      productionStatus: input.productionStatus || (filming ? 'planned' : 'not-required'),
      filming
    };
    if (row.protected) assert(!displaces(store, row, null), 'Protected session would displace another protected event');
    else assert(!displaces(store, row, null), 'Session would displace a protected event');
    store.sessions.push(row);
    return row;
  }
  function normaliseFilming(f) {
    assert(f.projectId, 'Filming needs a project id');
    const shots = (f.shots || []).map(shot => {
      assert(shot && shot.title, 'A shot needs a title');
      return {
        id: shot.id || id('shot'),
        kind: shot.kind || 'essential',
        title: shot.title,
        done: !!shot.done
      };
    });
    return {
      projectId: f.projectId,
      story: f.story || '',
      narrativePurpose: f.narrativePurpose || '',
      storyAngle: f.storyAngle || '',
      hook: f.hook || '',
      shots,
      ambientAudio: [...(f.ambientAudio || [])],
      interactions: [...(f.interactions || [])],
      lighting: f.lighting || '',
      equipment: [...(f.equipment || [])],
      permissions: f.permissions || '',
      notes: f.notes || '',
      media: [...(f.media || [])]
    };
  }
  function displaces(store, candidate, ignoreId) {
    return store.sessions.some(other => other.id !== ignoreId && other.id !== candidate.id && other.protected && overlaps(other, candidate));
  }
  function reschedule(store, sessionId, patch) {
    const s = find(store, sessionId);
    assert(!s.protected, 'Protected events cannot be moved');
    const next = {
      ...s,
      date: patch.date === undefined ? s.date : patch.date,
      window: patch.window ? { ...s.window, ...patch.window } : s.window
    };
    assert(!displaces(store, next, s.id), 'That time belongs to a protected event');
    s.date = next.date;
    s.window = next.window;
    if (s.travelStatus !== 'visited' && s.travelStatus !== 'skipped') s.travelStatus = 'rescheduled';
    return s;
  }
  function setTravelStatus(store, sessionId, status) {
    assert(TRAVEL.includes(status), 'Bad travel status');
    const s = find(store, sessionId);
    s.travelStatus = status;
    return s;
  }
  function setProductionStatus(store, sessionId, status) {
    assert(PRODUCTION.includes(status), 'Bad production status');
    const s = find(store, sessionId);
    s.productionStatus = status;
    return s;
  }
  function setShotDone(store, sessionId, shotId, done) {
    const s = find(store, sessionId);
    assert(s.filming, 'This session has no shots');
    const shot = s.filming.shots.find(x => x.id === shotId);
    assert(shot, 'Unknown shot');
    shot.done = !!done;
    const any = s.filming.shots.some(x => x.done);
    const all = s.filming.shots.every(x => x.done);
    if (s.productionStatus !== 'backed-up' && s.productionStatus !== 'edited' && s.productionStatus !== 'published') {
      s.productionStatus = all ? 'captured' : any ? 'partially-captured' : 'planned';
    }
    return s;
  }
  function sessionsForProject(store, projectId) {
    return store.sessions.filter(s => s.filming && s.filming.projectId === projectId);
  }
  function backup(storage, now) {
    const snap = { at: now || new Date().toISOString(), keys: {} };
    KNOWN_STATE_KEYS.forEach(key => {
      const raw = storage.getItem(key);
      if (raw != null) snap.keys[key] = raw;
    });
    const prev = storage.getItem(BACKUP_KEY);
    const list = prev ? JSON.parse(prev) : [];
    list.push(snap);
    storage.setItem(BACKUP_KEY, JSON.stringify(list));
    return snap;
  }
  function load(storage) {
    const raw = storage.getItem(STORE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    assert(data && data.version === VERSION && Array.isArray(data.sessions), 'Bad itinerary store');
    return data;
  }
  function save(storage, store) {
    storage.setItem(STORE_KEY, JSON.stringify(store));
  }
  function migrate(storage, now) {
    const before = {};
    KNOWN_STATE_KEYS.forEach(key => { before[key] = storage.getItem(key); });
    const snap = backup(storage, now);
    KNOWN_STATE_KEYS.forEach(key => { assert(storage.getItem(key) === before[key], 'Migration changed ' + key); });
    let store = load(storage);
    let created = false;
    if (!store) {
      store = empty();
      save(storage, store);
      created = true;
    }
    return { store, created, backup: snap };
  }

  return {
    VERSION, STORE_KEY, BACKUP_KEY, TRAVEL, PRODUCTION, KNOWN_STATE_KEYS,
    id, empty, addProject, addSession, reschedule, setTravelStatus, setProductionStatus,
    setShotDone, sessionsForProject, backup, load, save, migrate
  };
});
