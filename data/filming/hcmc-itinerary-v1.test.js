const fs = require('fs');
const m = require('./itinerary-model-v1.js');
const store = m.validateStore(JSON.parse(fs.readFileSync(__dirname + '/hcmc-itinerary-v1.json', 'utf8')));
function assert(c, msg) { if (!c) throw new Error(msg); }
const ids = store.sessions.flatMap(s => s.experienceIds);
assert(new Set(ids).size === 27 && ids.length === 27, 'each live HCMC card is scheduled once');
assert(ids.every(id => /^exp:vietnam:ho-chi-minh-city:live-\d+$/.test(id)), 'ids match the runtime key');
assert(store.sessions.every(s => !s.filming && s.productionStatus === 'not-required'), 'no shot lists');
assert(store.sessions.filter(s => s.date).length === 24, '24 dated');
assert(store.sessions.filter(s => !s.date).length === 3, '3 left unscheduled');
assert(store.sessions.filter(s => s.fixed).length === 2, 'only the two day trips are fixed');
assert(store.sessions.every(s => s.timeZone === 'Asia/Ho_Chi_Minh'), 'zone was set because the sessions are in Saigon');
const days = [...new Set(store.sessions.map(s => s.date).filter(Boolean))].sort();
assert(days[0] === '2027-01-28' && days[days.length - 1] === '2027-02-03' && days.length === 7, 'seven days inside the existing 5–7 day stay');
console.log('hcmc itinerary tests passed');
