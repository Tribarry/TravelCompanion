const fs = require('fs');
const m = require('./itinerary-model-v1.js');
const store = m.validateStore(JSON.parse(fs.readFileSync(__dirname + '/hcmc-itinerary-v1.json', 'utf8')));
function assert(c, msg) { if (!c) throw new Error(msg); }
const byLive = Object.fromEntries(store.sessions.map(s => [s.experienceIds[0].split(':').pop(), s]));
const ids = store.sessions.flatMap(s => s.experienceIds);
assert(new Set(ids).size === 27 && ids.length === 27, 'each live HCMC card is here once');
assert(store.sessions.every(s => !s.filming && s.productionStatus === 'not-required'), 'no shot lists');
const musts = ['live-3','live-17','live-26','live-24','live-18','live-6','live-7','live-8','live-9','live-10','live-12','live-13'];
musts.forEach(id => assert(byLive[id].date, 'must is dated ' + id));
assert(byLive['live-3'].fixed && byLive['live-3'].date === '2027-01-31', 'VinWonders takes a day');
assert(byLive['live-26'].fixed && byLive['live-26'].date === '2027-02-01', 'Rừng Sác takes a day');
assert(!byLive['live-15'].date, 'Củ Chi stays off because it ranked keen');
assert(store.sessions.filter(s => !s.date).length === 5, 'five left unscheduled');
const days = [...new Set(store.sessions.map(s => s.date).filter(Boolean))].sort();
assert(days[0] === '2027-01-28' && days.at(-1) === '2027-02-03' && days.length === 7, 'still inside the 5–7 day stay');
console.log('hcmc itinerary tests passed');
