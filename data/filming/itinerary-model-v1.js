/* Phase 1.1 data layer. Not loaded by index.html.
   Sessions point at experience ids. They do not copy experience records.
   Travel status and production status are separate.
   This file does not read or write ratings. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TC1Itinerary = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const VERSION = 2;
  const STORE_KEY = 'tc1-itinerary-v1';
  const BACKUP_KEY = 'tc1-user-backup-v1';
  const TRAVEL_KEYS = ['sea2027-v02', 'sea2027-pwa-v2'];
  const TRAVEL = ['planned', 'visited', 'skipped', 'rescheduled'];
  const PRODUCTION = ['not-required', 'planned', 'partially-captured', 'captured', 'backed-up', 'edited', 'published'];
  const HIGHER = ['captured', 'backed-up', 'edited', 'published'];
  const KINDS = ['experience', 'transport', 'rest', 'editing', 'independent'];
  const PRIORITY = ['essential', 'optional'];
  const SHOT_TYPE = ['a-roll', 'b-roll', 'audio'];
  const ORIENTATION = ['vertical', 'horizontal', 'both', 'audio-only'];

  let catalogue = null;

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    throw error;
  }
  function uuid() {
    const cryptoRef = globalThis.crypto;
    if (cryptoRef && typeof cryptoRef.randomUUID === 'function') return cryptoRef.randomUUID();
    const bytes = new Uint8Array(16);
    if (cryptoRef && typeof cryptoRef.getRandomValues === 'function') cryptoRef.getRandomValues(bytes);
    else for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }
  function newId(prefix) { return prefix + ':' + uuid(); }
  function empty() { return { version: VERSION, projects: [], sessions: [] }; }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function setCatalogue(ids) {
    if (ids == null) { catalogue = null; return; }
    const list = ids instanceof Set ? [...ids] : ids;
    if (!Array.isArray(list) || list.some(id => typeof id !== 'string' || !id)) fail('catalogue', 'Catalogue ids must be non-empty strings');
    catalogue = new Set(list);
  }
  function referenceStatus(id) {
    if (catalogue == null) return 'unchecked';
    return catalogue.has(id) ? 'resolved' : 'unresolved';
  }
  function takenIds(store, ignore) {
    const ids = new Set();
    store.projects.forEach(p => ids.add(p.id));
    store.sessions.forEach(s => {
      ids.add(s.id);
      (s.filming && s.filming.shots || []).forEach(shot => ids.add(shot.id));
    });
    if (ignore) ignore.forEach(id => ids.delete(id));
    return ids;
  }
  function claim(ids, value, label) {
    if (typeof value !== 'string' || !value) fail('id', label + ' needs an id');
    if (ids.has(value)) fail('duplicate-id', label + ' id already used: ' + value);
    ids.add(value);
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }
  function validTime(value) {
    if (!/^\d{2}:\d{2}$/.test(value)) return false;
    const [hour, minute] = value.split(':').map(Number);
    return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
  }
  function validZone(value) {
    try { Intl.DateTimeFormat('en-US', { timeZone: value }); return true; }
    catch (e) { return false; }
  }
  function normaliseWindow(input, fixed, protectedEvent) {
    const window = {
      start: input && input.start || null,
      end: input && input.end || null,
      flexible: input && input.flexible != null ? !!input.flexible : !fixed && !protectedEvent
    };
    if (window.start && !validTime(window.start)) fail('time', 'Bad start time');
    if (window.end && !validTime(window.end)) fail('time', 'Bad end time');
    if (window.start && window.end && window.end <= window.start) fail('time', 'End time must be after start time');
    if (protectedEvent || fixed) window.flexible = false;
    return window;
  }
  function overlapsClock(a, b) {
    if (!a.date || a.date !== b.date || !a.window || !b.window) return false;
    if (!a.window.start || !b.window.start) return false;
    const aEnd = a.window.end || a.window.start;
    const bEnd = b.window.end || b.window.start;
    return a.window.start < bEnd && b.window.start < aEnd;
  }
  /* Flexible sessions may overlap each other.
     A fixed session owns its clock time: nothing else, including a flexible one, may overlap it.
     A protected session is a fixed booking that also cannot be moved.
     Untimed sessions have no clock, so they do not collide. */
  function conflicts(a, b) {
    if (!overlapsClock(a, b)) return false;
    if (a.protected || b.protected || a.fixed || b.fixed) return true;
    return false;
  }
  function assertNoConflict(store, candidate) {
    store.sessions.forEach(other => {
      if (other.id !== candidate.id && conflicts(other, candidate)) {
        fail('conflict', candidate.protected || other.protected
          ? 'That time belongs to a protected event'
          : 'That time belongs to a fixed session');
      }
    });
  }

  function normaliseShot(shot, ids) {
    if (!shot || typeof shot.title !== 'string' || !shot.title.trim()) fail('shot', 'A shot needs a title');
    const type = shot.type || (shot.kind === 'b-roll' ? 'b-roll' : shot.kind === 'audio' ? 'audio' : null);
    const priority = shot.priority || (shot.kind === 'optional' ? 'optional' : null);
    if (!PRIORITY.includes(priority)) fail('shot', 'Shot priority must be essential or optional');
    if (!SHOT_TYPE.includes(type)) fail('shot', 'Shot type must be a-roll, b-roll or audio');
    let orientation = shot.orientation || (type === 'audio' ? 'audio-only' : null);
    if (!orientation) fail('shot', 'Shot orientation is required');
    if (!ORIENTATION.includes(orientation)) fail('shot', 'Bad shot orientation');
    if (type === 'audio' && orientation !== 'audio-only') fail('shot', 'Audio shots are audio-only');
    if (type !== 'audio' && orientation === 'audio-only') fail('shot', 'Only audio shots can be audio-only');
    claim(ids, shot.id || newId('shot'), 'Shot');
    return { id: shot.id || [...ids].pop(), priority, type, orientation, title: shot.title.trim(), done: !!shot.done };
  }
  function blankSource() {
    return { mediaFolder: '', lightingConditions: '', mapZone: '', logisticsNotes: '' };
  }
  function normaliseSource(input, filming) {
    const from = Object.assign({}, (filming && {
      mediaFolder: filming.mediaFolder,
      lightingConditions: filming.lightingConditions,
      mapZone: filming.mapZone,
      logisticsNotes: filming.logisticsNotes
    }) || {}, input || {});
    const source = blankSource();
    Object.keys(source).forEach(key => { source[key] = from[key] == null ? '' : String(from[key]); });
    return source;
  }
  function normaliseFilming(filming, store, ids) {
    const projectIds = [...new Set(filming.projectIds || (filming.projectId ? [filming.projectId] : []))];
    if (!projectIds.length) fail('project', 'Filming needs at least one project');
    projectIds.forEach(id => {
      if (!store.projects.some(project => project.id === id)) fail('project', 'Unknown project ' + id);
    });
    return {
      projectIds,
      story: filming.story || '',
      narrativePurpose: filming.narrativePurpose || '',
      storyAngle: filming.storyAngle || '',
      hook: filming.hook || '',
      shots: (filming.shots || []).map(shot => normaliseShot(shot, ids)),
      ambientAudio: [...(filming.ambientAudio || [])],
      interactions: [...(filming.interactions || [])],
      lighting: filming.lighting || filming.lightingConditions || '',
      equipment: [...(filming.equipment || [])],
      permissions: filming.permissions || '',
      notes: filming.notes || '',
      media: [...(filming.media || [])]
    };
  }
  function essentialShots(session) {
    return session.filming ? session.filming.shots.filter(shot => shot.priority === 'essential') : [];
  }
  function derivedProduction(session) {
    const shots = essentialShots(session);
    if (!shots.length) return 'planned';
    const done = shots.filter(shot => shot.done).length;
    if (done === 0) return 'planned';
    if (done === shots.length) return 'captured';
    return 'partially-captured';
  }
  function assertProductionAgrees(session) {
    if (!session.filming) {
      if (session.productionStatus !== 'not-required') fail('production', 'A session without filming is not-required');
      return;
    }
    const derived = derivedProduction(session);
    const status = session.productionStatus;
    if (derived === 'captured') {
      if (!HIGHER.includes(status)) fail('production', 'Essential shots are complete, so production cannot stay below captured');
      return;
    }
    if (status !== derived) fail('production', 'Production status contradicts the essential shots');
  }

  function sessionFrom(store, input, ids) {
    if (!input || !input.countryId || !input.destinationId) fail('session', 'A session needs a country and a destination');
    if (input.kind && !KINDS.includes(input.kind)) fail('kind', 'Bad session kind');
    const protectedEvent = !!input.protected;
    const fixed = protectedEvent || !!input.fixed;
    if (protectedEvent && input.flexible) fail('protected', 'A protected session cannot be flexible');
    const date = input.date || null;
    if (date && !validDate(date)) fail('date', 'Bad session date');
    if ((fixed || protectedEvent) && !date) fail('date', 'A fixed session needs a date');
    const timeZone = input.timeZone == null || input.timeZone === '' ? null : input.timeZone;
    if (timeZone && !validZone(timeZone)) fail('timezone', 'Bad time zone');
    const window = normaliseWindow(input.window, fixed, protectedEvent);
    if (fixed && !window.start) fail('time', 'A fixed session needs a start time');
    if (protectedEvent && !window.end) fail('time', 'A protected session needs an end time');
    const rawIds = [...new Set(input.experienceIds || [])];
    rawIds.forEach(id => { if (typeof id !== 'string' || !id) fail('experience', 'Bad experience id'); });
    const experienceRefs = rawIds.map(id => ({ id, status: referenceStatus(id) }));
    const filming = input.filming ? normaliseFilming(input.filming, store, ids) : null;
    const travelStatus = input.travelStatus || 'planned';
    if (!TRAVEL.includes(travelStatus)) fail('travel', 'Bad travel status');
    let productionStatus = input.productionStatus || (filming ? 'planned' : 'not-required');
    if (!PRODUCTION.includes(productionStatus)) fail('production', 'Bad production status');
    claim(ids, input.id || newId('session'), 'Session');
    const row = {
      id: input.id || [...ids].slice(-1)[0],
      countryId: String(input.countryId),
      destinationId: String(input.destinationId),
      experienceIds: experienceRefs.map(ref => ref.id),
      experienceRefs,
      date,
      timeZone,
      window,
      kind: input.kind || 'experience',
      fixed,
      protected: protectedEvent,
      travelStatus,
      productionStatus,
      source: normaliseSource(input.source, input.filming),
      filming
    };
    if (!input.productionStatus && filming) row.productionStatus = derivedProduction(row);
    assertProductionAgrees(row);
    return row;
  }

  function addProject(store, project) {
    if (!project || !project.title || !String(project.title).trim()) fail('project', 'A project needs a title');
    const ids = takenIds(store);
    claim(ids, project.id || newId('project'), 'Project');
    const row = {
      id: project.id || [...ids].slice(-1)[0],
      title: String(project.title).trim(),
      narrativePurpose: project.narrativePurpose || ''
    };
    store.projects.push(row);
    return row;
  }
  function addSession(store, input) {
    const row = sessionFrom(store, input, takenIds(store));
    assertNoConflict(store, row);
    store.sessions.push(row);
    return row;
  }
  function find(store, sessionId) {
    const session = store.sessions.find(item => item.id === sessionId);
    if (!session) fail('session', 'Unknown session ' + sessionId);
    return session;
  }
  function reschedule(store, sessionId, patch) {
    const session = find(store, sessionId);
    if (session.protected) fail('protected', 'Protected events cannot be moved');
    const nextDate = patch.date === undefined ? session.date : patch.date;
    if (nextDate && !validDate(nextDate)) fail('date', 'Bad session date');
    if (session.fixed && !nextDate) fail('date', 'A fixed session needs a date');
    const window = patch.window ? normaliseWindow(Object.assign({}, session.window, patch.window), session.fixed, false) : session.window;
    if (session.fixed && !window.start) fail('time', 'A fixed session needs a start time');
    const candidate = Object.assign({}, session, { date: nextDate, window });
    assertNoConflict(store, candidate);
    session.date = nextDate;
    session.window = window;
    if (session.travelStatus !== 'visited' && session.travelStatus !== 'skipped') session.travelStatus = 'rescheduled';
    return session;
  }
  function setTravelStatus(store, sessionId, status) {
    if (!TRAVEL.includes(status)) fail('travel', 'Bad travel status');
    const session = find(store, sessionId);
    session.travelStatus = status;
    return session;
  }
  function setProductionStatus(store, sessionId, status) {
    if (!PRODUCTION.includes(status)) fail('production', 'Bad production status');
    const session = find(store, sessionId);
    session.productionStatus = status;
    assertProductionAgrees(session);
    return session;
  }
  function setShotDone(store, sessionId, shotId, done) {
    const session = find(store, sessionId);
    if (!session.filming) fail('shot', 'This session has no shots');
    const shot = session.filming.shots.find(item => item.id === shotId);
    if (!shot) fail('shot', 'Unknown shot');
    shot.done = !!done;
    const derived = derivedProduction(session);
    if (derived === 'captured') {
      if (!HIGHER.includes(session.productionStatus)) session.productionStatus = 'captured';
    } else session.productionStatus = derived;
    return session;
  }
  function sessionsForProject(store, projectId) {
    return store.sessions.filter(session => session.filming && session.filming.projectIds.includes(projectId));
  }

  function upgradeShot(shot) {
    const priority = shot.priority || (shot.kind === 'optional' ? 'optional' : 'essential');
    const type = shot.type || (shot.kind === 'b-roll' ? 'b-roll' : shot.kind === 'audio' ? 'audio' : 'a-roll');
    const orientation = shot.orientation || (type === 'audio' ? 'audio-only' : 'both');
    return { id: shot.id, priority, type, orientation, title: shot.title, done: !!shot.done };
  }
  function upgrade(data) {
    if (!data || typeof data !== 'object') fail('store', 'Bad itinerary store');
    if (data.version === VERSION) return data;
    if (data.version !== 1) fail('version', 'Incompatible itinerary version');
    data.version = VERSION;
    data.projects = data.projects || [];
    data.sessions = (data.sessions || []).map(session => {
      const filming = session.filming ? Object.assign({}, session.filming) : null;
      if (filming) {
        filming.projectIds = filming.projectIds || (filming.projectId ? [filming.projectId] : []);
        delete filming.projectId;
        filming.shots = (filming.shots || []).map(upgradeShot);
      }
      const experienceIds = session.experienceIds || [];
      return Object.assign({}, session, {
        experienceIds,
        experienceRefs: session.experienceRefs || experienceIds.map(id => ({ id, status: 'unchecked' })),
        timeZone: session.timeZone || null,
        timeZoneAssumed: session.timeZone === 'Asia/Ho_Chi_Minh',
        source: session.source || blankSource(),
        filming
      });
    });
    return data;
  }

  function validateStore(data) {
    const store = upgrade(clone(data));
    if (!Array.isArray(store.projects) || !Array.isArray(store.sessions)) fail('store', 'Bad itinerary store');
    const ids = new Set();
    store.projects.forEach(project => {
      claim(ids, project.id, 'Project');
      if (!project.title) fail('project', 'A project needs a title');
    });
    store.sessions.forEach(session => {
      claim(ids, session.id, 'Session');
      if (!KINDS.includes(session.kind)) fail('kind', 'Bad session kind');
      if (session.date && !validDate(session.date)) fail('date', 'Bad session date');
      if (session.timeZone && !validZone(session.timeZone)) fail('timezone', 'Bad time zone');
      if (!session.window || (session.window.start && !validTime(session.window.start)) || (session.window.end && !validTime(session.window.end))) fail('time', 'Bad time window');
      if (session.window.start && session.window.end && session.window.end <= session.window.start) fail('time', 'End time must be after start time');
      if (session.protected && (!session.fixed || !session.date || !session.window.start || !session.window.end)) fail('protected', 'A protected session needs a fixed date and window');
      if (session.fixed && (!session.date || !session.window.start)) fail('time', 'A fixed session needs a date and start time');
      if (!TRAVEL.includes(session.travelStatus)) fail('travel', 'Bad travel status');
      (session.filming && session.filming.shots || []).forEach(shot => {
        claim(ids, shot.id, 'Shot');
        if (!PRIORITY.includes(shot.priority) || !SHOT_TYPE.includes(shot.type) || !ORIENTATION.includes(shot.orientation)) fail('shot', 'Bad shot fields');
        if (shot.type === 'audio' && shot.orientation !== 'audio-only') fail('shot', 'Audio shots are audio-only');
        if (!shot.title) fail('shot', 'A shot needs a title');
      });
      (session.filming && session.filming.projectIds || []).forEach(id => {
        if (!store.projects.some(project => project.id === id)) fail('project', 'Unknown project ' + id);
      });
      if (!Array.isArray(session.experienceRefs)) fail('experience', 'Experience references are missing');
      assertProductionAgrees(session);
    });
    for (let i = 0; i < store.sessions.length; i += 1) {
      for (let j = i + 1; j < store.sessions.length; j += 1) {
        if (conflicts(store.sessions[i], store.sessions[j])) fail('conflict', 'Stored sessions overlap a fixed or protected time');
      }
    }
    return store;
  }

  function readRaw(storage, key) {
    try { return storage.getItem(key); }
    catch (e) { fail('storage', 'Could not read ' + key); }
  }
  function writeRaw(storage, key, value) {
    try { storage.setItem(key, value); }
    catch (e) { fail('storage', 'Could not write ' + key); }
  }
  function snapshot(storage, now) {
    const keys = {};
    TRAVEL_KEYS.concat(STORE_KEY).forEach(key => {
      const raw = readRaw(storage, key);
      if (raw != null) keys[key] = raw;
    });
    return { at: now || new Date().toISOString(), keys };
  }
  function sameKeys(a, b) {
    const aKeys = Object.keys(a || {}).sort();
    const bKeys = Object.keys(b || {}).sort();
    return aKeys.length === bKeys.length && aKeys.every((key, index) => key === bKeys[index] && a[key] === b[key]);
  }
  function backupList(storage) {
    const raw = readRaw(storage, BACKUP_KEY);
    if (!raw) return [];
    try {
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) fail('backup', 'Backup store is not a list');
      return list;
    } catch (e) {
      if (e.code === 'backup') throw e;
      fail('backup', 'Backup store is malformed');
    }
  }
  function backup(storage, now) {
    const snap = snapshot(storage, now);
    const list = backupList(storage);
    const last = list[list.length - 1];
    if (last && sameKeys(last.keys, snap.keys)) return { snap: last, created: false };
    list.push(snap);
    writeRaw(storage, BACKUP_KEY, JSON.stringify(list));
    return { snap, created: true };
  }
  function load(storage) {
    const raw = readRaw(storage, STORE_KEY);
    if (raw == null) return null;
    let data;
    try { data = JSON.parse(raw); }
    catch (e) { fail('malformed', 'Itinerary store is malformed'); }
    return validateStore(data);
  }
  function save(storage, store) {
    const valid = validateStore(store);
    writeRaw(storage, STORE_KEY, JSON.stringify(valid));
    return valid;
  }
  function migrate(storage, now) {
    const before = {};
    TRAVEL_KEYS.forEach(key => { before[key] = readRaw(storage, key); });
    const backedUp = backup(storage, now);
    TRAVEL_KEYS.forEach(key => {
      if (readRaw(storage, key) !== before[key]) fail('migration', 'Migration changed ' + key);
    });
    let store = null;
    let created = false;
    const raw = readRaw(storage, STORE_KEY);
    if (raw == null) {
      store = empty();
      save(storage, store);
      created = true;
      backup(storage, now);
    } else store = load(storage);
    return { store, created, backup: backupList(storage).slice(-1)[0], backupCreated: backedUp.created || created };
  }
  function exportDocument(store, now) {
    return {
      format: 'tc1-itinerary-export',
      formatVersion: VERSION,
      exportedAt: now || new Date().toISOString(),
      store: validateStore(store)
    };
  }
  function restore(storage, payload, now) {
    let document = payload;
    if (typeof payload === 'string') {
      try { document = JSON.parse(payload); }
      catch (e) { fail('malformed', 'Export is malformed'); }
    }
    if (!document || document.format !== 'tc1-itinerary-export' || document.formatVersion !== VERSION) fail('version', 'Incompatible export');
    const store = validateStore(document.store);
    const before = {};
    TRAVEL_KEYS.forEach(key => { before[key] = readRaw(storage, key); });
    backup(storage, now);
    save(storage, store);
    TRAVEL_KEYS.forEach(key => {
      if (readRaw(storage, key) !== before[key]) fail('restore', 'Restore changed ' + key);
    });
    return store;
  }

  return {
    VERSION, STORE_KEY, BACKUP_KEY, TRAVEL_KEYS, TRAVEL, PRODUCTION, KINDS, PRIORITY, SHOT_TYPE, ORIENTATION,
    setCatalogue, empty, addProject, addSession, reschedule, setTravelStatus, setProductionStatus, setShotDone,
    sessionsForProject, backup, load, save, migrate, exportDocument, restore, validateStore, uuid
  };
});
