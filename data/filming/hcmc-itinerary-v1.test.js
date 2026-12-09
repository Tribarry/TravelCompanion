const fs = require('fs');
const m = require('./itinerary-model-v1.js');
const store = m.validateStore(JSON.parse(fs.readFileSync(__dirname + '/hcmc-itinerary-v1.json', 'utf8')));
function assert(c, msg) { if (!c) throw new Error(msg); }
const byExp = {};
store.sessions.forEach(s => s.experienceIds.forEach(id => { byExp[id] = s; }));
const live = Object.keys(byExp).filter(id => id.includes(':live-'));
assert(live.length === 27, 'all 27 bank cards are on the plan');
assert(store.sessions.every(s => !s.filming), 'no shot lists');
const days = [...new Set(store.sessions.map(s => s.date))].sort();
assert(days[0] === '2027-01-28' && days.at(-1) === '2027-02-10' && days.length === 14, 'two weeks');
assert(byExp['exp:vietnam:ho-chi-minh-city:live-3'].date === '2027-01-31', 'VinWonders stays a day');
assert(byExp['exp:vietnam:ho-chi-minh-city:live-15'].date === '2027-02-04', 'Củ Chi moved into week two');
for (const id of ['flyover-starry-sky','saigon-street-photography','chill-skybar']) {
  const full = 'exp:vietnam:ho-chi-minh-city:' + id;
  const ref = store.sessions.flatMap(s => s.experienceRefs).find(r => r.id === full);
  assert(ref && ref.status === 'unresolved' && byExp[full].date, id + ' is added and not pretended to be in the bank');
}
assert(byExp['exp:vietnam:ho-chi-minh-city:flyover-starry-sky'].date === '2027-02-02', 'Bitexco sits on the Nguyễn Huệ day');
console.log('hcmc itinerary tests passed');
