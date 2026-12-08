/* Travel Companion — Vietnam experience content V3.
 * Every Vietnam experience gets destination-specific, readable copy.
 * This is content-only: it does not change route order, current location, ratings,
 * Saved/Done/Skip state or the locked experience bank.
 */
(()=>{
'use strict';

const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const escSentence=s=>String(s||'').trim().replace(/\s+/g,' ');
const firstSentence=s=>{const t=escSentence(s);const m=t.match(/^.*?[.!?](?:\s|$)/);return (m?m[0]:t).trim()};

const DEST={
'Ho Chi Minh City':'Saigon’s mix of river-port commerce, Chinese-Vietnamese neighbourhoods, war history, temples, markets and modern high-rises',
'Cái Bè / Tân Phong':'orchard islands, narrow canals, garden houses and small family food workshops on the Tiền River',
'Sa Đéc':'flower-growing villages, old merchant streets and the layered river-trade history of a compact Mekong town',
'Cần Thơ':'the working Hậu River economy, wholesale river trade, tributary canals and island communities beyond the famous floating market',
'Long Xuyên':'an ordinary Hậu River trading city where ferries, fish farms and island agriculture still feel local rather than staged',
'Châu Đốc / Núi Sam':'pilgrimage culture, fish-farm river life and the Vietnamese, Khmer, Cham and Chinese mix near the Cambodian border',
'Trà Sư':'a seasonally flooded cajuput forest where birds, duckweed, water levels and dry-season ecology matter as much as the boat ride',
'Tịnh Biên / Tri Tôn':'the Seven Mountains landscape of Khmer villages, sugar palms, pilgrimage peaks and rice plains along the border belt',
'Bạc Liêu':'Khmer Buddhist heritage, southern Delta religious architecture and the less-visited cultural thread between the Mekong and Cambodia',
'Hà Tiên':'a Gulf frontier town shaped by the Mạc family, limestone hills, old temples, lagoons and island routes toward Cambodia',
'Kiên Lương':'coastal limestone, caves, fishing villages and small Gulf islands between Hà Tiên and Rạch Giá',
'Rạch Giá':'a working Gulf port where island ferries, seafood markets and Nguyễn Trung Trực’s resistance story anchor the city',
'Nam Du Islands':'small Gulf islands, fishing villages, clear-water coves and a slower overnight island rhythm',
'Bến Tre':'coconut islands, ferries, canals and cottage industries in the Delta’s best-known coconut-growing province',
'Trà Vinh':'Khmer Krom temples, language, food and rural life in one of Vietnam’s strongest Khmer-cultural regions',
'Vĩnh Long / Mang Thít':'Mekong island life paired with Mang Thít’s remarkable brick-kiln and pottery landscape',
'Phú Quốc':'fishing, fish-sauce production, pepper farms, marine trips and the island’s prison and protected-forest history',
'Côn Đảo':'a former penal colony where difficult prison history sits beside national-park forest, reefs and sea-turtle habitat',
'Vũng Tàu':'a port-and-beach peninsula layered with French military remnants, religious landmarks and a strong seafood culture',
'Đồng Xoài / Bình Phước':'red-soil rubber and cashew country, S’tiêng culture and wartime routes running toward Cambodia',
'Gia Nghĩa / Đắk Nông':'volcanic geology, lava tubes, coffee and pepper farms, and M’nông/Mạ highland culture',
'Đà Lạt':'a cool highland city where K’Ho culture, French-era planning, coffee, farms, pine forest and adventure activities overlap',
'Buôn Ma Thuột / Đắk Lắk':'Vietnam’s Robusta heartland, Ê Đê culture, plantation history and a highland city built around coffee',
'Lắk Lake':'M’nông lake communities, dugout-canoe traditions and a slower highland landscape south of Buôn Ma Thuột',
'Yok Đôn / Buôn Đôn':'dry deciduous forest, Sêrêpốk River history and a transition from elephant tourism toward welfare-led conservation',
'Pleiku / Gia Lai':'a volcanic Jrai plateau of crater lakes, extinct cones, coffee country, villages and strong regional food',
'Kon Tum':'Bahnar river country where communal houses, wooden Catholic architecture and village culture sit along the Đăk Bla',
'Măng Đen':'cool pine forest, waterfalls, medicinal plants and Xơ Đăng/M’Nâm communities on a quieter highland plateau',
'Khâm Đức / Phước Sơn':'remote Trường Sơn road country where Bh’noong culture and the 1968 Khâm Đức/Ngok Tavak battles share the landscape',
'Prao / Đông Giang':'Cơ Tu country centred on Gươl communal houses, carving, weaving, gong music and upland village life',
'A Lưới / A Shau Valley':'Tà Ôi and Pa Cô highland culture in a border valley heavily shaped by the Hồ Chí Minh Trail and wartime air campaign',
'Khe Sanh':'a red-basalt plateau where the 1968 battle, Route 9 and nearly a century of Arabica cultivation overlap',
'Western Ho Chi Minh Road':'one of Vietnam’s most remote paved mountain corridors, crossing landscapes once threaded by the wartime Hồ Chí Minh Trail network',
'Quy Nhơn':'a coast where Champa towers, Tây Sơn history, Bình Định martial arts and fishing villages sit beside excellent beaches',
'Phú Yên / Tuy Hòa':'a volcanic south-central coast of basalt headlands, fishing villages, lagoons, salt work and Hồ Chí Minh Sea Trail history',
'Nha Trang':'a major bay where Cham heritage, working fishing culture, swiftlet products and Vietnam’s accessible recreational diving scene meet',
'Hội An':'a former international trading port whose merchant architecture survives alongside craft villages, farms and river-island communities',
'Đà Nẵng':'a modern port city framed by Marble Mountains, Sơn Trà, fishing villages and the 1858 colonial-war opening',
'Hải Vân / Lăng Cô':'the mountain pass and lagoon corridor where the Trường Sơn meets the sea and the old north–south route squeezes through',
'Huế':'Vietnam’s Nguyễn-dynasty capital, with imperial architecture, ritual landscapes, court arts, crafts and one of the country’s most distinctive cuisines',
'Bạch Mã':'a forested national-park mountain with former French hill-station ruins, waterfalls, lakes and rapidly changing weather',
'Phong Nha / Quảng Bình':'world-class karst, underground rivers and cave systems layered over Hồ Chí Minh Trail history and rural Quảng Bình life',
'Hang Én':'a guided jungle-and-cave expedition built around an enormous river cave and an overnight camp inside',
'Pygmy / Hung Thoong':'a technical, operator-led jungle and cave expedition with rope work, underground water and remote camping',
'Sơn Đoòng':'a long-lead expedition through one of the world’s largest known cave passages, with dolines, underground jungle and multi-night camps',
'Ninh Bình':'10th-century capital history set inside flooded limestone karst, rice fields, pagodas and cycling country',
'Pù Luông':'Thai and Mường stilt-house villages, terraced valleys, water-wheel agriculture and footpaths through limestone mountains',
'Hà Nội':'more than a thousand years of capital-city history compressed into lakes, old quarters, colonial streets, markets, museums and food lanes',
'Hạ Long / Lan Hạ Bay':'a drowned limestone seascape where kayaking, caves and fishing-community history are better experienced slowly and away from mass-party boats',
'Cát Bà':'the largest island in the Hạ Long–Lan Hạ system, combining national-park forest, wartime caves, villages, cycling and small-boat access',
'Ba Bể':'a freshwater lake system enclosed by limestone forest and Tày stilt-house villages',
'Cao Bằng':'a border province of karst valleys, Tày/Nùng communities, revolutionary history and some of northern Vietnam’s strongest road scenery',
'Hà Giang Loop':'the Đồng Văn Karst Plateau, where huge mountain roads, H’Mông/Dao/Tày/Nùng communities, markets and former royal sites all matter',
'Hoàng Su Phì':'steep terraced mountains, Dao/Nùng/H’Mông/La Chí villages and ancient Shan Tuyết tea country reached best on foot',
'Mù Cang Chải':'H’Mông-engineered rice terraces wrapped around high passes and farming villages, with the landscape changing strongly by season',
'Y Tý':'a cold, high border landscape of Hà Nhì earthen houses, terraces, fog and remote mountain roads',
'Bắc Hà':'a highland market centre known for Flower H’Mông textiles, horse culture, corn agriculture and Bản Phố corn wine',
'Sa Pa':'a heavily visited hill town whose real value is in H’Mông and Red Dao villages, valley trails, herbal traditions and mountain passes',
'Hà Nội Return':'a deliberate reset stop for laundry, backups, editing, Vietnamese practice, favourite-food repeats and onward logistics'
};

const ALIAS=[
[/^châu đốc$/i,'Châu Đốc / Núi Sam'],
[/^tịnh biên \/ tri tôn \/ seven mountains$/i,'Tịnh Biên / Tri Tôn'],
[/^rạch giá \+ nam du$/i,'Rạch Giá'],
[/^đồng xoài \/ bình phước corridor$/i,'Đồng Xoài / Bình Phước'],
[/^đắk lắk \/ buôn ma thuột \/ lắk \/ yok đôn$/i,'Buôn Ma Thuột / Đắk Lắk'],
[/^prao \/ cơ tu country$/i,'Prao / Đông Giang'],
[/^khe sanh \/ hướng hóa$/i,'Khe Sanh'],
[/^quy nhơn \/ bình định$/i,'Quy Nhơn'],
[/^phú yên$/i,'Phú Yên / Tuy Hòa'],
[/^nha trang \/ khánh hòa$/i,'Nha Trang'],
[/^hạ long \/ lan hạ$/i,'Hạ Long / Lan Hạ Bay'],
[/^cave expeditions$/i,'Phong Nha / Quảng Bình']
];

function destKey(name){
  const s=String(name||'').trim();
  if(DEST[s])return s;
  for(const [re,to] of ALIAS)if(re.test(s))return to;
  const n=norm(s);
  const hit=Object.keys(DEST).find(k=>norm(k)===n||norm(k).includes(n)||n.includes(norm(k)));
  return hit||s;
}
function lens(destination){
  const k=destKey(destination?.name||destination);
  return DEST[k]||firstSentence(destination?.context||destination?.summary)||`the local story of ${k||'this stop'}`;
}

function cat(title,raw){
  const q=norm([title,raw?.raw||'',...(raw?.tags||[])].join(' '));
  if(/food|dish|eat|meal|breakfast|dinner|lunch|noodle|rice|cake|seafood|fish sauce|coffee|wine|tea|juice|beer|ruou|banh|bun|pho|goi|lau|com /.test(q))return'food';
  if(/market|bazaar|cho /.test(q))return'market';
  if(/homestay|overnight|sleep|camp|stilt house|yurt/.test(q))return'stay';
  if(/weav|carv|pottery|craft|make |workshop|painting|print|brocade|basket|rice paper|candy|fermentation|process|distill/.test(q))return'craft';
  if(/museum|palace|tomb|prison|battle|war|airfield|memorial|citadel|temple|pagoda|church|mosque|cathedral|trail history|resistance|royal|history/.test(q))return'history';
  if(/cycle|cycling|bike|bicycle/.test(q))return'cycle';
  if(/boat|sampan|kayak|canoe|ferry|paddle|cruise|river|lagoon/.test(q))return'water';
  if(/cave|hang |karst|lava tube/.test(q))return'cave';
  if(/trek|hike|summit|peak|pass|terrace|walk|road|backroad|loop|sunrise|sunset|viewpoint|cloud/.test(q))return'landscape';
  if(/snork|dive|swim|beach|island/.test(q))return'marine';
  if(/elephant|bird|wildlife|forest|mangrove|national park|orchard|farm|agricult|waterfall|lake/.test(q))return'nature';
  if(/village|community|gong|dance|ritual|elder|language|household|minority|khmer|cham|bahnar|hmong|dao|tay|nung|co tu|m nong|ede|jrai|stieng/.test(q))return'culture';
  return'local';
}

const R=(re,summary,action,best='')=>({re,summary,action,best});
const RULES=[
R(/war remnants museum/i,'Give the War Remnants Museum proper time rather than treating it as a quick landmark. Its photographs, military material and Vietnamese framing make it one of the most confronting places in Saigon for understanding the human cost and memory of the wars.','Go when you have the attention for heavy material, read beyond the headline exhibits and leave a quieter block afterwards instead of stacking it with entertainment.','Morning or early afternoon'),
R(/củ chi|cu chi/i,'Use Củ Chi to understand how the tunnel network supported concealment, movement and survival in a heavily contested rural district northwest of Saigon. The tunnels are the main story; the live-fire range is optional and should never dominate the visit.','Choose a reputable guide or small tour, crawl only sections you are comfortable with and treat any shooting-range component as completely optional.','Early morning'),
R(/chợ lớn|cho lon/i,'Explore Chợ Lớn as a living Chinese-Vietnamese commercial district, not a single “Chinatown” photo stop. Markets, clan halls, temples, medicine shops and food streets show how deeply Chinese communities shaped Saigon’s trading history.','Walk several blocks between markets and religious sites, stop for food and let the district take half a day rather than hopping between two famous buildings.','Morning into lunch'),
R(/secret commando|bunker/i,'Follow the story of Saigon’s clandestine commando network through one of the small houses or bunkers used to hide weapons, documents and fighters before major wartime operations. These tiny sites make the conflict feel far more domestic and immediate than a large museum.','Visit with interpretation where possible; the point is the hidden urban network and the people who maintained it, not simply the trapdoors.','Daytime'),
R(/cần giờ|can gio|rừng sác|rung sac|thạnh an|thanh an/i,'Use Cần Giờ as Saigon’s ecological counterweight: mangrove forest, tidal waterways and fishing communities at the mouth of the river system. Rừng Sác also adds wartime history, so the day works best when nature and history are combined.','Allow a full day, check transport and tide-dependent activities, and prioritise mangrove waterways or Thạnh An over rushed wildlife-photo stops.','Full day; conditions matter'),
R(/ghositaram/i,'Visit Ghositaram for its exuberant Khmer Buddhist architecture and for the way it links Bạc Liêu to the wider Khmer cultural belt of the southern Delta. It is a strong visual stop, but the more interesting layer is seeing a Khmer religious complex inside modern Vietnam.','Dress for an active temple, move quietly through worship areas and look closely at the rooflines, guardian figures and painted narrative detail rather than photographing only the façade.','Morning or late afternoon'),
R(/dawn floating/i,'Quieter than Cái Răng. Boats still trade fruit at first light. Coffee or hủ tiếu on the water before 8am, then it thins out.','Go before 8am, eat on a boat, leave when trading slows.','Before 8am'),
R(/sampan through|nipa canals/i,'Small rowboat under water-coconut palms. This is the bit every tour actually delivers — slow, shaded, 30–45 min.','Take the small boat, not a big tourist cruiser, and keep it unhurried.','Morning or late afternoon'),
R(/đông hòa hiệp|dong hoa hiep/i,'National heritage village. Seven listed houses, 150–200 years old. Walk the lane, not a ticketed theme park.','Pair one old house with the surrounding gardens and keep moving through the village.','Morning'),
R(/ba đức|ba duc/i,'1850 house, French-Nam Bộ mix, nacre furniture, family still lives there. Best overnight in Cái Bè — fruit, stories, breakfast in the garden.','Book ahead and sleep here so the village is not a day-trip.','Overnight'),
R(/coconut candy \+|popped rice/i,'Family kettle, not a factory show. Watch caramel coconut pulled and taste while hot. Worth 20 minutes if you skip the gift-shop pile.','Watch the pull, taste one piece, skip the souvenir stack.','Daytime'),
R(/islet ferry|local islet ferry/i,'Wooden ferry with bikes and aunties, not a tourist cruise. Five minutes that feels like the Delta.','Cross with local traffic and keep the bicycle on board if you have one.','Daylight'),
R(/tát mương|tat muong/i,'Drain a garden pond and catch fish by hand. Muddy, loud, very Mekong. Homestays run this if you ask — not on the standard tour loop.','Wear clothes you can destroy and do it only with a household that actually offers it.','Warm daylight'),
R(/tân phong orchard|tan phong orchard|tân phong cycling|tan phong cycling/i,'Biggest fruit island on the Tiền. Bike village lanes through rambutan, mango, coconut. Half a day if you linger.','Use a simple bike, stop for fruit in season and leave room for wrong turns.','Morning'),
R(/ông xoát|ong xoat|ông xoat|ong xoát/i,'Huế-style rường frame in the Mekong. Started 1818. Different from Ba Đức — more wood, less yellow stucco.','Confirm it is open, then pair it with Ba Đức on the same village walk.','Daytime'),
R(/home cooking class/i,'Spring rolls, herbs from the garden, Mekong lunch at a house not a restaurant. Half day with the boat.','Book through a homestay, cook what they actually eat, stay for lunch.','Late morning'),
R(/bánh tráng in the sun|banh trang in the sun/i,'Rice-paper village around Đông Hòa Hiệp since the 1940s. Sheets drying on racks. Try pulling one.','Go while sheets are drying and try one step if the maker invites you.','Morning'),
R(/cái bè church|cai be church|church on the tiền|church on the tien/i,'Gothic riverfront church — the town’s landmark from the water. Twenty minutes, free, good light late afternoon.','Walk or boat past it, go inside if open, do not spend a morning.','Late afternoon'),
R(/elevated flower nurseries|flower nurseries/i,'This is Sa Đéc. Flowers grown on racks over water, 950 hectares, 4,000 households. Walk Tân Quy Đông.','Go early, wander the lanes, pay a small photo fee only if a garden asks.','Early morning'),
R(/sampan between the beds/i,'Paddle the canals between chrysanthemum shelves. Farmers work from the boat. 30–45 min. This is flowers, not the Cái Bè nipa tunnel.','Take the small boat through the beds and keep it unhurried.','Morning'),
R(/sa nhiên|sa nhien|cái dao|cai dao|flower road/i,'2–3 km of gardens both sides. Gold before Tết. Bike or walk. Peak is two weeks before Lunar New Year.','Go at first light, cycle the road, and treat it as a working village the rest of the year.','Early morning; strongest before Tết'),
R(/wade the beds with a farmer/i,'Stand in the water and help water, prune or lift pots. Ask at a family garden. This is the bit the photo-stop tours skip.','Pay a small fee, wear clothes you can wet, and follow the grower.','Morning'),
R(/huỳnh thủy lê|huynh thuy le|the lover/i,'1895 Sino-French villa on the Sa Giang. Marguerite Duras, the novel, the film. 20–30 minutes inside: carved wood, tiles, family stuff.','Do this if you only have one day. Small ticket. Then walk the riverfront.','Morning'),
R(/kiến an cung|kien an cung|ông quách|ong quach/i,'Hokkien assembly hall, 100+ years, no nails in the woodwork. Quan Công, incense, lanterns. Quiet after the flower village.','Go after the nurseries, dress for a temple, 500 m from Thiên Hậu.','Daytime'),
R(/hủ tiếu sa đéc|hu tieu sa dec/i,'Rice noodles from Ngã Bát river water, sun-dried, not mushy. Bà Sẩm, Cô Liên, Phú Thành. Nước or khô. This is the town’s dish.','Eat it before the flowers or after. One bowl is enough.','Breakfast or lunch'),
R(/sa đéc wet market|sa dec wet market/i,'Biggest wholesale market in the area. Morning is the real one. Lotus, herbs, fish, nem. Pair with hủ tiếu next door.','Go early, eat nearby, skip it if you only came for the house.','Morning'),
R(/cái răng before dawn|cai rang before dawn/i,'Leave the hotel at 5:00. Peak 5:30–7:00, tour boats after 7. Wholesale fruit still happens. The one Cần Thơ card you cannot skip.','Leave before sunrise, use a small boat, and be on the water while trading is active.','Before dawn to about 08:00'),
R(/hủ tiếu on a boat|hu tieu on a boat/i,'Floating kitchen pulls alongside. Noodles, cà phê cột bầu, pineapple. Eat it in the channel, not after you dock. Same morning as the market.','Order from a vendor boat only while Cái Răng is still trading.','Before 8am, with Cái Răng'),
R(/cây bẹo|cay beo/i,'Bamboo pole with the day’s goods lashed on top so buyers can see from far off. Pineapple, yam, watermelon. Look up, not just at the boats.','Spot the poles while you are already at Cái Răng — not a separate outing.','Same dawn as Cái Răng'),
R(/phong điền|phong dien/i,'17 km out. Smaller, locals trading with locals, done by 7. Brooms, fish, rice paper — not just fruit.','Only if you hire a private boat and can still make Cái Răng first.','Before 7am'),
R(/cái răng|cai rang/i,'See Cái Răng before dawn while wholesale trading is still active and boats advertise produce from tall “cây bẹo” poles. The market is smaller than in its peak decades, so the value is observing the remaining working river economy rather than expecting a giant spectacle.','Leave before sunrise, use a small boat where practical, have breakfast or coffee on the river and continue into smaller tributaries after the main market.','Before dawn to about 08:00'),
R(/cồn sơn|con son/i,'6 km, 70 ha in the Hậu. Community tourism: orchard, fish raft, folk cakes. Skip the flying-snakehead show if it feels like a circus.','Take the ferry, pick a community host, and treat animal shows as optional.','Late morning to afternoon'),
R(/bình thủy ancient|binh thuy ancient|bình thủy ancient house/i,'1870 Dương mansion. French front, Vietnamese courtyard. Also used in The Lover film. Eight generations still lock the jack-wood doors.','Go before 11am, 20–40 min. After Cái Răng, not instead of it.','Morning, before 11'),
R(/ông pagoda|ong pagoda|quảng đông|quang dong/i,'Cantonese assembly hall, green tiles, red gates, Hai Bà Trưng street. Incense and carved wood, 10 minutes from Ninh Kiều.','Pair with the night walk, not a morning. Dress for a temple.','Late afternoon'),
R(/ninh kiều after dark|ninh kieu after dark/i,'Walking bridge, LED lotus, river lights. Sunset 16:45–18:00, then the promenade. Ốc nướng, nem, chè. This is the city, not another canal.','Walk the waterfront after dark and eat on the promenade.','Sunset into evening'),
R(/bánh xèo ninh kiều|banh xeo ninh kieu/i,'Thin, huge, shrimp and pork. 7 Tới is the local legend. Wrap with garden herbs, dip. One pancake is dinner.','Eat it at Ninh Kiều, not as a show. One is enough.','Evening'),
R(/bằng lăng|bang lang|stork garden/i,'Thốt Nốt — a long ride. Birds leave at 6am, return around 5pm. Sunset is the shot. Only if you have a spare afternoon.','Do not squeeze this onto Day 1. Go for the return, not the empty trees.','Late afternoon'),
R(/mỹ hòa hưng|my hoa hung|cù lao ông hổ|cu lao ong ho/i,'Cross from Long Xuyên to Mỹ Hòa Hưng/Cù Lao Ông Hổ for quiet island roads, agriculture and local ferries. The contrast with the city makes the stop useful precisely because very little is staged for visitors.','Take a bicycle or slow local transport, follow the island roads and combine the community with the Tôn Đức Thắng memorial if it interests you.','Morning or late afternoon'),
R(/bà chúa xứ|ba chua xu/i,'Bà Chúa Xứ is the spiritual centre of Núi Sam and one of southern Vietnam’s biggest pilgrimage cults. The shrine makes more sense as part of the whole mountain circuit, where Vietnamese, Chinese and local religious traditions overlap.','Visit respectfully, watch the flow of offerings and pilgrims, and pair it with Tây An, Thoại Ngọc Hầu’s tomb and Hang Pagoda rather than treating the shrine as a single stop.','Early morning or evening'),
R(/hang pagoda.*caves|caves around hang pagoda/i,'The caves around Hang Pagoda are small rock recesses and limestone passages beside the temple complex. They are not the pagoda courtyard, so combine them only if you want the short geology detour.','Check access and footing before entering any cave section.','Daytime'),
R(/rice plains|sunrise.*rice|sunset.*rice/i,'The rice plains around Núi Sam are flat agricultural fields seen from mountain roads and viewpoints. They are a landscape stop, not the floating fish-farm activity on the Hậu River.','Go at first or last light and stay on public tracks around working fields.','Sunrise or late afternoon'),
R(/long xuyên.*central market|central market/i,'Long Xuyên Central Market is a land-based city market serving the Hậu River town. It is not Cái Răng, so go for produce, cooked food and ordinary local trade rather than a floating-market spectacle.','Visit in the morning and eat from a busy local stall.','Morning'),
R(/mubarak mosque/i,'Mubarak Mosque is a Cham Muslim mosque in Châu Phong, across the river from Châu Đốc. It belongs to the same village visit as the ferry and weaving, so dress modestly and do not interrupt prayer.','Ask before entering or photographing, and time the visit around prayer.','Daytime'),
R(/cham brocade|brocade weaving/i,'Cham brocade weaving is a handloom craft practised in Châu Phong households. It belongs to the Cham-village visit rather than the Buddhist pilgrimage circuit around Núi Sam.','Arrange the visit through a local host and ask before photographing work.','Daytime'),
R(/cham cakes/i,'Cham cakes are small rice-flour snacks made and eaten in the Cham community around Châu Đốc. Treat tasting or making them as a food stop within the village visit, not a duplicate stand-alone activity.','Eat them fresh from a community or market source when available.','Daytime'),
R(/tung lò mò|tung lo mo/i,'Tung lò mò is a fermented beef sausage associated with Châu Đốc’s Cham food culture. It is usually sliced and eaten as a snack or with herbs, pickles and a sharp dipping sauce.','Buy from a busy specialist seller and try a small portion first.','Daytime'),
R(/mubarak mosque|cham village|châu phong|chau phong/i,'Cross the river toward Châu Phong to see a Cham Muslim community whose mosques, weaving and food add a cultural layer very different from the Buddhist pilgrimage sites around Núi Sam.','Use a local boat or ferry, dress modestly around the mosque, ask before photographing people and prioritise community-led weaving or food encounters.','Daytime; avoid prayer disruption'),
R(/trà sư boat journey|tra su boat journey/i,'A Trà Sư boat journey combines a faster motorboat approach with a quiet sampan through flooded cajuput channels. Water level and duckweed change by season, so this is one visit rather than three separate boat cards.','Go early or late, confirm water conditions, and choose the sampan section if it is operating.','Early morning or late afternoon'),
R(/birds and observation tower|evening bird return|birdwatching.*tower/i,'The Trà Sư observation tower looks over flooded cajuput forest as birds return toward evening. Bird activity is seasonal and the tower is part of the same forest visit, not a separate attraction.','Go late in the day, keep noise low and accept variable sightings.','Late afternoon'),
R(/trà sư|tra su|sampan|tắc ráng|tac rang/i,'Move through Trà Sư by both faster motorboat and quiet sampan if water levels allow, because the change in speed makes the flooded forest easier to read. In the dry season, expect less of the famous continuous green duckweed surface and focus more on birds and forest ecology.','Go early or toward evening for bird activity, check water conditions locally and keep expectations seasonal rather than chasing a single social-media image.','Early morning or late afternoon'),
R(/núi cấm|nui cam|bồ hồng|bo hong/i,'Climb Núi Cấm to experience the Seven Mountains as a real upland landscape above the otherwise flat Delta. Bồ Hồng, temples, streams and fruit gardens turn the mountain into a mix of pilgrimage route and hike.','Start cool, carry water and choose how much of the ascent to walk rather than assuming every section needs to be done on foot.','Early morning'),
R(/tà pạ|ta pa/i,'Use Tà Pạ for the combination of rice fields, lake, Khmer religious architecture and the open view back toward the Seven Mountains. The landscape changes sharply with crop and weather conditions.','Time the fields for softer light, include the pagoda and village context, and do not expect identical colours outside the strongest rice season.','Sunrise or late afternoon'),
R(/thạch động|thach dong/i,'Thạch Động is a limestone cave-hill tied to Hà Tiên’s folklore and frontier landscape. Climbing through the cave openings gives both a compact karst experience and wide views toward the Cambodian border plain.','Allow time for the cave chambers and viewpoints, wear footwear with grip and combine it with nearby historical sites rather than racing through.','Morning'),
R(/đá dựng|da dung/i,'Đá Dựng is a much more labyrinthine limestone hill than it looks from outside, with cave passages, openings and shrines threaded through the karst. It is one of Hà Tiên’s best geology-meets-local-story stops.','Follow the marked route, carry a light if useful and avoid unmarked cave detours where access or footing is uncertain.','Morning'),
R(/hải tặc|hai tac|pirate islands/i,'Stay on the Hải Tặc/Pirate Islands long enough to see them as working fishing communities rather than a day-trip beach. The name is the hook; the better experience is boats, seafood, island roads and the quieter Gulf evening.','Plan an overnight, confirm boats and weather, and arrange fishing or seafood-making only through local hosts rather than assuming it is always available.','Overnight; check sea conditions'),
R(/hang mo so|mo so/i,'Explore Hang Mo So as part of Kiên Lương’s unusual limestone corridor, where caves, wetlands and wartime use overlap in a very small area. The cave is more interesting with local historical context than as a generic grotto.','Check current access, use a local guide if needed and pair it with the nearby Hòn Chông/Chùa Hang coast.','Daytime'),
R(/nam du/i,'Give Nam Du at least an overnight so the archipelago is more than a ferry turnaround. Fishing villages, small roads, coves and boat trips are the core experience, with snorkelling only worthwhile when visibility and sea conditions cooperate.','Choose one island base, check ferry weather, hire local transport or walk the loop and keep one flexible block for a boat trip.','2–3 days; sea conditions matter'),
R(/coconut candy|coconut-processing|coconut processing/i,'See coconut production in Bến Tre at household scale, where the fruit is split into many products rather than sold only as fresh coconuts. A hands-on candy or processing stop makes the province’s “coconut country” identity concrete.','Choose a small producer, watch the full process and try one step yourself if invited; avoid turning it into a compulsory souvenir stop.','Daytime'),
R(/vàm hồ|vam ho/i,'Vàm Hồ adds bird habitat and wetland forest to Bến Tre’s orchard-and-canal story. It works best as a quieter nature stop, with wildlife activity varying by season and time of day.','Go when birds are active, keep noise down and treat sightings as variable rather than guaranteed.','Early morning or late afternoon'),
R(/âng pagoda|ang pagoda|ao bà om|ao ba om/i,'Pair Âng Pagoda with Ao Bà Om to see a major Khmer Buddhist complex within its broader ritual and community landscape. The site is one of Trà Vinh’s clearest introductions to Khmer Krom architecture and religious life.','Dress respectfully, walk the lake and temple grounds slowly and look for Khmer script, roof decoration and sculpture rather than only the main façade.','Morning or late afternoon'),
R(/cồn chim|con chim/i,'Cồn Chim is a small island community using low-impact tourism to connect visitors with the local shrimp-rice system, gardens and household food. It is strongest when the experience feels like a village day rather than a package of mini-games.','Cross by local ferry, cycle or walk between households and prioritise farming, cooking and conversation over staged activities.','Half day'),
R(/mang thít|mang thit|brick-kiln|brick kiln|kiln country/i,'Travel through Mang Thít’s canal-side brick-kiln landscape, where red conical kilns record a once much larger ceramics industry. Seeing them from both road and water explains how clay, fuel, bricks and boats shaped the district.','Use a boat if available, enter only kilns where permission is explicit and time part of the visit for softer late-day light.','Late afternoon'),
R(/fish-sauce barrel|first-press fish sauce|fish sauce.*phú quốc|fish sauce.*phu quoc/i,'Go inside a Phú Quốc fish-sauce barrel house to understand the island’s long fermentation tradition, from anchovy and salt to different grades of finished nước mắm. Tasting several grades turns a familiar condiment into an actual production story.','Choose a producer that explains the process, smell and taste deliberately, and buy only if transport and luggage make sense.','Daytime'),
R(/starfish beach/i,'Visit the north-coast beach for the setting, not for handling starfish. The wildlife rule is simple: leave animals in the water and do not move them for photographs.','Keep hands off marine life, choose a quieter time if possible and combine the beach with the northern-island road rather than making starfish the sole purpose.','Morning; tide and crowds matter'),
R(/bảy cạnh|bay canh|turtle/i,'A Bảy Cạnh turtle-conservation visit is worthwhile only when the season, park rules and authorised programme align. Nesting and release activity is wildlife conservation, not a guaranteed nightly show.','Book only through legitimate park-linked channels, follow light/noise restrictions and accept that wildlife timing may change the plan.','Seasonal; usually night/early morning'),
R(/tiger cages|phú hải prison|phu hai prison|cow shed|pier 914/i,'Work through Côn Đảo’s prison sites as one connected penal-colony story rather than isolated attractions. The cells, “tiger cages”, forced-labour sites and Pier 914 are difficult places, and the context matters more than dramatic photographs.','Allow several hours, read interpretation carefully and keep the visit respectful; break it up if the material becomes overwhelming.','Morning'),
R(/christ the king|shoulder platforms/i,'Climb inside Vũng Tàu’s Christ the King statue to the shoulder platforms for one of the city’s stranger viewpoints. The interior stairway turns a familiar hilltop monument into a physical experience rather than just a skyline photo.','Go early before heat and queues, follow clothing rules and check that the internal climb is operating before planning around it.','Early morning'),
R(/hòn bà|hon ba/i,'Walk to Hòn Bà only when the tidal causeway is genuinely exposed. The small island shrine is secondary to the unusual low-tide crossing itself, and the return window matters.','Check tide timing locally, wear footwear for wet rock and never push the crossing once water is rising.','Low tide only'),
R(/sóc bom bo|soc bom bo/i,'Use Sóc Bom Bo to connect Bình Phước’s wartime story with living S’tiêng culture. Rice pounding, gongs, longhouse traditions and oral history are meaningful when interpreted by local people rather than staged as a performance checklist.','Seek community-led interpretation, stay for conversation or an overnight if available, and do not treat cultural objects as props.','Afternoon into evening'),
R(/krông nô|krong no|chư bluk|chu bluk|lava/i,'The Krông Nô lava-tube system is the geological reason Đắk Nông is different from every other highland stop on this route. Basalt caves, volcanic craters and archaeological evidence reveal a landscape created by eruptions long before coffee plantations arrived.','Use an authorised route or guide, wear proper footwear and do not enter unapproved lava caves simply because an opening is visible.','Daytime; access must be confirmed'),
R(/datanla canyoning|canyoning/i,'Do Đà Lạt canyoning as a full adventure day: rappels, water, scrambling and controlled descents through the Datanla system. It is a better fit for the city than a passive waterfall stop because the highland terrain is the activity.','Book a reputable operator, check what safety equipment and insurance are included and keep the day free of major plans afterwards.','Book ahead; morning start'),
R(/k’ho coffee|k ho coffee|coffee farm.*đà lạt|coffee farm.*da lat/i,'Visit a K’Ho-linked coffee farm or roastery to follow Đà Lạt coffee from plant and processing method through roasting and cupping. The value is comparing flavours and learning who controls the crop, not just buying beans.','Choose a producer that can explain cultivation and processing, taste side by side and ask how altitude and variety affect the cup.','Morning'),
R(/bidoup|núi bà|nui ba/i,'Use Bidoup–Núi Bà for the deeper forest side of Đà Lạt, ideally as a two-day trek if time allows. The route moves beyond pine plantations into higher-elevation forest and can add K’Ho interpretation when led well.','Book a legitimate guide/operator, prepare for rain and temperature changes and keep the overnight version only if it adds real trail time.','Book ahead; 1–2 days'),
R(/yok đôn ethical elephant|yok don ethical elephant|elephant tracking|former mahouts/i,'Make Yok Đôn’s welfare-led elephant programme the standard for elephant encounters on this trip: observe elephants moving and feeding in forest without riding, touching or tricks. Former mahouts working as conservation guides add an important transition story.','Book the recognised ethical programme, keep distance, follow the guide and skip any alternative that reintroduces riding or performance.','Book ahead; early start'),
R(/lắk lake sunrise|lak lake sunrise|dugout canoe/i,'See Lắk Lake early, when the water and M’nông villages are quieter, and use a dugout-canoe trip to understand the lake as a lived landscape rather than a resort backdrop.','Go at sunrise if weather cooperates, use a local boatman and combine the water time with Buôn Jun or M’Liêng rather than riding elephants.','Sunrise'),
R(/chư đăng ya|chu dang ya/i,'Climb or circle Chư Đăng Ya to read Gia Lai’s volcanic landscape directly: a crater cone now intensively farmed on fertile basalt soil. The pattern of fields inside and around the cone is as interesting as the view.','Go early or late for cooler temperatures and better light, stay on used paths and ask before entering farm plots.','Sunrise or late afternoon'),
R(/kon k’tu|kon k tu/i,'Stay or spend a long block in Kon K’Tu to experience Bahnar village form around the tall communal nhà rông, river, farms and family homes. It is strongest after day-trippers leave.','Use a community homestay if available, walk without rushing, join food or gong activity only when invited and leave room for an unscheduled river morning.','Overnight'),
R(/vi rơ ngheo|vi ro ngheo/i,'Use Vi Rơ Ngheo for a smaller Xơ Đăng village stay around forest, orchids and highland household life rather than treating Măng Đen as only pine roads and waterfalls.','Arrange through local/community contacts, stay for a meal or overnight and ask before photographing homes, ceremonies or people.','Overnight if possible'),
R(/ngok tavak|khâm đức battlefield|kham duc battlefield|old airfield/i,'Read Khâm Đức and Ngok Tavak as a connected May 1968 battlefield and evacuation landscape. The Australian connection at Ngok Tavak is important, but unexploded ordnance means this is not a place for independent off-track exploration.','Use a legitimate local guide for battlefield locations, stay on known safe routes and never enter scrub or disturbed ground to hunt for relics.','Daytime; guide/UXO check'),
R(/gươl|guol/i,'Use a Cơ Tu Gươl communal house as the entry point to village social life, carving and ritual symbolism rather than viewing it as a decorative building. The carved posts and figures are easier to understand with an elder or local interpreter.','Ask for explanation, look closely at carving themes and join craft or gong activity only when the community invites it.','Daytime or early evening'),
R(/a bia|hamburger hill/i,'Climb A Bia/Hamburger Hill for battlefield topography rather than a triumphalist war story. The 1969 fighting is remembered very differently depending on perspective, and the physical ridge explains why the battle was so costly.','Go with a knowledgeable guide, stay on safe established routes because of UXO risk and make space for Vietnamese as well as American accounts.','Morning; guide recommended'),
R(/tà ôi zèng|ta oi zeng|zèng weaving|zeng weaving/i,'Try Tà Ôi zèng weaving to see how beadwork is incorporated directly into the textile rather than added later. Motifs carry social and aesthetic meaning, making this one of A Lưới’s strongest hands-on cultural experiences.','Visit a cooperative or household, ask what motifs mean and try a small weaving step without turning the encounter into a costume-photo session.','Daytime'),
R(/tà cơn|ta con|khe sanh combat base/i,'Walk the Tà Cơn/Khe Sanh Combat Base site with the 1968 siege in mind: airstrip, trenches, bunkers and the surrounding hills make the scale of the battle easier to understand than photographs alone.','Use interpretation that includes multiple perspectives, then connect the site to Route 9 and Làng Vây rather than treating it as an isolated American base.','Morning'),
R(/khe sanh coffee|arabica farm|100 years of khe sanh coffee/i,'Follow Khe Sanh’s Arabica story from nearly a century of cultivation on the plateau into today’s smaller specialty-coffee revival. It gives the town an identity beyond the battlefield.','Visit a working producer, compare processing methods and cups, and ask how farmers balance coffee economics with Khe Sanh’s war-tourism image.','Morning'),
R(/khe gát|khe gat/i,'Stop at Khe Gát to understand how a concealed wartime airfield could operate inside the Hồ Chí Minh Trail network. The story is easy to miss from the modern road because the landscape has reclaimed much of the evidence.','Use a guide or reliable interpretation, keep to legal accessible areas and treat the site as part of the wider Trail story rather than relic hunting.','Daytime'),
R(/tám cô|tam co|eight ladies/i,'Visit Hang Tám Cô/Eight Ladies Cave as a memorial site on the western Hồ Chí Minh Road. The cave is associated with young transport volunteers killed during wartime bombing, so it should be approached as a place of remembrance, not adventure caving.','Read the memorial context, behave quietly and do not wander into uncleared surrounding terrain because the corridor still carries UXO risk.','Daytime'),
R(/bánh ít towers|banh it|twin towers|dương long|duong long|cánh tiên|canh tien/i,'Use Bình Định’s Cham towers as a sequence rather than one token ruin: each complex changes the way you read the former Vijaya heartland around Quy Nhơn. Brick construction, hill placement and surviving sculpture make the landscape part of the architecture.','Choose two or three complexes with different settings, go in cooler light and read enough Champa history to distinguish them rather than collecting photos.','Morning or late afternoon'),
R(/martial arts|staff technique|master\/family school/i,'Take a real Bình Định martial-arts lesson to connect the province’s Tây Sơn history with a living family-school tradition. Even a beginner session is more memorable than watching a demonstration if the teacher explains stance, movement and lineage.','Arrange a legitimate school or master, dress to move, learn a short sequence or staff technique and treat the lesson respectfully rather than as a performance.','Arrange ahead'),
R(/hòn yến|hon yen/i,'Time Hòn Yến around tide and light so you can see its volcanic coastal forms and, where access is allowed, the shallow reef landscape. Lobster farming and nearby fishing life make the stop more than a scenic headland.','Check low-tide access, avoid standing on living reef and pair the landscape with a village or boat component rather than chasing one photo.','Low tide / early or late light'),
R(/phú mỹ basket|phu my basket|lận thúng|lan thung/i,'See a Phú Yên basket-boat workshop from bamboo splitting through weaving, waterproofing and finally trying to row one. The full process explains why the round thúng chai remains useful to small coastal fishing crews.','Visit a working maker, try a weaving or rowing step if invited and pay for the craft experience rather than expecting a free demonstration.','Daytime'),
R(/03:00 salt|salt baking|salt field/i,'Join the salt work only if a genuine producer is operating: the very early start shows how heat, evaporation and manual labour shape Phú Yên’s traditional salt economy. This is a worksite, not a staged sunrise attraction.','Confirm the activity the day before, arrive when the workers actually start and follow instructions around hot pans, ponds and private production areas.','Around 03:00 when operating'),
R(/open water|scuba licence|scuba certification/i,'Use Nha Trang for the Open Water certification you already want to complete, giving the course a full three-day block instead of squeezing training between sightseeing. The qualification matters more than any single fun dive.','Book a reputable dive centre, confirm agency, pool/confined-water training, equipment, medical requirements and exactly how many qualifying dives are included.','BOOK AHEAD · allow 3 days'),
R(/po nagar|pô nagar|yan po nagar/i,'Visit Pô Nagar as an active religious complex with Cham origins rather than just “the old towers in Nha Trang”. The site’s long worship history, including the later Vietnamese Thiên Y A Na tradition, makes cultural continuity the interesting part.','Go early, dress for an active sacred site and look at the surviving tower plan, sculpture and worship activity before the tour groups peak.','Early morning'),
R(/old town dawn|japanese covered bridge|assembly halls|merchant house/i,'Walk Hội An’s old town at dawn before shops and tour groups take over, when the street plan, merchant houses and riverfront are easiest to read as a former trading port. The Japanese bridge and Chinese assembly halls then make sense as pieces of that larger commercial network.','Start on foot before breakfast, enter a small number of heritage buildings with attention and return later only for the atmosphere you actually want.','Dawn'),
R(/thanh hà|thanh ha.*pottery/i,'Go to Thanh Hà for a hands-on pottery session that connects Hội An to the craft villages that supplied its trading economy. Working the clay yourself makes the village more than a quick wheel-throwing demonstration.','Use a family workshop, try shaping a simple piece and spend some time walking the kiln and neighbourhood areas beyond the demonstration room.','Morning'),
R(/trà quế|tra que/i,'Work for a short block in Trà Quế’s herb gardens to understand the intensive small-plot farming behind many Hội An cooking classes. Watering, planting and harvesting are more useful than a costume-heavy photo stop.','Choose a farm-led experience, help with an actual task and pair it with cooking only if the food component is genuinely hands-on.','Morning'),
R(/mỹ sơn|my son/i,'Reach Mỹ Sơn at opening to see the Champa sanctuary before heat and tour groups flatten the experience. Brick construction, Hindu iconography and visible bomb damage make it one of the best places to understand central Vietnam before Đại Việt dominance.','Use a knowledgeable guide or good interpretation, walk the groups in order and leave enough time to study construction and damage rather than rushing between towers.','At opening'),
R(/marble mountains|huyền không|huyen khong/i,'Explore Marble Mountains as a layered cave-and-pagoda landscape, especially Huyền Không Cave, where Buddhist use and wartime history occupy the same limestone massif. The internal spaces are more interesting than the outside viewpoints alone.','Go early, wear shoes for steep polished steps and give the caves enough time before moving on to Non Nước stone-carving workshops.','Early morning'),
R(/red-shanked douc|douc|sơn trà|son tra/i,'Use Sơn Trà for a careful wildlife-and-landscape morning, with red-shanked doucs as a possible highlight rather than a guaranteed sighting. The peninsula’s forest, coast and military history are valuable even when the monkeys do not appear.','Go early, keep distance from wildlife, never feed animals and use a knowledgeable local guide if locating doucs responsibly is a priority.','Early morning'),
R(/nam ô|nam o.*fish sauce|fish-sauce tradition/i,'Visit Nam Ô for its fishing-village and fish-sauce tradition, where anchovies, salt and long fermentation connect directly to the coast. The nearby reef is an added landscape experience when tide and access are suitable.','Choose a producer that explains the process, go around dawn if you want working boats and check tide before planning any reef walk.','Dawn or low tide'),
R(/hải vân gate|hai van gate|full pass|ride full pass/i,'Cross the Hải Vân Pass slowly enough to feel why this ridge was a strategic north–south choke point for centuries. The restored gate, rail views and sudden change between mountain and sea make the journey itself the attraction.','Use legal insured transport, stop only where it is safe to pull off and allow weather to change the plan rather than forcing the pass in poor visibility.','Morning or late afternoon; weather dependent'),
R(/lập an|lap an|oyster/i,'Stop at Lập An Lagoon to see Lăng Cô’s oyster-farming landscape against the mountains. The working lagoon is more interesting when paired with a local boat or simple oyster meal rather than just a roadside photograph.','Go around dawn or late afternoon, ask before entering working areas and choose a small local place for oysters if they are in good condition.','Dawn or sunset'),
R(/imperial city|forbidden purple|citadel/i,'Give Huế’s Imperial City a substantial block: gates, courts, temples and the remains of the Forbidden Purple City are the core of the Nguyễn capital. The 1968 battle damage is one layer of a much longer royal history, not the whole story.','Arrive at opening, follow a chronological route through the complex and take breaks rather than trying to “finish” every building at speed.','At opening'),
R(/tự đức|minh mạng|khải định|gia long|royal tomb/i,'Use Huế’s royal tombs to compare how different Nguyễn emperors imagined death, landscape and kingship. Tự Đức, Minh Mạng and Khải Định are visually distinct enough that the sequence is worth doing deliberately.','Choose two or three based on interest, cluster transport efficiently and read the political/architectural differences rather than treating them as interchangeable temples.','Morning or late afternoon'),
R(/nhã nhạc|nha nhac/i,'Hear Nhã nhạc as a surviving court-music tradition tied to the Nguyễn imperial system, not generic “traditional music”. The instrumentation, costume and ceremonial function make more sense after visiting the Citadel.','Choose a credible performance, read a little about the ensemble beforehand and avoid stacking it after an exhausting full day of tombs.','Evening'),
R(/bạch mã|bach ma|five lakes|đỗ quyên|do quyen|hải vọng|hai vong/i,'Use Bạch Mã as a full mountain day combining summit views, forest, the Five Lakes and Đỗ Quyên Waterfall rather than a single viewpoint drive. Cloud and rain can completely change what is worthwhile.','Check trail and weather status, carry rain protection and water, and drop exposed or long sections if visibility or footing deteriorates.','Full day; weather check'),
R(/phong nha cave/i,'Enter Phong Nha Cave by river so the approach and underground river remain part of the experience. It is the classic accessible cave here, useful for understanding the karst before any harder expedition.','Go earlier in the day, combine the boat journey and cave without rushing and avoid treating it as interchangeable with Paradise Cave.','Morning'),
R(/paradise cave/i,'Walk deep enough into Paradise Cave to appreciate its enormous dry passage and formations rather than stopping at the first lit chamber. Its scale and dry-cave character make it materially different from Phong Nha Cave.','Go at opening if possible, take the stairs slowly in heat and preserve energy if you are doing a larger cave expedition on another day.','At opening'),
R(/hang én|hang en/i,'Hang Én is a proper jungle-and-cave expedition: trek in, cross river sections, enter one of the world’s huge cave passages and sleep at the famous beach camp inside. The overnight and approach are part of the experience, not transport to it.','Book the authorised expedition well ahead, pack for wet feet and changing cave conditions, and keep the surrounding days light for recovery.','BOOK AHEAD · 2 days'),
R(/pygmy|hung thoong/i,'The Pygmy/Hung Thoong route is a more technical remote-caving expedition involving jungle travel, rope systems and underground water. Choose it because you want the expedition process, not simply another giant cave photograph.','Use the specialist operator, follow technical instructions closely and leave enough recovery time around the multi-day itinerary.','BOOK AHEAD · 2–3 days'),
R(/sơn đoòng|son doong/i,'Sơn Đoòng is the life-list cave expedition: enormous passages, underground river, giant dolines and internal jungle unfold over several days rather than one dramatic chamber. The commitment, remoteness and logistics are the point.','Treat this as a long-lead booking, meet operator fitness requirements and protect several buffer days around the expedition rather than building a tight onward schedule.','LONG-LEAD BOOKING · 4+ days'),
R(/tràng an|trang an/i,'Take Tràng An by small rowboat through flooded karst corridors, caves and temple stops to understand why Ninh Bình’s landscape and early-capital history are intertwined. The route is strongest when the boat traffic is still light.','Go early, choose a route based on caves/history rather than just duration and keep the same day otherwise simple.','Early morning'),
R(/hang múa|hang mua/i,'Climb Hang Múa for the dragon-ridge view over Tam Cốc’s limestone towers and rice fields. It is the obvious Ninh Bình viewpoint, but steep stairs and exposure mean the ascent deserves its own time rather than a rushed sunset sprint.','Start before heat or crowds, wear secure shoes and stay conservative on exposed ridge sections.','Sunrise or early morning'),
R(/cúc phương|cuc phuong/i,'Use Cúc Phương for more than a forest walk: the primate and turtle rescue centres, ancient trees and prehistoric-cave context make it one of northern Vietnam’s most layered national-park days.','Check centre opening arrangements, choose one meaningful forest walk and avoid overloading the day with every possible park stop.','Full day'),
R(/water wheels|bamboo channels/i,'See Pù Luông’s water wheels and bamboo channels as working irrigation technology rather than rustic decoration. They show how valley agriculture moves water through terraced fields without modern pumps.','Walk between villages with a local guide or host, stay out of working channels and combine the water systems with a terrace or homestay route.','Morning or late afternoon'),
R(/temple of literature/i,'Make the Temple of Literature a priority in Hanoi because it links the city to nearly a millennium of Confucian education and elite state culture. Courtyards, stelae and the former academy are much richer with historical context.','Go near opening, read the scholar-stelae story and give the courtyards time before moving into the denser Old Quarter.','At opening'),
R(/hỏa lò|hoa lo/i,'Hỏa Lò is essential for understanding both French colonial repression and the later American-war prisoner narrative. The surviving site is only a fraction of the original prison, so interpretation matters more than scale.','Read both chronological layers carefully and resist reducing the museum to the “Hanoi Hilton” section alone.','Morning or early afternoon'),
R(/long biên bridge|long bien bridge/i,'Walk part of Long Biên Bridge at dawn while trains, motorbikes and Red River activity bring the structure to life. The bridge’s colonial origins and repeated wartime damage make it one of Hanoi’s strongest pieces of living infrastructure.','Go around first light, keep to safe pedestrian areas and continue down toward the river or nearby market neighbourhoods if access is straightforward.','Dawn'),
R(/egg coffee/i,'Have egg coffee in Hanoi as a specific city tradition rather than a generic sweet drink. The whipped egg mixture over strong coffee is at its best when you compare it with the phin coffee you have been drinking further south.','Choose a long-running or well-regarded café, drink it slowly and log it as a Hanoi passport item rather than repeating it everywhere.','Any time; good as an afternoon stop'),
R(/overnight boat|lan hạ|lan ha.*overnight/i,'Choose an overnight boat that spends meaningful time in quieter Lan Hạ or less-congested parts of the bay rather than a mass-party circuit. Sleeping on the water gives you sunrise, evening light and time for kayaking that a day trip cannot reproduce.','Book ahead, compare actual routes and cabin/boat size, and confirm what is included rather than choosing solely on the word “luxury”.','BOOK AHEAD · overnight'),
R(/hospital cave/i,'Hospital Cave is Cát Bà’s must-do historical site: a multi-level wartime complex hidden inside limestone, built to shelter medical and command functions from bombing. The contrast between natural cave and engineered interior makes it memorable.','Go with enough time to understand the rooms and wartime use, then pair it with national-park or island history rather than another generic cave.','Morning'),
R(/ba bể|ba be|puông|puong|pác ngòi|pac ngoi|hua mạ|hua ma/i,'Use Ba Bể as a connected lake-and-village landscape: boat sections, Puông Cave, Tày stilt-house communities and forest trails all reinforce one another. Staying in Pác Ngòi or another village makes the lake feel less like a day excursion.','Base in a village, combine one boat day with one land walk or cycle and keep wildlife/forest expectations low-key.','2–3 days'),
R(/bản giốc|ban gioc/i,'See Bản Giốc as both a huge karst waterfall and a border landscape shared with China. The surrounding rice fields and river valley are part of the experience, so do not arrive, photograph the falls and leave immediately.','Check current border-zone access rules, go early, and combine the falls with nearby caves or villages without attempting informal border crossings.','Morning'),
R(/pác bó|pac bo|lenin stream|cốc bó|coc bo/i,'Visit Pác Bó for the landscape of Hồ Chí Minh’s 1941 return to Vietnam, using Cốc Bó Cave and Lenin Stream to connect revolutionary history to a very remote border setting.','Read the historical sequence, walk only designated areas and treat border restrictions as real even when the scenery feels informal.','Morning'),
R(/phong nậm|phong nam/i,'Make Phong Nậm Valley a priority for the road-and-village landscape itself: limestone towers rise from fields and small settlements with far fewer visitors than Bản Giốc. It is a place to slow down rather than “do” one attraction.','Use a legal local route, stop for short walks and viewpoints, and avoid entering fields or homes without invitation.','Morning or late afternoon'),
R(/nho quế|nho que/i,'Descend to the Nho Quế River to see Mã Pí Lèng’s limestone gorge from below, which changes the scale of the Hà Giang Loop completely. The boat ride is short; the canyon perspective is the reason to do it.','Time the descent/boat efficiently with the pass day, use authorised access and keep weather and road conditions in mind for the return climb.','Morning or early afternoon'),
R(/mã pí lèng sky path|ma pi leng sky path/i,'Walk part of the Mã Pí Lèng Sky Path rather than experiencing the pass only from the road. On foot, the exposed limestone terrain and depth of the Nho Quế gorge become much more physical.','Use a safe established section, wear proper shoes and skip exposed sections in rain, strong wind or poor visibility.','Morning; weather dependent'),
R(/lũng cú|lung cu/i,'Go to Lũng Cú for the far-north border landscape and the communities around it, not just for a flag-tower selfie. The approach across the Đồng Văn Plateau is as important as the monument.','Climb the tower if open, then leave time for nearby villages and stay within clearly permitted border areas.','Morning'),
R(/h’mông king|hmong king|vương palace|vuong palace/i,'Visit the Vương family/H’Mông King’s Palace to understand the wealth, opium-era trade and political complexity of the Đồng Văn Plateau before modern borders hardened. The stone-and-timber compound is one of the loop’s strongest historical stops.','Use interpretation that explains the Vương family and regional politics, then connect the palace to nearby H’Mông villages rather than treating it as a decorative mansion.','Daytime'),
R(/lùng tám|lung tam|hemp weaving/i,'See Lùng Tám’s H’Mông hemp process from fibre preparation and dyeing through weaving, because the labour behind the finished indigo cloth is the interesting part. It is one of the loop’s best craft stops when the cooperative is genuinely working.','Ask for a process explanation, watch several stages and buy only if you actually want the textile rather than feeling obliged.','Daytime'),
R(/shan tuyết|shan tuyet/i,'Try ancient Shan Tuyết tea in Hoàng Su Phì where old high-mountain tea trees are part of village agriculture rather than a city tasting-room story. Picking or processing, when genuinely available, makes the tea much easier to understand.','Use a local producer or homestay, compare fresh leaf and finished tea and ask how altitude and tree age affect harvest and price.','Morning; seasonal work varies'),
R(/khau phạ|khau pha/i,'Cross Khau Phạ Pass slowly because it is the geographic hinge of Mù Cang Chải: steep valleys, terraces and high-mountain weather open out on both sides. The road is an experience, not dead transit.','Stop only at safe pull-offs, check cloud/rain and keep paragliding as a seasonal/date-watch activity rather than an assumption.','Morning or late afternoon'),
R(/mâm xôi|mam xoi|raspberry hill/i,'See Mâm Xôi/Raspberry Hill as one concentrated example of Mù Cang Chải’s terraced engineering, then move beyond it so the district does not collapse into one famous photo. Crop stage changes the look dramatically.','Go early, use designated paths and local access arrangements, and pair it with a village or broader terrace walk.','Sunrise'),
R(/earthen|choản thèn|choan then|hà nhì|ha nhi/i,'Walk a Hà Nhì village around Y Tý to understand why thick rammed-earth houses suit a cold, foggy high-border climate. The architecture is lived-in, so the visit should feel like a village walk rather than an open-air museum.','Use a local host or guide if possible, ask before entering compounds or photographing people and leave time for weather to hide or reveal the surrounding mountains.','Morning'),
R(/hoàng a tưởng|hoang a tuong/i,'Visit Hoàng A Tưởng Palace to see the unusual French-Chinese architecture of a powerful local family in colonial-era Bắc Hà. It gives useful context before the Sunday market and surrounding Flower H’Mông villages.','Tour the compound with the family/political history in mind and pair it with the market or village countryside rather than treating it as a standalone mansion.','Daytime'),
R(/bản phố|ban pho|corn wine/i,'Go to Bản Phố for corn-wine production in the agricultural landscape where the drink actually comes from. Seeing fermentation and distillation makes the ubiquitous “corn wine” offered around the north much less abstract.','Visit a genuine household producer, taste moderately and ask about the corn and starter culture instead of turning the stop into a drinking challenge.','Daytime'),
R(/tả phìn|ta phin|herbal bath/i,'Make a Red Dao herbal bath in Tả Phìn a must-do because it combines recovery with living plant knowledge. The bath is more meaningful when the producer explains how the herbs are gathered and prepared rather than selling it as a generic spa treatment.','Use a Red Dao-run household or cooperative, ask about ingredients and preparation and pair it with village walking or embroidery rather than rushing back to Sa Pa.','Late afternoon or evening'),
R(/fansipan/i,'Choose Fansipan based on weather and energy: the cable car gives rapid access to the summit complex, while a trek is a separate full mountain objective. Cloud can erase the views, so do not force the day just because it is booked.','Check the forecast, choose cable car or trek deliberately and keep the rest of the day light if you hike.','Clear-weather morning')
];

function exactScopeAllows(r,destination){
  const d=destKey(destination?.name||destination),src=r.re.source;
  const guards=[
    ['secret commando|bunker',['Ho Chi Minh City']],
    ['flower village|flower road|flower nurser',['Sa Đéc']],
    ['elevated flower',['Sa Đéc']],
    ['sampan between',['Sa Đéc']],
    ['wade the beds',['Sa Đéc']],
    ['hủ tiếu sa đéc|hu tieu sa dec',['Sa Đéc']],
    ['sa đéc wet|sa dec wet',['Sa Đéc']],
    ['hủ tiếu on a boat|hu tieu on a boat',['Cần Thơ']],
    ['cây bẹo|cay beo',['Cần Thơ']],
    ['phong điền|phong dien',['Cần Thơ']],
    ['ninh kiều after dark',['Cần Thơ']],
    ['bằng lăng|bang lang|stork garden',['Cần Thơ']],
    ['ông pagoda|ong pagoda',['Cần Thơ']],
    ['sampan|tắc ráng|tac rang',['Trà Sư']],
    ['coconut candy|coconut-processing|coconut processing',['Bến Tre','Cái Bè / Tân Phong']],
    ['dawn floating|nipa canals|islet ferry|ông xoát|ong xoat|tát mương|tat muong|cái bè church|cai be church|home cooking class|popped rice',['Cái Bè / Tân Phong']],
    ['brick-kiln|brick kiln|kiln country',['Vĩnh Long / Mang Thít']],
    ['turtle',['Côn Đảo']],
    ['old airfield',['Khâm Đức / Phước Sơn']],
    ['arabica farm',['Khe Sanh']],
    ['oyster',['Hải Vân / Lăng Cô']],
    ['full pass',['Hải Vân / Lăng Cô']],
    ['citadel',['Huế']],
    ['overnight boat',['Hạ Long / Lan Hạ Bay']],
    ['corn wine',['Bắc Hà']]
  ];
  for(const [needle,allowed] of guards){if(src.includes(needle)&&!allowed.includes(d))return false}
  return true;
}
function ruleFor(destination,title,raw){const q=String(title||'')+' '+String(raw?.raw||'');return RULES.find(r=>r.re.test(q)&&exactScopeAllows(r,destination))}
function cleanTitle(title,raw){
  let t=escSentence(title).replace(/\s*[.;…]+$/,'').trim();
  const plus=t.split(/\s+\+\s+/);
  if(plus.length>1)t=plus[0].replace(/…$/,'').trim();
  t=t.replace(/\s+(MUST|S\+\+|S\+)$/i,'').trim();
  const q=norm((raw?.raw||'')+' '+t);
  if(/^preferred overnight$/.test(norm(t)))return'Heritage garden-house homestay';
  if(/keep small rural market experience/.test(q))return'Small rural market wander';
  if(/cargo working boat hitch/.test(q))return'Working-boat ride toward Cần Thơ — wildcard only';
  if(/avoid packaged phoenix turtle islet/.test(q))return'Phoenix/Turtle Islets — skip unless there is a specific reason';
  if(/commercial cong troi dong giang not required/.test(q))return'Cổng Trời Đông Giang — optional commercial stop';
  return t;
}
function actionFor(kind,name,place){
 const by={market:`Go during the active trading period, walk the main aisle and side lanes, try one local item and leave if it starts feeling like a souvenir-only stop.`,stay:`Arrive before dark, settle in, share at least one meal and protect an unscheduled morning or evening around ${name}.`,craft:`Watch the maker first, ask what each step does, try only what is offered and pay fairly for teaching or finished work.`,history:`Read or listen to the interpretation before moving on, then connect ${name} to one other site or neighbourhood in ${place}.`,cycle:`Use a basic route with room for detours, carry water and stop whenever a ferry, workshop, field or street scene is more interesting than the planned line.`,water:`Confirm the route and return point, keep valuables dry and use the boat time to watch shore life rather than spending the whole trip behind a camera.`,cave:`Confirm access and equipment, wear grippy footwear and stay inside the route used by the guide or site operator.`,landscape:`Start in cooler light, carry water and change the plan if rain, heat, cloud or road conditions make the experience less worthwhile.`,marine:`Check sea/tide conditions first, use reef-safe behaviour and skip the activity rather than forcing poor visibility or rough water.`,nature:`Go quietly, keep distance from wildlife and treat sightings as a bonus; the habitat itself should still make the visit worthwhile.`,culture:`Use a local host, guide or cooperative where it adds real explanation; ask before entering, photographing or joining an activity.`,food:`Order the local version, ask what is distinctive about it and save or mark it tried in the food passport if it earns a place there.`,local:`Walk it slowly, stop when something catches your attention and keep enough time free to follow a local recommendation.`};
 return by[kind]||by.local;
}
function bestFor(kind,raw){
 const q=norm((raw?.raw||'')+' '+(raw?.booking||''));
 if(/sunrise|dawn|before dawn|05 30|03 00/.test(q))return'Early morning';
 if(/sunset|after dark|night|evening/.test(q))return'Late afternoon / evening';
 if(/tide/.test(q))return'Tide dependent';
 if(/weather|cloud/.test(q))return'Weather dependent';
 if(/season|festival|date watch/.test(q))return'Season/date dependent';
 if(kind==='market')return'Morning unless the market is specifically nocturnal';
 if(kind==='landscape'||kind==='cycle'||kind==='nature')return'Morning or late afternoon';
 return'Flexible';
}
function generic(destination,title,raw){
  const place=destKey(destination?.name||destination)||'this stop',localLens=lens(destination),kind=cat(title,raw),name=cleanTitle(title,raw),context=firstSentence(destination?.context||destination?.summary||''),second=context&&!norm(context).includes(norm(name))?context:'';
  const catchLine={market:'Go while it is trading.',food:'Eat it where it is made.',history:'Read it. Do not only photograph the front.',water:'The boat is the point.',cave:'Stay on the route that is open.',marine:'Check the tide and the sea before you commit the day.',nature:'Quiet, and seasonal. Nothing is guaranteed.',culture:'Only if you are invited in.',stay:'Sleep here only if the evening is part of it.',craft:'Watch it being made.',cycle:'Keep it slow enough to stop.',landscape:'Light and weather decide it.'};
  const lead=second||localLens;
  const summary=`${name}. ${place}. ${lead}${catchLine[kind]?' '+catchLine[kind]:''}`;
  return {summary,action:actionFor(kind,name,place),best:bestFor(kind,raw)};
}
function specificNote(destination,title,item,raw){
  const place=destKey(destination?.name||destination)||'this stop';
  const blob=[item?.title,item?.name,raw?.name].filter(Boolean).join(' + ');
  const seen=new Set();
  const bits=[];
  for(const part of blob.split(/\s+\+\s+/)){
    const bit=escSentence(part).replace(/\s*[.;…]+$/,'').trim();
    const key=norm(bit);
    if(!key||seen.has(key)||/^locked during the destination/.test(key))continue;
    seen.add(key); bits.push(bit);
  }
  if(bits.length>1){
    const detail=bits.slice(1,5).join(', ');
    return `${bits[0]}. ${place}. ${detail.charAt(0).toLocaleUpperCase('vi-VN')+detail.slice(1)}.`;
  }
  return '';
}
function enrich(destination,item){
  const raw=item?.raw||{},title=cleanTitle(item?.title||item?.name||'Experience',raw),exact=ruleFor(destination,title,raw);
  if(exact){
    return {title,summary:escSentence(exact.summary),why:escSentence(exact.summary),action:escSentence(exact.action),best:exact.best||bestFor(cat(title,raw),raw),source:'vietnam-v3'};
  }
  const note=specificNote(destination,title,item,raw);
  const base=generic(destination,title,raw);
  const summary=note||base.summary;
  return {title,summary:escSentence(summary),why:escSentence(summary),action:escSentence(base.action),best:base.best||'Flexible',source:note?'vietnam-note':'vietnam-v3'};
}
window.TC1VietnamExperienceContent={enrich,destKey,lens,category:cat,ruleFor,profileCount:Object.keys(DEST).length,exactRuleCount:RULES.length,version:'2026-12-08-notes'};
})();
