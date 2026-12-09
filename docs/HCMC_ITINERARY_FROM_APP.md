# Ho Chi Minh City itinerary, from your ranks

Branch only. Not on the live site. No shot lists.

## What changed

The first build treated every card as equal and left VinWonders, the night bus and the water puppets off the calendar. Your saved ranks do the opposite. This rebuild follows `src/data/hcmc-ranks.json`.

Musts are all on a day. Keens go on a day only when they sit next to a must. A keen that needs its own day or its own evening stays in the file with no date.

The stay on the page is still 5–7 days. This uses 7, from 28 Jan 2027 to 3 Feb 2027. Tết begins 6 Feb, and the reported public break starts 4 Feb. Staying for Tết is a longer stop than the card allows. That was not added.

Rừng Sác is a must and “Cần Giờ mangroves + Monkey Island” is a keen, but the live app stores them as one card (`live-26`). One session. The must wins, so the day is kept.

The herbal pharmacy street is on the live list and was not in the rank file. It is unscheduled, not invented as a must.

## Days

| Date | What |
|---|---|
| Thu 28 Jan | Musts. Post Office, Notre-Dame, Tân Định, Bùi Viện if the flight is not late |
| Fri 29 Jan | Musts. War Remnants, the commando network and bunker, Landmark 81 at dusk |
| Sat 30 Jan | FITO, the must. Chợ Lớn, Bình Tây and Hồ Thị Kỷ are the keens on the same ground |
| Sun 31 Jan | VinWonders. The whole day. Not a confirmed ticket |
| Mon 1 Feb | Cần Giờ and Rừng Sác. The whole day. One card |
| Tue 2 Feb | Book Street, 42 Nguyễn Huệ, Bến Thành, Nguyễn Huệ, then the night bus |
| Wed 3 Feb | Fish sauce, Reunification Palace, Jade Emperor, then the river cruise |

Nothing is marked protected. Nothing has been booked.

## Left unscheduled

- Củ Chi. Keen, and it needs a day. The two day-trips are the musts.
- Motorbike food tour. Keen. The three evenings are already musts.
- Water puppet show. Keen. Swap it for the cruise if you change your mind. The cruise stays, because it is the must.
- District 4 food crawl. Keen. It needs a long lunch the must days do not have.
- Herbal pharmacy street. Not in the rank file.

## File

`data/filming/hcmc-itinerary-v1.json`

The shooting guide is still not started. If the ranks on your phone are newer than this file, send them and this gets built again.
