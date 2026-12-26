// Travel guide data for MyWay. Prices are AUD per adult. Main ticket prices checked against operator, booking and park sites on 25 December 2026; the rest are estimates.
// stay: [budget, comfort, luxury] as [name, note, price per night when two share]
// eat: one or two popular restaurants per stop as [name, what it is, rough price, months open]
// acts: [name, start hour, hours, price, slot, interest, options]
//   slot: m morning, q quick stop after lunch, a afternoon, f full day, e evening
//   options: mo months it runs, no weekdays to avoid (0 = Sunday), L lunch included, D dinner included, min and max days in the stop for it to be offered, tip a short warning,
//   top a must-see, z area number (stops in the same area are put on the same day)
// A fourth value of 1 on a stay means its meals are included.
// later: a second base used from the given day of the stop (Tasmania)
const winter=[6,7,8,9],summer=[11,12,1,2,3,4];
const GUIDE={
syd:{stay:[['YHA Sydney Harbour','The Rocks, dorms and private rooms',75],['Pullman Quay Grand Sydney Harbour','Circular Quay',230],['Park Hyatt Sydney','The Rocks, on the water',600]],
 eat:[['Harry’s Café de Wheels, Woolloomooloo','famous for its pies',18],['Sydney Fish Market, Blackwattle Bay','seafood by the water',32]],
 acts:[['Opera House tour and The Rocks',9.5,3,50,'m','culture',{z:1,top:1}],['Bondi to Coogee walk and a swim',9,3.5,0,'m','beach',{z:2,top:1}],['Taronga Zoo by ferry',9.5,3.5,75,'m','wildlife',{z:1,top:1}],['Walk the Harbour Bridge to the Pylon Lookout',10,2,20,'m','culture',{z:1,top:1}],
 ['Ferry to Manly Beach',13.5,3.5,20,'a','beach',{z:1,top:1}],['Royal Botanic Garden and Mrs Macquarie’s Chair',14,2,0,'a','culture',{z:1,top:1}],['Watsons Bay and South Head',14,2.5,0,'a','beach',{z:2}],['Darling Harbour and the aquarium',14,2.5,50,'a','wildlife',{z:3}],['Art Gallery of NSW',14,2,0,'a','culture',{z:3}],['Sydney Tower Eye',14.5,1.5,40,'a','culture',{z:3}],['Hunter Valley wineries day tour',8,10,190,'f','food',{min:6}],['Newtown shops and street art',14.5,2.5,0,'a','food'],
 ['Queen Victoria Building',13,1,0,'q','culture',{z:3}],['Hyde Park and St Mary’s Cathedral',13,1,0,'q','culture',{z:3}],['Barangaroo Reserve',13,1,0,'q','culture',{z:1}]]},
blue:{stay:[['YHA Blue Mountains','Katoomba',45],['The Carrington Hotel','Katoomba, near the station',110],['Ardour Lilianfels','Katoomba, near Echo Point',220]],
 eat:[['Wintergarden, Hydro Majestic','valley views',85],['The Carrington Hotel, Katoomba','historic hotel dining',45]],
 acts:[['Scenic World rides',9.5,3,65,'m','culture',{z:1,top:1}],['Grand Canyon walk, Blackheath',9,3.5,0,'m','hike',{z:2}],['Blue Mountains Botanic Garden, Mount Tomah',10,2.5,0,'m','culture',{z:2}],['Prince Henry Cliff Walk, Katoomba to Leura',9.5,3,0,'m','hike',{z:1}],
 ['Three Sisters at Echo Point',14.5,1.5,0,'a','culture',{z:1,top:1}],['Wentworth Falls lookouts',14,2.5,0,'a','hike',{top:1}],['Leura village and gardens',14,2.5,0,'a','culture',{z:1}],['Blackheath village and Evans Lookout',14,2,0,'a','hike',{z:2}],
 ['Katoomba Cascades',13,.75,0,'q','hike',{z:1}],['Govetts Leap lookout',13,.75,0,'q','hike',{z:2,top:1}]]},
snow:{stay:[['YHA Thredbo','Thredbo village',70],['Thredbo Alpine Hotel','Thredbo village',170],['Lake Crackenback Resort','Crackenback',240]],
 eat:[['Wildbrumby Distillery café','between Thredbo and Jindabyne',32],['Cascades, Thredbo','mountain views',65]],
 acts:[['Skiing or a lesson at Thredbo',8.5,7.5,260,'f','snow',{mo:winter,top:1}],['Chairlift and Mount Kosciuszko walk',9,6.5,55,'f','hike',{mo:summer,top:1}],['Snowshoe walk',9.5,3,75,'m','snow',{mo:winter}],['Thredbo Valley walk',9.5,3,0,'m','hike',{mo:[10,11,12,1,2,3,4,5]}],['Dead Horse Gap walk',9,3.5,0,'m','hike',{mo:summer}],['Yarrangobilly Caves',9.5,6,35,'f','hike',{top:1}],
 ['Lake Jindabyne foreshore',14.5,2,0,'a','hike'],['Charlotte Pass lookout',14.5,2,0,'a','hike',{mo:summer,top:1}],['Distillery tasting at Wildbrumby',14.5,1.5,15,'a','food'],
 ['Thredbo village and river path',13,1,0,'q','hike']]},
reef:{stay:[['YHA Cairns Central','Cairns',45],['Pacific Hotel Cairns','Esplanade',130],['Crystalbrook Riley','Cairns waterfront',220]],
 eat:[['Ochre, Marlin Parade','native Australian ingredients',70],['Prawn Star, Marlin Marina','seafood on a moored boat',45]],
 acts:[['Boat trip to the outer Great Barrier Reef',8,8.5,320,'f','beach',{L:1,top:1}],['Daintree Rainforest and Mossman Gorge tour',7,11.5,240,'f','wildlife',{L:1,top:1}],['Kuranda by scenic train',8,8,140,'f','hike',{top:1,shut:[['2027-05-18','2027-05-31'],['2027-07-19','2027-12-06']]}],['Fitzroy Island day trip',8.25,8.25,115,'f','beach'],['Atherton Tablelands waterfalls',9,7,120,'f','hike'],['Cairns Aquarium',10,2,55,'m','wildlife',{z:1}],
 ['Cairns Esplanade lagoon',14.5,2.5,0,'a','beach',{z:1}],['Palm Cove beach',14.5,2.5,0,'a','beach'],['Cairns Botanic Gardens',14.5,2,0,'a','wildlife',{z:1}],
 ['Marina boardwalk',13,1,0,'q','beach',{z:1}],['Cairns Night Markets',19,1.5,0,'e','food']]},
kaka:{pass:m=>m>4&&m<11?40:25,stay:[['Manbiyarra Border Store hostel','near Ubirr',50],['Mercure Kakadu Crocodile Hotel','Jabiru',150],['Cooinda Lodge','near Yellow Water',230]],
 eat:[['Barra Bar and Bistro, Cooinda','near Yellow Water',45],['Manjmukmuk, Jabiru','at the Crocodile Hotel',55]],
 acts:[['Yellow Water sunrise cruise',6.5,2,130,'m','wildlife',{z:2,top:1}],['Burrungkuy (Nourlangie) rock art walk',8.5,3,0,'m','culture',{top:1}],['Maguk gorge, if signed open',9,5.5,0,'f','hike',{mo:[5,6,7,8,9,10]}],
 ['Ubirr rock art, then sunset',15.5,3.5,0,'a','culture',{z:1,top:1,tip:'check the sunset time'}],['Warradjan Aboriginal Cultural Centre',14,2,0,'a','culture',{z:2}],['Mamukala Wetlands',15,2,0,'a','wildlife'],
 ['Cahills Crossing viewing platform',13.5,1,0,'q','wildlife',{z:1}],['Bowali Visitor Centre',13,1,0,'q','culture']]},
red:{pass:38,stay:[['Outback Hotel and Lodge','Yulara',90],['Desert Gardens Hotel','Yulara',220],['Sails in the Desert','Yulara',330]],
 eat:[['Outback BBQ and Bar, Yulara','cook your own dinner',45],['Geckos Cafe, Yulara','casual meals',35]],
 acts:[['Uluru base walk with a guide',7,4,180,'m','culture',{z:1,top:1}],['Kata Tjuta, Valley of the Winds',7,4.5,30,'m','hike',{z:2,top:1}],['Kings Canyon rim walk day tour',5,12.5,345,'f','hike',{top:1,tip:'cooked breakfast included'}],
 ['Uluru sunset viewing',17,1.5,0,'a','culture',{z:1,top:1,tip:'check the sunset time'}],['Cultural Centre and Mutitjulu Waterhole',14.5,2.5,0,'a','culture',{z:1}],['Kata Tjuta dune viewing area',15,1.5,0,'a','hike',{z:2}],
 ['Gallery of Central Australia, Yulara',13,1,0,'q','culture'],
 ['Sounds of Silence dinner under the stars',17.5,4,290,'e','culture',{D:1}],['Field of Light',20,1,50,'e','culture',{top:1}],['Guided stargazing',20,1,50,'e','culture']]},
ning:{pass:17,stay:[['RAC Exmouth Cape Holiday Park','Exmouth',80],['Mantarays Ningaloo','Exmouth marina',190],['Sal Salis Ningaloo Reef','Cape Range, meals included',1000,1]],
 eat:[['Whalers, Exmouth','seafood',55],['Froth Craft Brewery, Exmouth','local beer and casual meals',35]],
 acts:[['Swim with whale sharks',7.5,8.5,620,'f','wildlife',{mo:[3,4,5,6,7],L:1,top:1}],['Swim with humpback whales',7.5,8.5,540,'f','wildlife',{mo:[8,9,10],L:1,top:1}],['Drift snorkel at Turquoise Bay',9,3.5,0,'m','beach',{z:1,top:1}],['Coral Bay turtles and manta rays',6,10,350,'f','wildlife',{L:1,top:1}],['Snorkel and rest at Lakeside',9.5,3,0,'m','beach',{z:1}],['Mandu Mandu Gorge walk',8,3.5,0,'m','hike',{z:1}],['Ningaloo Aquarium and Discovery Centre',9.5,2,26,'m','wildlife',{z:2}],
 ['Yardie Creek gorge boat tour',14,2.5,70,'a','hike',{z:1,top:1}],['Sunset at Vlamingh Head lighthouse',16.5,2,0,'a','beach',{z:2}],['Charles Knife Canyon lookouts',15,2,0,'a','hike',{z:2}],
 ['Exmouth Town Beach',13,1,0,'q','beach',{z:2}]]},
marg:{stay:[['Margaret River Tourist Park','cabins, near town',60],['Margarets in Town Apartments','town centre',90],['Cape Lodge','Yallingup vineyard estate',300]],
 eat:[['Vasse Felix, Cowaramup','winery restaurant',95],['Settlers Tavern, Margaret River','local pub',45]],
 acts:[['Cellar door tour with lunch',10,6,150,'f','food',{L:1,top:1}],['Busselton Jetty and underwater observatory',9.5,2.5,40,'m','beach',{z:1,top:1}],['Lake Cave',10,1.5,26,'m','hike',{z:3,top:1}],['Cape Naturaliste lighthouse walk',9,3.5,20,'m','hike',{z:1}],['Beginner surf lesson',9,2,75,'m','beach'],['Jewel Cave',9.5,2,26,'m','hike',{z:3}],
 ['Cape Leeuwin Lighthouse',14,2.5,20,'a','beach',{z:3,top:1}],['Boranup karri forest drive',14,2.5,0,'a','hike',{z:3}],['Yallingup Beach and Ngilgi Cave',14.5,2,32,'a','beach',{z:1}],['Surf beaches at Prevelly',14.5,2.5,0,'a','beach',{z:2}],['Hamelin Bay',14.5,2,0,'a','wildlife',{z:3}],
 ['Canal Rocks',13.5,.75,0,'q','beach',{z:1}],['Sugarloaf Rock',13.5,.75,0,'q','beach',{z:1}],['Boranup Lookout',13,.5,0,'q','hike',{z:3}]]},
kang:{stay:[['Mercure Kangaroo Island Lodge','American River',90],['Sea Dragon Kangaroo Island','Dudley Peninsula',220],['Southern Ocean Lodge','south-west coast, meals included',1600,1]],
 eat:[['Sunset Food and Wine, American Beach','ocean views',95,[12,1,2,3,4]],['Vivonne Bay Bistro','near the beach',28],['Tirage, Kingscote','in town',70]],
 acts:[['Sea lions at Seal Bay',9.5,2,42,'m','wildlife',{z:1,top:1}],['Remarkable Rocks and Admirals Arch',9,6.5,15,'f','hike',{top:1}],['Vivonne Bay and Little Sahara dunes',10,3,40,'m','beach',{z:1,top:1}],['Kingscote and Reeves Point',10,2,0,'m','culture',{z:2}],['Penneshaw and Hog Bay beach',10,2,0,'m','beach',{z:3}],
 ['Stokes Bay beach',14,2.5,0,'a','beach',{top:1}],['Emu Bay beach',14.5,2.5,0,'a','beach',{z:2}],['Cape Willoughby Lighthouse',14,2,20,'a','hike',{z:3}],['Birds of prey at Raptor Domain',14.5,1.5,30,'a','wildlife',{z:1}],['Clifford’s Honey Farm',14.5,1,5,'a','food',{z:1}],['Honey and gin tastings',14.5,2,30,'a','food',{z:2}],
 ['Prospect Hill lookout',13,.75,0,'q','hike',{z:3}],['Pennington Bay',13,.75,0,'q','beach',{z:3}]]},
road:{stay:[['YHA Apollo Bay Eco','Apollo Bay',50],['The Monty','Anglesea',120],['RACV Torquay Resort','Torquay',190]],
 eat:[['Apollo Bay Fishermen’s Co-op','fish and chips at the harbour',22],['Grand Pacific Hotel, Lorne','opposite the pier',50]],
 acts:[['Twelve Apostles and Loch Ard Gorge',8.5,8,0,'f','hike',{top:1,tip:'book a time slot ahead',fee:['2027-04-12',23]}],['The Twelve Apostles and Loch Ard Gorge',10.5,3,0,'m','hike',{max:2,top:1,tip:'leave early, it can be over 2 hours by road from your hotel, and book a time slot ahead',fee:['2027-04-12',23]}],['Otways rainforest walk',9.5,3,0,'m','hike',{z:2,top:1}],['Surf lesson at Torquay or Anglesea',10,2,80,'m','beach',{z:1}],['Otway Fly Treetop Walk',10,2,28,'m','hike',{z:2,no:[2,3]}],
 ['Cape Otway Lightstation',14,2,11,'a','culture',{z:2,tip:'tower closed for repairs, grounds open'}],['Koalas at Wildlife Wonders',14.5,1.5,55,'a','wildlife',{z:2}],['Split Point Lighthouse, Aireys Inlet',14,1.5,0,'a','beach',{z:1}],['Australian National Surfing Museum, Torquay',14,1.5,15,'a','culture',{z:1}],
 ['Bells Beach',13,.75,0,'q','beach',{z:1,top:1}],['Teddy’s Lookout, Lorne',13,.75,0,'q','hike'],['Hopetoun Falls',13,1,0,'q','hike',{z:2}]]},
melb:{stay:[['YHA Melbourne Central','city centre',55],['Hotel Lindrum','Flinders Street',130],['The Langham','Southbank, by the Yarra',230]],
 eat:[['Chin Chin, Flinders Lane','South East Asian dishes to share',60],['Pellegrini’s Espresso Bar, Bourke Street','classic Italian café',30]],
 acts:[['Queen Victoria Market',9,2.5,0,'m','food',{no:[1,3],z:1,top:1}],['MCG tour',10,2,38,'m','culture',{z:2,top:1,tip:'not on event days'}],['NGV International and the Yarra riverside',10,2.5,0,'m','culture',{z:2}],['Phillip Island and the penguin parade',11.5,12,170,'f','wildlife',{top:1,min:5}],['Puffing Billy steam train, Dandenong Ranges',8,8.5,85,'f','culture',{min:5}],['Sovereign Hill gold rush town, Ballarat',9,8.5,110,'f','culture',{no:[1],top:1,min:4}],['Yarra Valley wineries and Healesville Sanctuary',9,8.5,130,'f','wildlife',{min:6}],['Mornington Peninsula beaches and hot springs',9,8.5,100,'f','beach',{min:6}],['Melbourne Zoo',9.5,3,50,'m','wildlife',{z:3}],['Brighton bathing boxes',9.5,2,0,'m','beach',{z:4,top:1}],['Melbourne Museum',10,2.5,20,'m','culture',{z:3}],
 ['Melbourne Skydeck',14.5,1.5,39,'a','culture',{z:2,top:1}],['Hosier Lane, the arcades and laneways',14,2.5,0,'a','culture',{z:1,top:1}],['St Kilda, Luna Park and the pier',16.5,2.5,0,'a','beach',{z:4,top:1}],['Royal Botanic Gardens and Shrine of Remembrance',14,2.5,0,'a','culture',{z:2,top:1}],['Fitzroy street art and shops',14,2.5,0,'a','food',{z:3}],
 ['State Library Victoria',13,1,0,'q','culture',{z:1}],['Federation Square and Flinders Street Station',13,1,0,'q','culture',{z:2,top:1}],['Royal Exhibition Building and Carlton Gardens',13,1,0,'q','culture',{z:3}],['Fitzroy Gardens and Cooks’ Cottage',13,1,10,'q','culture',{z:2}]]},
tas:{pass:45,stay:[['Cradle Mountain Hotel','Cradle Mountain',110],['Peppers Cradle Mountain Lodge','Cradle Mountain',190],['Peppers Cradle Mountain Lodge','Cradle Mountain, best cabins',330]],
 eat:[],
 acts:[['Dove Lake circuit and Cradle Mountain',9,3,0,'m','hike',{top:1}],['Wombats at Ronny Creek',15.5,2,0,'a','wildlife',{top:1}],['Tasmanian devils at Devils@Cradle',15,1.5,30,'a','wildlife'],['Rainforest boardwalks at Cradle Mountain',14.5,2,0,'a','hike'],['Pencil Pine Falls',13,.75,0,'q','hike']],
 later:{from:2,stay:[['YHA Hobart Central','Hobart',50],['The Henry Jones Art Hotel','Hobart waterfront',190],['MACq 01','Hobart waterfront',250]],
  eat:[['Mures, Victoria Dock','seafood on the waterfront',50],['Jackman and McRoss, Battery Point','bakery',22]],
  acts:[['Drive south to Hobart through the Midlands',9,5.5,20,'f','',{go:1}],['MONA by ferry',9.25,6.25,75,'f','culture',{no:[2,3],top:1}],['Port Arthur Historic Site',8.5,8,55,'f','culture',{top:1}],['Freycinet and Wineglass Bay day trip',7,11.5,20,'f','hike',{top:1}],['kunanyi / Mount Wellington lookout',9,3,0,'m','hike',{top:1}],['Bonorong Wildlife Sanctuary',9.5,2.5,36,'m','wildlife'],['Richmond village and bridge',10,2.5,0,'m','culture'],
  ['Salamanca Place and Battery Point',14,2.5,0,'a','food',{top:1}],['Cascades Female Factory tour',14,1.5,35,'a','culture'],['Royal Tasmanian Botanical Gardens',14,2,0,'a','culture'],['Constitution Dock',13,.75,0,'q','culture']]}}
};

// Hotels by star rating: [stars, name, area, rough price a night for a room for two].
// Star ratings are as listed on booking sites in December 2026; half stars are rounded down. Prices are estimates.
const HOTELS={
syd:[[3,'ibis Sydney Darling Harbour','Pyrmont',190],[4,'Castlereagh Boutique Hotel','city centre',250],[4,'YEHS Hotel Sydney Harbour Suites','city centre',210],[5,'Shangri-La Sydney','The Rocks',430],[5,'Four Seasons Hotel Sydney','The Rocks',480]],
blue:[[3,'Motel Echo Point','Katoomba',110],[3,'Hotel Blue','Katoomba',140],[4,'Fairmont Resort, MGallery','Leura',230],[4,'Mountain Heritage Hotel','Katoomba',240],[5,'Lilianfels Resort and Spa','Katoomba',500]],
snow:[[3,'Lake Jindabyne Hotel','Jindabyne',200],[3,'Candlelight Lodge','Thredbo',200],[4,'Horizons Lake Jindabyne','Jindabyne',350],[4,'Oaks Lake Crackenback Resort','Crackenback',400]],
reef:[[3,'Heritage Cairns','Cairns',165],[3,'Hides Hotel','Cairns centre',130],[4,'The Abbott Boutique Hotel','Cairns',240],[4,'Mantra Esplanade','Cairns',210],[5,'Crystalbrook Riley','waterfront',290],[5,'Shangri-La The Marina','marina',300]],
kaka:[[3,'Mercure Kakadu Crocodile Hotel','Jabiru',220],[3,'Cooinda Lodge','near Yellow Water',300]],
red:[[3,'The Outback Hotel','Yulara',300],[3,'The Lost Camel Hotel','Yulara',380],[4,'Desert Gardens Hotel','Yulara',420],[5,'Sails in the Desert','Yulara',540]],
ning:[[3,'Potshot Hotel Resort','Exmouth',150],[3,'Ningaloo Lodge','Exmouth',250],[4,'Exmouth Escape Resort','Exmouth',330],[4,'Mantarays Ningaloo Beach Resort','marina',390]],
marg:[[3,'Margaret River Motel','in town',180],[3,'Higgins Lane Motel','in town',180],[4,'Heritage Trail Lodge','in town',250],[4,'Margaret River Resort','in town',240],[5,'Pullman Bunker Bay Resort','Bunker Bay',400],[5,'Cape Lodge','Wilyabrup',420]],
kang:[[3,'Kangaroo Island Seaside Inn','Kingscote',190],[3,'Mercure Kangaroo Island Lodge','American River',210],[4,'Ozone Hotel','Kingscote',220],[4,'Sea Dragon Kangaroo Island','Dudley Peninsula',440]],
road:[[3,'Southern Ocean Motor Inn','Port Campbell',200],[3,'Apollo Bay Waterfront Motor Inn','Apollo Bay',190],[4,'The Sands Torquay','Torquay',210],[4,'Cumberland Lorne Resort','Lorne',270]],
melb:[[3,'ibis budget Melbourne CBD','city centre',100],[3,'Great Southern Hotel','Spencer Street',130],[4,'Mercure Welcome Melbourne','Bourke Street Mall',170],[4,'Novotel Melbourne on Collins','Collins Street',230],[5,'Stamford Plaza Melbourne','city centre',270],[5,'Grand Hyatt Melbourne','city centre',340]],
tas:[[3,'Alabama Hotel','Hobart',140],[3,'Central Hotel Hobart','Hobart',150],[4,'Hotel Grand Chancellor','Hobart waterfront',200],[4,'Vibe Hotel Hobart','Hobart',230],[5,'The Henry Jones Art Hotel','Hobart waterfront',330],[5,'MACq 01 Hotel','Hobart waterfront',350]]
};
// More famous places, shown when a stop has places left over
const MORE={
syd:['Luna Park Sydney','Cockatoo Island','Palm Beach','Royal National Park'],blue:['Jenolan Caves, check they are open','Mount Wilson gardens'],snow:['Perisher','Blue Lake lookout','Cooma'],
reef:['Port Douglas','Green Island','Cape Tribulation','Paronella Park'],kaka:['Mary River wetlands','Litchfield National Park','Nitmiluk (Katherine) Gorge'],red:['Alice Springs Desert Park','West MacDonnell Ranges','Kings Creek'],
ning:['Karijini National Park','Shark Bay','Oyster Stacks at high tide'],marg:['Mammoth Cave','Smiths Beach','Meelup Beach'],kang:['Hanson Bay','American River','Cape Borda'],
road:['Gibson Steps','London Bridge','Bay of Islands','Tower Hill'],melb:['Great Ocean Road day trip','Hanging Rock','Wilsons Promontory','Old Melbourne Gaol','Werribee Open Range Zoo','ACMI'],tas:['Bruny Island','Bay of Fires','Launceston and Cataract Gorge','Mount Field National Park']
};
// fee:[date,price] is the price from that date on. shut:[[from,to]] hides an activity on those dates.
// Full-day trips, broken into timed stops: [time, name, note]. Times are suggestions.
// PENGUINS: rough time the penguins come ashore at Phillip Island, by month (daylight saving included).
const PENGUINS=[20.75,20.5,20,18,17.5,17.25,17.75,18,18.25,19.5,20.25,20.5];
const DAY={
'Phillip Island and the penguin parade':m=>{const p=PENGUINS[m-1];return{start:p-9,stops:[[p-7,'Koala Conservation Reserve','treetop boardwalks among the koalas'],[p-5.25,'Churchill Island Heritage Farm','historic farm and bay views'],[p-3,'The Nobbies boardwalk','sea cliffs and blowhole'],[p-1,'Penguin Parade visitor centre','find your seat an hour early'],[p,'Little penguins come ashore','check the arrival time for your date']]}},
'Sovereign Hill gold rush town, Ballarat':[[10.5,'Main Street, Sovereign Hill','1850s shops, trades and costumed locals'],[11.25,'Pan for gold in the creek','keep what you find'],[12.25,'Red Hill Mine','self-guided, underground'],[13.5,'Gold pour demonstration','see the day’s program for times'],[14.25,'Redcoat parade and musket firing','see the day’s program for times'],[15.25,'Lake Wendouree and Ballarat Botanical Gardens','a short drive away']],
'Puffing Billy steam train, Dandenong Ranges':[[9,'Belgrave station','check in an hour before the train'],[10,'Steam train through the forest','over the timber trestle bridge'],[11.25,'Emerald Lake Park','lakeside walk, return train about 12:25 pm'],[14,'Sassafras village','small shops and gardens'],[15,'SkyHigh Mount Dandenong lookout','view over Melbourne']],
'Yarra Valley wineries and Healesville Sanctuary':[[10.25,'Healesville Sanctuary','platypus, koalas and birds of prey'],[13,'Healesville main street','time for a break'],[14,'Yarra Valley cellar doors','two tastings, with a driver who isn’t drinking'],[15.75,'Yarra Valley Chocolaterie','gardens and views']],
'Mornington Peninsula beaches and hot springs':[[10.25,'Arthurs Seat lookout','bay views, with a gondola'],[11.75,'Sorrento','limestone buildings and the front beach'],[13.25,'Cape Schanck lighthouse and boardwalk','ocean cliffs'],[14.5,'Hot springs at Fingal','book a session ahead']],
'Hunter Valley wineries day tour':[[10.5,'First cellar door, Pokolbin','semillon and shiraz tastings'],[12,'Hunter Valley Gardens','ten themed gardens'],[13.75,'Second cellar door','with vineyard views'],[15,'Cheese and chocolate stop','Pokolbin village']],
'Skiing or a lesson at Thredbo':[[9,'Friday Flat','beginner slopes and lessons'],[11,'Ride up the mountain','longer runs from the top lifts'],[13.5,'Afternoon runs','or a second lesson'],[15.75,'Thredbo village','warm up by a fire']],
'Chairlift and Mount Kosciuszko walk':[[9.25,'Kosciuszko chairlift to Eagles Nest','great views on the way up'],[10.25,'Kosciuszko Lookout','first sight of the peak'],[11.25,'Rawson Pass','last stop before the top'],[11.75,'Mount Kosciuszko summit','2,228 m, the highest point on the mainland'],[14.5,'Chairlift back to Thredbo','check the last ride down']],
'Yarrangobilly Caves':[[11,'South Glory Cave','self-guided'],[12.25,'Guided cave tour','book ahead'],[13.5,'Thermal pool','a warm natural spring, all year']],
'Boat trip to the outer Great Barrier Reef':[[8.5,'Leave Cairns marina','sea travel takes about 90 minutes'],[10.25,'First reef stop','snorkel among coral and turtles'],[12.25,'Lunch on board','included'],[13,'Second reef stop','snorkel or a glass-bottom boat']],
'Daintree Rainforest and Mossman Gorge tour':[[9.25,'Mossman Gorge','clear river and rainforest walk'],[11,'Daintree River cruise','look for crocodiles'],[12.5,'Lunch in the rainforest','included'],[13.5,'Cape Tribulation','where rainforest meets the reef'],[15,'Mount Alexandra lookout','over the river mouth']],
'Kuranda by scenic train':[[8.5,'Kuranda Scenic Railway','leaves Cairns 8:30 am, arrive 30 minutes early'],[10.5,'Kuranda village and markets','art, craft and coffee'],[12.5,'Butterfly sanctuary or koala gardens','pay at the door'],[13.75,'Skyrail cableway','over the rainforest canopy'],[14.5,'Barron Falls boardwalk','stop along the cableway']],
'Fitzroy Island day trip':[[8.75,'Boat from Cairns','about 45 minutes'],[9.75,'Nudey Beach','a short walk over the hill'],[11.5,'Snorkel at Welcome Bay','fringing reef off the beach'],[13.5,'Lighthouse walk','or stay by the water']],
'Atherton Tablelands waterfalls':[[10.25,'Lake Barrine or Lake Eacham','swim in a crater lake'],[11.5,'Curtain Fig Tree','giant strangler fig near Yungaburra'],[13,'Millaa Millaa Falls','the most photographed falls here'],[13.75,'Zillie and Ellinjaa Falls','on the same short loop']],
'Maguk gorge, if signed open':[[10,'Monsoon forest walk','about 1 km each way'],[10.75,'Maguk plunge pool','swim only if signs say it is safe'],[13,'Bukbukluk lookout','wide view over southern Kakadu']],
'Kings Canyon rim walk day tour':[[7.5,'Kings Creek Station','cooked breakfast stop'],[8.75,'Heartbreak Hill','500 steps to the rim'],[9.5,'Sandstone domes of the Lost City','on the rim'],[10.25,'Garden of Eden','waterhole and palms']],
'Swim with whale sharks':[[8,'Boat leaves the Ningaloo coast','with a spotter plane overhead'],[8.5,'Practice snorkel on the reef','get used to your gear'],[10,'Swim beside whale sharks','in small groups with a guide'],[12.5,'Lunch on board','included'],[13.25,'Second reef snorkel','turtles and rays']],
'Swim with humpback whales':[[8,'Boat leaves the Ningaloo coast','with a spotter plane overhead'],[8.5,'Practice snorkel on the reef','get used to your gear'],[10,'Look for humpbacks','you swim only when the crew says it is safe'],[12.5,'Lunch on board','included'],[13.25,'Reef snorkel','turtles and rays']],
'Coral Bay turtles and manta rays':[[8,'Coral Bay','board the boat'],[9,'Reef snorkel','coral gardens'],[10.75,'Swim with manta rays','with a guide'],[12.25,'Lunch','included'],[13,'Turtle spotting','inside the reef']],
'Cellar door tour with lunch':[[10.5,'First cellar door, Wilyabrup','cabernet and chardonnay'],[12,'Lunch among the vines','included'],[13.5,'Second cellar door','a smaller family winery'],[14.5,'Chocolate, cheese or olive oil tasting','local producers'],[15.25,'Yallingup Beach','sea air before heading back']],
'Remarkable Rocks and Admirals Arch':[[10.25,'Flinders Chase visitor centre','park pass and maps'],[11,'Remarkable Rocks','granite shapes above the sea'],[12.25,'Admirals Arch','fur seals under the rock arch'],[13,'Cape du Couedic Lighthouse','next to the arch'],[14,'Weirs Cove lookout','old jetty ruins']],
'The Twelve Apostles and Loch Ard Gorge':[[10.75,'Twelve Apostles','new visitor centre and the main lookouts'],[12.25,'Loch Ard Gorge','cliff lookouts and a shipwreck story, the beach may be closed']],
'Twelve Apostles and Loch Ard Gorge':[[10.5,'Gibson Steps','walk down to the beach if open'],[11.25,'Twelve Apostles','new visitor centre and the main lookouts'],[12.75,'Loch Ard Gorge','cliff lookouts and a shipwreck story, the beach may be closed'],[13.75,'London Bridge','a natural arch that lost half its span'],[14.25,'The Grotto','a sea-carved archway']],
'MONA by ferry':[[9.5,'Ferry up the River Derwent','about 25 minutes'],[10,'Start on the lowest floor','cut deep into the sandstone'],[12.25,'Lawns and outdoor art','look back at the river'],[13,'More galleries','new exhibitions change through the year']],
'Port Arthur Historic Site':[[10.25,'Free guide talk','convict history in 15 minutes'],[11,'Penitentiary and Separate Prison','the main ruins'],[12.25,'Harbour cruise','20 minutes, included, one leaves about 12:20 pm'],[13.5,'Government gardens and church','quiet end of the site'],[14.5,'Tasman Arch and Devils Kitchen','sea cliffs on the way back']],
'Freycinet and Wineglass Bay day trip':[[9.75,'Wineglass Bay lookout walk','about 90 minutes return'],[11.75,'Honeymoon Bay','calm, clear water'],[13,'Cape Tourville lighthouse','easy cliff boardwalk'],[14.25,'Coles Bay','pink granite across the water']],
'Drive south to Hobart through the Midlands':[[11.75,'Campbell Town','convict brick trail and Red Bridge'],[12.75,'Ross','one of Australia’s oldest bridges'],[13.75,'Oatlands','sandstone main street and windmill']]
};
