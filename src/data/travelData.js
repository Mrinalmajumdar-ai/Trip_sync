// TripSync India — Premier Tourism & Hospitality Data Store
export const CURRENCIES = {
  INR: { symbol: '₹', rate: 1.0, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.012, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.0095, label: 'GBP (£)' },
  AED: { symbol: 'AED ', rate: 0.044, label: 'AED (د.إ)' }
};

export const DESTINATIONS = [
  {
    id: 'dest-1',
    name: 'Goa',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '10+ Beach Villas & Resorts',
    tag: 'Sun & Sea Capital',
    temperature: '28°C',
    season: 'Best in Oct - Apr'
  },
  {
    id: 'dest-2',
    name: 'Kerala',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '10+ Backwaters & Estates',
    tag: "God's Own Country",
    temperature: '27°C',
    season: 'Year-round beauty'
  },
  {
    id: 'dest-3',
    name: 'Rajasthan',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '12+ Palaces & Desert Camps',
    tag: 'Royal Heritage',
    temperature: '24°C',
    season: 'Best in Oct - Mar'
  },
  {
    id: 'dest-4',
    name: 'Kashmir',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '8+ Houseboats & Ski Resorts',
    tag: 'Paradise on Earth',
    temperature: '12°C',
    season: 'Snow in Dec - Feb'
  },
  {
    id: 'dest-5',
    name: 'Himachal',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '10+ Himalayan Retreats',
    tag: 'Himalayan Valleys',
    temperature: '15°C',
    season: 'Summer & Ski Season'
  },
  {
    id: 'dest-6',
    name: 'Andaman',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80',
    propertiesCount: '5+ Coral Island Resorts',
    tag: 'Emerald Coral Islands',
    temperature: '29°C',
    season: 'Best in Nov - May'
  }
];

const ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80'
];

const ROOM_TEMPLATES = {
  palace: [
    ['Heritage Courtyard Chamber', '1 King Bed', 440, 2, 5, ['Hand-Carved Jharokha Window', 'Marble Rain Shower', 'Royal Breakfast']],
    ['Palace Veranda Suite', '1 Four-Poster King', 660, 3, 3, ['Private Sit-Out Terrace', 'Soaking Tub', 'Butler On Call']],
    ['Maharaja Plunge Pool Suite', '1 King + Daybed', 980, 4, 2, ['Heated Plunge Pool', 'Courtyard Dining', 'Chauffeur Airport Transfer']],
    ['Royal Durbar Grand Suite', '2 Bedrooms (King + Twin)', 1450, 4, 1, ['Private Dining Salon', 'Evening Folk Music', '24/7 Khadim Butler']]
  ],
  beach: [
    ['Garden Palm Pavilion', '1 King Bed', 420, 2, 6, ['Private Hammock Deck', 'Outdoor Rain Shower', 'Coastal Breakfast']],
    ['Ocean Breeze Balcony Room', '1 King or 2 Queens', 560, 3, 4, ['Sea-Facing Terrace', 'Espresso Bar', 'Beach Cabana Access']],
    ['Private Sunset Pool Villa', '1 King Bed', 890, 3, 2, ['Infinity Plunge Pool', 'Direct Beach Path', 'Sunset Sundowner Service']],
    ['2-Bedroom Cliffside Estate', '2 King Beds', 1520, 5, 1, ['12m Private Lap Pool', 'Dedicated Villa Host', 'In-Villa Seafood BBQ']]
  ],
  backwater: [
    ['Tropical Lagoon Cottage', '1 King Bed', 450, 2, 5, ['Veranda Overlooking Canals', 'Open-Air Bath', 'Malabar Breakfast']],
    ['Meandering Pool Villa', '1 King Bed', 680, 3, 3, ['Swim-Out Lagoon Access', 'Ayurvedic Bath Salts', 'Evening Country Boat Ride']],
    ['Heritage Tharavadu Suite', '1 Four-Poster King', 920, 3, 2, ['Traditional Teak Courtyard', 'Private Plunge Pool', '1x Spa Session Included']],
    ['Private 2-BR Kettle-Valla Suite', '2 King Beds', 1400, 4, 1, ['Upper Sunset Deck', 'Dedicated Chef & Crew', 'All Kerala Meals Included']]
  ],
  mountain: [
    ['Cedar Valley Classic Room', '1 King Bed', 390, 2, 6, ['Heated Timber Floors', 'Valley Window Seat', 'Morning Kahwa / Chai']],
    ['Snow Peak Balcony Suite', '1 King Bed', 590, 3, 3, ['Private Wood Fireplace', 'Panoramic Peak Terrace', 'Hot-Stone Foot Soak']],
    ['Alpine Luxury Timber Chalet', '1 King + Sofa Bed', 860, 4, 2, ['Heated Plunge Whirlpool', 'Private Gear Room', 'Bonfire Terrace']],
    ['Himalayan Panoramic Residence', '2 King Bedrooms', 1350, 5, 1, ['Wrap-Around Mountain Deck', 'Private Butler', 'Fireside Chef Dinner']]
  ],
  jungle: [
    ['Forest Edge Luxury Tent', '1 King Bed', 460, 2, 5, ['Canvas Veranda', 'Copper Soaking Tub', 'Morning Bush Tea']],
    ['Machan Canopy Suite', '1 King Bed', 710, 3, 3, ['Elevated Star-Gazing Deck', 'Outdoor Jungle Shower', 'Naturalist Briefing']],
    ['Private Safari Pool Pavilion', '1 King + Daybed', 1020, 4, 2, ['Heated Plunge Pool', 'Private Campfire Pit', 'Priority Safari Transfers']]
  ],
  city: [
    ['Signature Club Room', '1 King Bed', 410, 2, 7, ['High-Speed Workspace', 'Club Lounge Tea', 'Rainforest Shower']],
    ['Art Deco Executive Suite', '1 King Bed', 640, 3, 4, ['Separate Living Parlour', 'Express Pressing Service', 'Breakfast Buffet']],
    ['Grand Heritage Presidential Suite', '2 Bedrooms', 1420, 4, 1, ['Private Terrace Lounge', 'Airport Limousine Pickup', 'Dedicated Concierge']]
  ]
};

function buildRooms(hotelId, basePrice, theme = 'city', count = 3) {
  const templates = ROOM_TEMPLATES[theme] || ROOM_TEMPLATES.city;
  const multipliers = [1.0, 1.38, 1.85, 2.55];
  return templates.slice(0, count).map((tpl, idx) => ({
    id: `${hotelId}-rm-${idx + 1}`,
    name: tpl[0],
    bedType: tpl[1],
    sizeSqFt: tpl[2],
    maxGuests: tpl[3],
    availableRooms: tpl[4],
    price: Math.round((basePrice * multipliers[idx]) / 100) * 100,
    amenities: tpl[5]
  }));
}

function buildHotelSeed([
  id,
  category,
  title,
  tagline,
  location,
  price,
  rating,
  reviewCount,
  badge,
  image,
  amenities,
  theme,
  featured = false
]) {
  const gallery = [
    image,
    ROOM_IMAGES[reviewCount % ROOM_IMAGES.length],
    ROOM_IMAGES[(reviewCount + 3) % ROOM_IMAGES.length]
  ];
  return {
    id,
    type: 'hotel',
    category,
    title,
    tagline,
    location,
    price,
    priceUnit: 'night',
    rating,
    reviewCount,
    badge,
    featured,
    image,
    gallery,
    amenities,
    rooms: buildRooms(id, price, theme, reviewCount % 2 === 0 ? 4 : 3),
    description: `${title} offers curated hospitality in ${location}. ${tagline} Thoughtfully appointed rooms, authentic regional cuisine, and attentive concierge service ensure a memorable Indian stay.`,
    highlights: [
      `Prime setting in ${location.split(',')[0]} with curated local experiences`,
      `Signature dining showcasing regional flavors alongside global favorites`,
      `Dedicated TripSync India 24/7 on-ground travel assistance`
    ],
    included: ['Daily gourmet breakfast', 'High-speed Wi-Fi', 'Welcome regional refreshment', 'Complimentary concierge assistance'],
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in.'
  };
}

const FLAGSHIP_HOTELS = [
  {
    id: 'stay-1',
    type: 'hotel',
    category: 'Heritage Palace',
    title: 'The Royal Mewar Lake Palace & Heritage Suites',
    tagline: 'Floating 18th-century marble palace on the serene waters of Lake Pichola.',
    location: 'Lake Pichola, Udaipur, Rajasthan, India',
    price: 24500,
    priceUnit: 'night',
    rating: 4.98,
    reviewCount: 340,
    badge: 'Royal Heritage',
    featured: true,
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private Royal Boat Transfer', 'Lake-View Marble Courtyard', 'Royal Mewari Breakfast', 'Jiva Ayurvedic Spa', 'Heritage Butler Service'],
    rooms: buildRooms('stay-1', 24500, 'palace', 4),
    description: 'An iconic floating white marble wonder on Lake Pichola. Built in 1746 by Maharana Jagat Singh II, each suite is adorned with ornate jharokhas, antique Mewar frescoes, and offers panoramic views of the Aravalli hills and City Palace.',
    highlights: [
      'Private motorboat arrival across Lake Pichola with rose petal welcome',
      'Complimentary royal afternoon high tea with live sitar music',
      'Dedicated round-the-clock palace butler (Khadim)',
      'Evening cultural Rajasthani folk dance and puppet show'
    ],
    included: ['Royal breakfast buffet', 'High-speed Wi-Fi', 'Heritage palace walking tour', 'Sunset boat cruise on Lake Pichola'],
    cancellationPolicy: 'Free cancellation up to 72 hours before check-in.'
  },
  {
    id: 'stay-2',
    type: 'hotel',
    category: 'Backwater Resort',
    title: 'Kumarakom Backwater Luxury Eco-Resort & Houseboats',
    tagline: 'Meandering canals, heritage Kerala pool villas, and private Kettuvallam houseboats.',
    location: 'Vembanad Lake, Kumarakom, Kerala, India',
    price: 12800,
    priceUnit: 'night',
    rating: 4.95,
    reviewCount: 420,
    badge: 'Eco-Certified',
    featured: true,
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private Meandering Pool', 'Authentic Ayurveda Center', 'Kerala Sadya Dining', 'Backwater Cruise', 'Yoga Pavilion'],
    rooms: buildRooms('stay-2', 12800, 'backwater', 4),
    description: 'Set along the banks of Lake Vembanad in Kerala, Kumarakom Lake Resort seamlessly weaves traditional 16th-century Kerala Tharavadu architecture with modern luxury. Enjoy direct lagoon pool access from your heritage villa.',
    highlights: [
      'Private veranda leading straight into the 250-meter meandering pool',
      'Doctor-consulted customized Ayurvedic rejuvenation therapy included',
      'Daily evening tea & snacks cruise on traditional country boats',
      'Freshly prepared Malabar coastal cuisine with local spices'
    ],
    included: ['Traditional Kerala breakfast', 'Evening backwater boat cruise', 'Morning yoga session', 'Pottery & weaving demonstrations'],
    cancellationPolicy: 'Free cancellation up to 48 hours before arrival.'
  },
  {
    id: 'stay-3',
    type: 'hotel',
    category: 'Himalayan Luxury',
    title: 'The Khyber Himalayan Alpine Resort & Spa',
    tagline: 'Perched 8,825 feet amidst fragrant pine forests with views of Mount Apharwat.',
    location: 'Gulmarg, Pir Panjal Range, Kashmir, India',
    price: 18500,
    priceUnit: 'night',
    rating: 4.97,
    reviewCount: 285,
    badge: 'Alpine Wonder',
    featured: true,
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Heated Indoor Glass Pool', 'Ski-In / Ski-Out Access', 'Kashmiri Wazwan Dining', 'L’Occitane Spa', 'Central Underfloor Heating'],
    rooms: buildRooms('stay-3', 18500, 'mountain', 4),
    description: 'India’s only luxury ski resort, The Khyber is situated in Gulmarg amidst towering snow-clad peaks. Floor-to-ceiling glass windows frame panoramic vistas of the Apharwat peak, minutes from the world’s highest gondola.',
    highlights: [
      'Heated indoor swimming pool with unobstructed views of snow-covered pine slopes',
      'Walking distance to the Gulmarg Gondola (Phase 1 & 2)',
      'Traditional Kashmiri Kahwa tea welcoming ceremony in the Chinar lounge',
      'Private ski concierge with gear rental and certified instructor assistance'
    ],
    included: ['Artisan buffet breakfast', 'Heated pool & steam room access', 'Ski equipment storage locker', 'Airport transfer assistance'],
    cancellationPolicy: 'Free cancellation up to 7 days before arrival.'
  },
  {
    id: 'stay-4',
    type: 'hotel',
    category: 'Beachfront Villa',
    title: 'W Goa Luxury Beachfront Villa & Sunset Cove',
    tagline: 'Private cliffside sanctuary overlooking the Arabian Sea on Vagator Beach.',
    location: 'Vagator Beach, North Goa, India',
    price: 15200,
    priceUnit: 'night',
    rating: 4.93,
    reviewCount: 390,
    badge: 'Bestseller',
    featured: false,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private Plunge Pool', 'Direct Beach Access', 'Rockpool Sunset Lounge', 'AWAY Spa', 'Goan Seafood Kitchen'],
    rooms: buildRooms('stay-4', 15200, 'beach', 4),
    description: 'Where vibrant beach energy meets tranquil luxury. W Goa sits framed by red Chapora cliffs and golden sand, offering private plunge villas, oceanfront sunbeds, and world-class culinary experiences.',
    highlights: [
      'Private plunge pool and landscaped sun deck with ocean breeze',
      'VIP access to the famed Rockpool cliffside sunset lounge',
      'Chauffeured beach buggy service across the resort grounds'
    ],
    included: ['Extensive international breakfast buffet', 'High-speed Wi-Fi', 'Daily beachside cocktail hour', 'Valet parking'],
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in.'
  },
  {
    id: 'stay-5',
    type: 'hotel',
    category: 'Colonial Hill Estate',
    title: 'Wildflower Hall Pine Forest Estate & Spa',
    tagline: 'Former residence of Lord Kitchener in the cedar forests of Shimla.',
    location: 'Mashobra, Shimla, Himachal Pradesh, India',
    price: 19800,
    priceUnit: 'night',
    rating: 4.96,
    reviewCount: 210,
    badge: 'Mountain Retreat',
    featured: false,
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Outdoor Open-Air Heated Whirlpool', 'Cedar Forest Nature Trails', 'Colonial Fireplaces', 'Bespoke Spa', 'Mountain Biking'],
    rooms: buildRooms('stay-5', 19800, 'mountain', 4),
    description: 'Set at 8,250 feet above sea level amidst 22 acres of dense deodar and pine forests, Wildflower Hall recreates the grand style of the colonial era with magnificent mountain views, marble bathrooms, and teak wood furnishings.',
    highlights: [
      'Open-air heated whirlpool overlooking snow-capped Greater Himalayan peaks',
      'Private guided nature walks and sanctuary treks with resident naturalist',
      'Afternoon colonial tea served by crackling indoor wood fireplaces'
    ],
    included: ['Gourmet mountain breakfast', 'Forest nature walk with naturalist', 'Heated indoor pool access'],
    cancellationPolicy: 'Free cancellation up to 5 days before arrival.'
  },
  {
    id: 'stay-6',
    type: 'hotel',
    category: 'Tea Estate',
    title: 'Glenburn Heritage Tea Estate & Kanchenjunga Lodge',
    tagline: 'Historic planter bungalow overlooking the majestic Kanchenjunga peak.',
    location: 'Darjeeling, West Bengal, India',
    price: 16500,
    priceUnit: 'night',
    rating: 4.94,
    reviewCount: 165,
    badge: 'Planter Estate',
    featured: false,
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private River Camp', 'First-Flush Tea Tasting', 'Veranda with Kanchenjunga View', 'English Afternoon Tea', 'Bonfire Dinners'],
    rooms: buildRooms('stay-6', 16500, 'mountain', 3),
    description: 'Founded by a Scottish tea company in 1859, Glenburn is a heavenly tea estate nestled in the Himalayan foothills. Stroll through emerald tea bushes, picnic beside the Rungeet river, and awake to the world’s 3rd highest peak.',
    highlights: [
      'Direct unobstructed view of the snow-clad Mount Kanchenjunga',
      'Exclusive private tea factory tour with master tea-taster session',
      'Riverside barbecue lunch cooked over open embers by the mountain stream'
    ],
    included: ['All gourmet meals and high teas', 'Tea estate excursions', 'Darjeeling station transfers'],
    cancellationPolicy: 'Free cancellation up to 7 days before check-in.'
  }
];

const EXTRA_HOTEL_CONFIGS = [
  // Rajasthan (10)
  ['stay-7', 'Royal Palace', 'Rambagh Royal Gardens Palace Hotel', '47 acres of tranquil Mughal gardens and hand-carved sandstone pavilions.', 'Bhawani Singh Rd, Jaipur, Rajasthan, India', 28900, 4.98, 412, 'Iconic Palace', 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80', ['Polo Bar', 'Jiva Grande Spa', 'Peacock Lawns', 'Vintage Car Rides'], 'palace', true],
  ['stay-8', 'Heritage Fort', 'Umaid Bhawan Heritage Wing & Museum Suites', 'Golden-yellow Chittar sandstone palace perched atop Chittar Hill.', 'Cantonment Area, Jodhpur, Rajasthan, India', 34500, 4.99, 276, 'Ultra Luxury', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', ['Subterranean Zodiac Pool', 'Private Museum Wing', 'Champagne Palace Walk', 'Butler Service'], 'palace', false],
  ['stay-9', 'Desert Fortress', 'Suryagarh Thar Desert Oasis & Haveli', 'Gateway to the Thar with sandstone courtyards and dune dinners.', 'Sam Road, Jaisalmer, Rajasthan, India', 17600, 4.94, 298, 'Desert Gem', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', ['Thar Dune Sundowners', 'Halwai Breakfast', 'Rait Spa', 'Camel Trails'], 'palace', false],
  ['stay-10', 'Luxury Tents', 'Sher Bagh Jungle Safari Canvas Pavilion', '1920s Edwardian-style luxury safari tents bordering Ranthambore Reserve.', 'Sherpur Khiljipur, Ranthambore, Rajasthan, India', 26400, 4.96, 184, 'Safari Favorite', 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80', ['Organic Kitchen Garden', 'Heated Outdoor Pool', 'Private Campfires', 'Naturalist Talks'], 'jungle', false],
  ['stay-11', 'Boutique Haveli', 'Narendra Bhawan Art Deco Palace Residence', 'Eclectic former royal residence celebrating Bikaner’s cosmopolitan past.', 'Samvit Shikshan Sansthan, Bikaner, Rajasthan, India', 11200, 4.89, 152, 'Design Icon', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80', ['Infinity Rooftop Pool', 'Curated Marwari Menus', 'Clinic Spa', 'Salt Lake Excursions'], 'palace', false],
  ['stay-12', 'Hilltop Citadel', 'RAAS Devigarh 18th-Century Fort Palace', 'Minimalist marble suites tucked inside an ancient Aravalli hillside fort.', 'Delwara, Udaipur, Rajasthan, India', 21800, 4.95, 224, 'Architectural Gem', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', ['Heated Marble Pool', 'Village Cycling Walks', 'Ila Organic Spa', 'Aravalli Views'], 'palace', false],
  ['stay-13', 'Garden Tents', 'Samode Bagh Mughal Garden Luxury Tents', 'Air-conditioned royal canvas pavilions set in 200-year-old walled gardens.', 'Samode Village, Jaipur, Rajasthan, India', 13900, 4.88, 169, 'Garden Retreat', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', ['16th-Century Garden Walks', 'Outdoor Swimming Pool', 'Mughal Fountain Courtyard', 'Stargazing Deck'], 'palace', false],
  ['stay-14', 'Lakefront Glamping', 'Chhatra Sagar Reservoir Heritage Tents', 'Hand-stitched luxury tents pitched atop a 19th-century dam embankment.', 'Nimaj, Pali, Rajasthan, India', 16400, 4.92, 118, 'Birdwatcher Haven', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', ['200+ Bird Species', 'Farm-to-Table Meals', 'Sunrise Dam Walks', 'Village Pottery Tour'], 'jungle', false],
  ['stay-15', 'Mud Fort Sanctuary', 'Mihir Garh Desert Sandcastle Boutique Fort', 'Nine intimate suites rising out of the golden Thar dunes like a mirage.', 'Khandi, Jodhpur, Rajasthan, India', 23500, 4.95, 144, 'Boutique Award', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', ['Private Plunge Pools', 'Marwari Horse Riding', 'Shikar Dinners', 'Bishnoi Village Safari'], 'palace', false],
  ['stay-16', 'Boutique Stay', 'Alsisar Haveli Heritage Courtyard Hotel', 'Affordable royal sandstone haveli near Jaipur’s bustling Pink City bazaars.', 'Sansar Chandra Rd, Jaipur, Rajasthan, India', 6800, 4.78, 465, 'Value Heritage', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80', ['Courtyard Pool', 'Fresco Dining Hall', 'Free Bazaar Walk', 'Ayurvedic Massage'], 'palace', false],

  // Goa (9)
  ['stay-17', 'Paddy Resort', 'Alila Diwa Goan Rice-Field Infinity Suites', 'Contemporary Goan architecture overlooking lush Majorda paddy fields.', 'Majorda Beach, South Goa, India', 11400, 4.91, 512, 'Family Favorite', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', ['Infinity Edge Pool', 'Vivo Kids Club', 'Beach Shuttle', 'Spice Studio Dining'], 'beach', false],
  ['stay-18', 'Cliff Heritage', 'Taj Fort Aguada 16th-Century Sea Bastion', 'Historic Portuguese ramparts meeting lush tropical terraces by Sinquerim Bay.', 'Sinquerim Beach, Candolim, North Goa, India', 16900, 4.93, 640, 'Heritage Coast', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80', ['Sea-Facing Cottages', 'Kokum Bar', 'Morisco Seafood Grill', 'Water Sports Desk'], 'beach', true],
  ['stay-19', 'Boutique Villas', 'Ahilya by the Sea Riverside Cocoa Cove', 'Intimate nine-room sanctuary perched on Coco Beach at Nerul.', 'Dolphin Bay, Nerul, North Goa, India', 14800, 4.94, 158, 'Hidden Gem', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', ['Two Seafront Pools', 'Treehouse Spa', 'Sunset Pier Dining', 'Adults-Friendly Calm'], 'beach', false],
  ['stay-20', 'Cliff Cottages', 'Cabo Serai Eco-Cliff Sanctuary & Sea Tents', 'Private cliffside cottages surrounded by untouched palms at Cabo de Rama.', 'Cabo de Rama, Canacona, South Goa, India', 13200, 4.91, 134, 'Eco Sanctuary', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', ['180° Arabian Sea Deck', 'Plant-Forward Kitchen', 'Sunset Fort Walk', 'Yoga Shala'], 'beach', false],
  ['stay-21', 'Goan Mansion', 'The Postcard Moira Quiet Village Estate', 'Restored 200-year-old Indo-Portuguese manor with anytime breakfast.', 'Moira Village, Aldona, North Goa, India', 17500, 4.96, 129, 'Slow Luxury', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', ['Anytime Check-In/Out', 'Private Garden Pool', 'Artisanal Feni Bar', 'Village Cycle Tours'], 'beach', false],
  ['stay-22', 'Lagoon Suites', 'The St. Regis Goa Lagoon Golf & Beach Resort', '49 acres of emerald lagoons, 12-hole golf course, and private Mobor sands.', 'Mobor, Cavelossim, South Goa, India', 21400, 4.95, 388, 'Resort Estate', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', ['12-Hole Golf Links', 'Riverside Spa', 'Signature Butler', 'Private Mobor Beach'], 'beach', false],
  ['stay-23', 'Beach Resort', 'Zuri White Sands Varca Casino & Beach Resort', 'Sprawling pool complex with swim-up bar and white sands of Varca.', 'Pedda, Varca Beach, South Goa, India', 9600, 4.82, 570, 'Great Value', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', ['Meandering Lagoon Pool', 'Maya Spa', 'Beach Shack Grill', 'Kids Splash Zone'], 'beach', false],
  ['stay-24', 'Boutique Stay', 'Bela Goa Boho Garden Bungalow & Cafe', 'Chic whitewashed tropical suites minutes from Anjuna & Vagator cafes.', 'Assagao, North Goa, India', 5800, 4.81, 245, 'Digital Nomad Pick', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', ['Fiber Wi-Fi 300Mbps', 'Artisan Bakery Cafe', 'Scooter Rental Desk', 'Saltwater Pool'], 'beach', false],
  ['stay-25', 'Heritage Stay', 'Panjim Inn Fontainhas Latin Quarter Heritage', 'Vibrant 19th-century Portuguese townhouse in Goa’s heritage Latin Quarter.', 'Fontainhas, Panaji, Goa, India', 4900, 4.79, 310, 'Budget Heritage', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80', ['Antique Four-Poster Beds', 'Art Gallery Lounge', 'Walking Heritage Map', 'Goan Curry Kitchen'], 'city', false],

  // Kerala (8)
  ['stay-26', 'Harbour Heritage', 'Brunton Boatyard Dutch-Colonial Waterfront Hotel', 'Restored 19th-century Victorian shipyard overlooking Kochi’s Chinese nets.', 'Calvetty Rd, Fort Kochi, Kerala, India', 14200, 4.92, 330, 'Harbour Icon', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80', ['Sea-Facing Verandas', 'History Museum Wing', 'Sunset Harbour Cruise', 'Armoury Lounge'], 'backwater', false],
  ['stay-27', 'Cardamom Estate', 'Windermere Mist-Clad Cardamom & Coffee Estate', 'Quiet planter’s lodge surrounded by boulder gardens and misty shola peaks.', 'Pothamedu, Munnar, Kerala, India', 10500, 4.91, 275, 'Mist Sanctuary', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80', ['Cardamom Plantation Walks', 'Bonfire High Tea', 'Home-Style Kerala Meals', 'Library Sunroom'], 'mountain', false],
  ['stay-28', 'Eco Spice Lodge', 'Spice Village Periyar Wildlife & Thatch Cottages', '52 elephant-grass thatched cottages bordering Periyar Tiger Reserve.', 'Kumily, Thekkady, Kerala, India', 11800, 4.90, 294, 'Zero-Plastic', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', ['50-Foot Dining Wood', 'Cooking Demonstrations', 'Paper-Making Workshop', 'Periyar Lake Access'], 'jungle', false],
  ['stay-29', 'Coastal Village', 'Marari Beach Fisherman-Style Garden Villas', 'Organic coconut groves opening onto an endless golden Arabian Sea strand.', 'Mararikulam, Alleppey, Kerala, India', 13600, 4.93, 360, 'Pure Serenity', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', ['Private Hammocks', 'Butterfly Conservatory', 'Ayurveda Village', 'Organic Farm Kitchen'], 'backwater', false],
  ['stay-30', 'Rainforest Canopy', 'Vythiri Cloud Rainforest Treehouse Resort', 'Elevated bamboo treehouses and stream-side cottages in lush Wayanad.', 'Vythiri, Wayanad, Kerala, India', 12400, 4.89, 410, 'Treehouse Stay', 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80', ['Suspension Rope Bridge', 'Natural Stream Pool', 'Guided Night Trail', 'Tribal Spice Store'], 'jungle', false],
  ['stay-31', 'Cliff Ayurveda', 'Niraamaya Surya Samudra Cliffside Pool Villas', 'Traditional Keralite wood cottages carved onto rocky Kovalam headlands.', 'Pulinkudi, Kovalam, Kerala, India', 15900, 4.94, 248, 'Ayurveda Spa', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', ['Cliff Infinity Pool', 'Award-Winning Spa', 'Private Beach Coves', 'Sunrise Yoga'], 'backwater', false],
  ['stay-32', 'Coastal Hermitage', 'Neeleshwar Hermitage Palm-Fringed Beach Retreat', 'Vastu-designed tranquil cottages overlooking Northern Kerala’s quiet shore.', 'Ozhinhavalapu, Kasaragod, Kerala, India', 14500, 4.95, 162, 'Wellness Pick', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80', ['Priya Ayurveda Center', 'Lotus Pond Yoga', 'Backwater Cruise', 'No TV Digital Detox'], 'backwater', false],
  ['stay-33', 'Houseboat Suite', 'Spice Coast Luxury Private Kettuvallam Suite', 'Two-bedroom solar-assisted luxury houseboat cruising Vembanad Lake.', 'Punnamada Jetty, Alleppey, Kerala, India', 16800, 4.96, 215, 'Private Cruise', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80', ['All Meals by Private Chef', 'Upper Observation Deck', 'Village Canoe Excursion', 'AC Bedrooms'], 'backwater', false],

  // Kashmir & Ladakh (6)
  ['stay-34', 'Walnut Houseboat', 'Sukoon Hand-Carved Houseboat on Dal Lake', 'Five-cabin solar-heated walnut-wood houseboat anchored off quiet Zabarwan.', 'Dal Lake, Srinagar, Kashmir, India', 14200, 4.95, 198, 'Heritage Boat', 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80', ['Private Shikara Transfers', 'Sundowner Roof Deck', 'Kashmiri Wazwan Chef', 'Lake-View Dining'], 'backwater', false],
  ['stay-35', 'River Lodge', 'Welcomhotel Pine N Peak Lidder Valley Lodge', 'Log-and-stone mountain sanctuary perched above the roaring Lidder River.', 'Pahalgam, Kashmir, India', 13400, 4.88, 260, 'Valley View', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', ['Pony Trek Concierge', 'Heated Pine Suites', 'Golf Course Nearby', 'Evening Bonfire'], 'mountain', false],
  ['stay-36', 'Ridge Resort', 'Vivanta Dal View Overlooking Zabarwan Hills', 'Clifftop terraced hotel framing sweeping panoramas of Dal Lake.', 'Kralsangri, Brein, Srinagar, Kashmir, India', 17200, 4.92, 345, 'Panoramic View', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', ['Infinity Mountain Pool', 'Jiva Spa', 'Kashmiri Kahwa Lounge', 'Shikara Pier'], 'mountain', false],
  ['stay-37', 'Ladakh Palace', 'The Grand Dragon All-Season Luxury Hotel', 'Traditional Ladakhi architecture with heated floors and Stock Kangri views.', 'Old Road, Sheynam, Leh, Ladakh, India', 14900, 4.91, 310, 'Leh Icon', 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80', ['Radiant Floor Heating', 'Oxygen Enriched Suites', 'Art Gallery Cafe', 'Monastery Tours'], 'mountain', false],
  ['stay-38', 'Luxury Glamping', 'Chamba Camp Thiksey Monastery Meadow Tents', 'Canvas suites pitched below Thiksey Monastery with private butler service.', 'Thiksey, Leh, Ladakh, India', 27500, 4.97, 138, 'Glamping Luxe', 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80', ['Sunrise Prayer Ceremony', 'Polo Match Viewing', 'Heated Bed Warmers', 'All Gourmet Meals'], 'mountain', false],
  ['stay-39', 'Nubra Dunes Camp', 'TUTC Diskit White Sand Dunes Luxury Tents', 'Boutique expedition tents beside Shyok River and high-altitude dunes.', 'Diskit, Nubra Valley, Ladakh, India', 19400, 4.90, 112, 'Stargazing Camp', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80', ['Telescope Stargazing', 'Bactrian Camel Walk', 'Oxygen Cylinders Ready', 'Organic Ladakhi Menu'], 'mountain', false],

  // Himachal & Uttarakhand (9)
  ['stay-40', 'Riverside Resort', 'Span Resort & Spa Beas Apple Orchard Suites', 'Stone cottages nestled along the turquoise Beas River and apple orchards.', 'Kullu-Manali Hwy, Manali, Himachal Pradesh, India', 10800, 4.86, 375, 'Riverfront', 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80', ['Private River Beach', 'Heated Outdoor Pool', 'Trout Fishing Desk', 'Orchard Walks'], 'mountain', false],
  ['stay-41', 'Cable-Car Spa', 'Moksha Himalaya Spa Resort above Shivalik Hills', 'Accessible via private scenic cable car high above Parwanoo valleys.', 'Parwanoo, Timber Trail, Himachal Pradesh, India', 16200, 4.90, 290, 'Cable Car Entry', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', ['Private Ropeway Arrival', 'Infinity Cliff Pool', '70,000 sq ft Spa', '2 Open Jacuzzis'], 'mountain', false],
  ['stay-42', 'Kangra Boutique', 'Norbulingka Tibetan Monastery Courtyard Inn', 'Serene heritage rooms inside Dharamshala’s living Tibetan arts institute.', 'Sidhpur, Dharamshala, Himachal Pradesh, India', 6400, 4.87, 195, 'Cultural Gem', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', ['Thangka Painting Workshops', 'Koi Pond Gardens', 'Dhauladhar Mountain Views', 'Vegetarian Cafe'], 'mountain', false],
  ['stay-43', 'Spiti Eco Lodge', 'Spiti Village Heritage Mud-Brick Homestay', 'Solar-heated traditional mud houses sitting at 12,500 ft in Kaza.', 'Kaza, Spiti Valley, Himachal Pradesh, India', 4600, 4.85, 148, 'High-Altitude Eco', 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80', ['Bokhari Wood Heating', 'Key Monastery Tours', 'Seabuckthorn Tea', 'Astrophotography Walks'], 'mountain', false],
  ['stay-44', 'Ganga Sanctuary', 'Taj Rishikesh Himalayan Riverfront Cottages', 'Stone-and-slate villas cascading down toward a private Ganga pebble beach.', 'Singthali, Rishikesh, Uttarakhand, India', 22900, 4.97, 305, 'Spiritual Luxe', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', ['Private Ganga Aarti', 'Infinity River Pool', 'Himalayan Yoga Deck', 'White-Water Rafting'], 'mountain', true],
  ['stay-45', 'Wellness Retreat', 'Six Senses Vana 21-Acre Sal Forest Sanctuary', 'Transformational Ayurveda, Tibetan Sowa Rigpa, and yoga forest retreat.', 'Mussoorie Rd, Dehradun, Uttarakhand, India', 39500, 4.98, 132, 'World Top Spa', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80', ['Personalized Wellness Plan', 'Watsu Heated Pool', 'All-Inclusive Detox Dining', 'Daily Yoga & Meditation'], 'jungle', false],
  ['stay-46', 'Jungle River Lodge', 'Taj Corbett Resort & Spa Kosi River Suites', 'Wilderness cottages bordering Kosi River at the foothills of Jim Corbett.', 'Dhikuli, Ramnagar, Jim Corbett, Uttarakhand, India', 14600, 4.90, 420, 'Wildlife Base', 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80', ['Dhikala Safari Desk', 'Riverside Bonfire Dining', 'Banyan Courtyard Pool', 'Birding Walks'], 'jungle', false],
  ['stay-47', 'Hilltop Resort', 'JW Marriott Walnut Grove Mussoorie Estate', 'Terraced cedar-valley luxury resort with bowling alley and mountain spa.', 'Siya Village, Mussoorie, Uttarakhand, India', 18200, 4.91, 480, 'Family Mountain', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', ['Den Entertainment Zone', 'Cedar Spa by L’Occitane', 'Trout Grill House', 'Private Trek Trails'], 'mountain', false],
  ['stay-48', 'Lake Ridge Hotel', 'The Naini Retreat Colonial Ridge Mansion', 'Former palace of the Maharaja of Pilibhit overlooking emerald Naini Lake.', 'Ayarpatta Slopes, Nainital, Uttarakhand, India', 8900, 4.83, 352, 'Lake Panorama', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80', ['Naini Lake Terrace', 'Mall Road Shuttle', 'Kumaoni Thali Kitchen', 'Garden High Tea'], 'mountain', false],

  // Andaman & Coastal South (5)
  ['stay-49', 'Island Pool Villas', 'Taj Exotica Radhanagar Timber Pool Villas', '46 acres of rainforest villas curving along white-sand Radhanagar Beach.', 'Radhanagar Beach, Havelock, Andaman, India', 29500, 4.98, 224, 'Island Pinnacle', 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80', ['PADI Dive Center', 'No Single-Use Plastic', 'Night Kayaking', 'Olympic Infinity Pool'], 'beach', true],
  ['stay-50', 'Lagoon Cottages', 'Symphony Palms Eco-Beachfront Villas', 'Wooden tropical cottages footsteps from calm turquoise Govind Nagar beach.', 'Govind Nagar, Havelock Island, Andaman, India', 7400, 4.81, 318, 'Island Value', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', ['Snorkel Gear Included', 'Beachfront Charcoal Grill', 'Ferry Pier Pickup', 'Diving Concierge'], 'beach', false],
  ['stay-51', 'Coral Reef Stay', 'SeaShell Neil Island Natural Bridge Retreat', 'Laid-back palm cottages overlooking Laxmanpur’s coral sunset lagoon.', 'Laxmanpur Beach, Neil Island, Andaman, India', 8200, 4.84, 205, 'Coral Lagoon', 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80', ['Glass-Bottom Boat Tour', 'Bicycle Rentals', 'Sunset Beach Cabanas', 'Fresh Catch BBQ'], 'beach', false],
  ['stay-52', 'French Colonial', 'Palais de Mahe French Quarter Courtyard', 'Mustard-yellow colonial arches & rooftop infinity pool near Promenade Beach.', 'Rue de Bussy, White Town, Pondicherry, India', 11500, 4.91, 390, 'French Quarter', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', ['Deep-Veranda Lounges', 'Rooftop Seafood Terrace', 'Auroville Tours', 'Promenade 2 Min Walk'], 'city', false],
  ['stay-53', 'Lighthouse View', 'Welcomhotel Bay Island Timber Cliff Resort', 'Designed by Charles Correa overlooking the sparkling Ross Island strait.', 'Marine Hill, Port Blair, Andaman, India', 10200, 4.86, 280, 'Oceanfront', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', ['Sea-Water Infinity Pool', 'Cellular Jail Light Show', 'Ross Island Ferry', 'Andaman Spice Kitchen'], 'beach', false],

  // Metro Icons, Coffee Hills, Varanasi & Northeast (7 -> total 60!)
  ['stay-54', 'Harbour Landmark', 'The Taj Mahal Palace Heritage Sea-View Wing', 'India’s legendary 1903 harbourfront icon facing the Gateway of India.', 'Apollo Bunder, Colaba, Mumbai, Maharashtra, India', 27800, 4.97, 890, 'Mumbai Legend', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', ['Wasabi by Morimoto', 'Sea Lounge High Tea', 'Heritage Art Tour', '24/7 Palace Butler'], 'city', false],
  ['stay-55', 'Art Deco Capital', 'The Imperial Janpath Colonial Heritage Suites', '1931 Lutyens’ Delhi museum-hotel adorned with royal palms and rare art.', 'Janpath, Connaught Place, New Delhi, India', 21900, 4.94, 540, 'Delhi Landmark', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', ['1911 Veranda Brunch', 'Royal Palm Pool', '24-Carat Gold Leaf Spa', 'Museum Art Collection'], 'city', false],
  ['stay-56', 'Agra Marble View', 'The Oberoi Amarvilas Taj-Facing Balconies', 'Just 600 meters from the Taj Mahal with private monument-facing terraces.', 'Taj East Gate Rd, Agra, Uttar Pradesh, India', 41500, 4.99, 610, 'Taj Mahal View', 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80', ['Every Room Faces Taj', 'Private Candlelit Balcony', 'Golf Cart to Taj Gate', 'Mughal Pavilion Pool'], 'palace', true],
  ['stay-57', 'Sacred River Palace', 'Taj Nadesar Garden Palace & Chariot Grounds', 'Intimate 10-suite royal estate once hosting kings and statesmen in Kashi.', 'Nadesar Palace Grounds, Varanasi, Uttar Pradesh, India', 26500, 4.95, 175, 'Kashi Royalty', 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80', ['Private Ganga Boat Aarti', 'Mango Orchard Walks', 'Sattvic Royal Thali', 'Horse Carriage Rides'], 'palace', false],
  ['stay-58', 'Coffee Estate', 'Evolve Back Chikkana Halli Estate Pool Villas', 'Private courtyard pool villas tucked within a 300-acre Coorg coffee plantation.', 'Siddapura, Coorg, Karnataka, India', 23800, 4.96, 365, 'Plantation Pool', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80', ['Heated Private Pool', 'Estate Coffee Tasting', 'Coracle River Ride', 'Vaidyasala Ayurveda'], 'backwater', false],
  ['stay-59', 'Boulder Palace', 'Evolve Back Kamalapura Vijayanagara Suites', 'Palatial stone architecture inspired by the 14th-century Hampi ruins.', 'Kamalapura, Hampi, Karnataka, India', 20900, 4.95, 228, 'UNESCO Heritage', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80', ['Guided Ruins Tours', 'Courtyard Infinity Pool', 'Vijayanagara Dining', 'Tunga River Sunset'], 'palace', false],
  ['stay-60', 'Khasi Lake Lodge', 'Ri Kynjai Serenity by Umiam Lake Cottages', 'Traditional Khasi thatched-roof cottages suspended above misty Umiam Lake.', 'Umniuh Khwan, Shillong, Meghalaya, India', 12200, 4.92, 204, 'Northeast Gem', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80', ['Khem Khor Khasi Spa', 'Sacred Grove Guided Trek', 'Umiam Sunrise Deck', 'Smoked Pork & Bamboo Dining'], 'mountain', false]
];

const TOURS_PACKAGES_VEHICLES = [
  // --- TOURS & EXPEDITIONS IN INDIA ---
  {
    id: 'tour-1',
    type: 'tour',
    category: 'Wildlife Expedition',
    title: '5-Day Royal Bengal Tiger Safari & Wildlife Odyssey',
    tagline: 'Track wild tigers, leopards, and sloth bears across ancient ruins.',
    location: 'Ranthambore National Park, Rajasthan, India',
    price: 32000,
    priceUnit: 'person',
    rating: 4.99,
    reviewCount: 295,
    badge: 'Bucket List',
    featured: true,
    image: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Custom 4x4 Open Safari Gypsy', 'Top Naturalist Guide', 'All Forest Permits Included', 'Luxury Jungle Lodge', 'All Meals'],
    description: 'The premier wildlife journey in India. Enjoy 6 exclusive game drives in open 4x4 Gypsies through Zone 1-5 of Ranthambore, where ancient 10th-century banyan-choked fortresses serve as the backdrop for wild Royal Bengal tigers.',
    highlights: [
      '6 guaranteed open 4x4 Gypsy game drives across prime tiger zones',
      'Expert government-licensed naturalist and tiger tracking master',
      'Stay in luxury colonial canvas suites with private swimming pool',
      'Evening campfire wildlife briefing and documentary screenings'
    ],
    included: ['All forest department park permits & Gypsy fees', '5-star jungle lodge stay', 'All meals & mineral water', 'Hotel pickup & drop'],
    cancellationPolicy: 'Free cancellation up to 14 days before start date.'
  },
  {
    id: 'tour-2',
    type: 'tour',
    category: 'High-Altitude Adventure',
    title: '7-Day Ladakh Pangong Lake & Nubra Valley 4x4 Expedition',
    tagline: 'Cross Khardung La, ride double-humped camels, and camp beside Pangong Tso.',
    location: 'Leh, Nubra Valley & Pangong Tso, Ladakh, India',
    price: 38500,
    priceUnit: 'person',
    rating: 4.98,
    reviewCount: 380,
    badge: 'Epic Adventure',
    featured: true,
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Toyota 4x4 Land Cruiser', 'Inner Line Permits Included', 'Heated Glamping Camps', 'Medical Oxygen Included', 'Monastery Passes'],
    description: 'Journey to the rooftop of the world. Drive over the world’s highest motorable passes, explore ancient cliffside Tibetan monasteries, ride Bactrian camels in Hunder sand dunes, and witness the changing azure hues of Pangong Tso.',
    highlights: [
      'Drive across the legendary Khardung La Pass (17,982 ft)',
      'Stay in luxury heated geodesic domes on the banks of Pangong Lake',
      'Sunset Bactrian double-humped camel safari in Nubra white sand dunes',
      'Visit Thiksey, Diskit, and Hemis centuries-old Buddhist monasteries'
    ],
    included: ['Inner Line Permits & green fees', '4x4 vehicle with expert mountain driver', 'All accommodation & meals', 'Portable oxygen support'],
    cancellationPolicy: 'Free cancellation up to 10 days before departure.'
  },
  {
    id: 'tour-3',
    type: 'tour',
    category: 'Cultural Heritage',
    title: '4-Day Golden Triangle Classic (Delhi, Agra Taj Mahal & Jaipur)',
    tagline: 'Experience the Taj Mahal at sunrise, Mughal capitals, and the Pink City.',
    location: 'Delhi, Agra & Jaipur, India',
    price: 22000,
    priceUnit: 'person',
    rating: 4.95,
    reviewCount: 510,
    badge: 'Popular Route',
    featured: false,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private Chauffeur AC Sedan', 'Monument Skip-the-Line Tickets', 'Taj Mahal Sunrise Entry', 'Certified Historian Guides', '5-Star Hotels'],
    description: 'India’s definitive heritage journey. Marvel at the white marble wonder of the Taj Mahal at dawn, explore the red sandstone courts of Fatehpur Sikri, and discover the royal Amber Fort and Hawa Mahal in Jaipur.',
    highlights: [
      'VIP early morning sunrise entry to the Taj Mahal before crowds arrive',
      'Private historian-led tours of Qutub Minar, Agra Fort, and Amber Palace',
      'Traditional Rajasthani thali dining experience in Jaipur included'
    ],
    included: ['All monument entry tickets', 'Private AC luxury car with highway tolls', '4-star/5-star accommodation', 'Breakfast daily'],
    cancellationPolicy: 'Free cancellation up to 48 hours before start date.'
  },
  {
    id: 'tour-4',
    type: 'tour',
    category: 'Northeast Expedition',
    title: '6-Day Meghalaya Living Root Bridges & Dawki River Trail',
    tagline: 'Trek double-decker living bridges in Cherrapunji & kayak crystal Dawki waters.',
    location: 'Shillong, Cherrapunji & Dawki, Meghalaya, India',
    price: 26800,
    priceUnit: 'person',
    rating: 4.94,
    reviewCount: 168,
    badge: 'Hidden Paradise',
    featured: false,
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Crystal Umngot Kayaking', 'Nongriat Root Bridge Guide', 'Boutique Eco Cottages', 'Guwahati Airport Transfers', 'Waterfall Trails'],
    description: 'Explore the abode of clouds. Trek into misty rainforest valleys to walk over centuries-old living root bridges grown by Khasi villagers, swim under Nohkalikai Falls, and float on transparent Umngot waters.',
    highlights: [
      'Guided trek to the iconic Double-Decker Living Root Bridge in Nongriat',
      'Crystal-clear boat ride & camping beside Dawki Umngot River',
      'Explore Mawlynnong, celebrated as Asia’s cleanest village'
    ],
    included: ['Private SUV with driver', 'All local Khasi guide fees', '5 nights boutique stays & breakfast'],
    cancellationPolicy: 'Free cancellation up to 7 days before departure.'
  },
  {
    id: 'tour-5',
    type: 'tour',
    category: 'Spiritual & Heritage',
    title: '3-Day Varanasi Sacred Ghats, Sarnath & Sunrise Boat Tour',
    tagline: 'Witness twilight Ganga Aarti, silk weaving ateliers, and ancient Buddhist Sarnath.',
    location: 'Varanasi & Sarnath, Uttar Pradesh, India',
    price: 14500,
    priceUnit: 'person',
    rating: 4.93,
    reviewCount: 245,
    badge: 'Soulful Journey',
    featured: false,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Private Rowing Boat at Dawn', 'Dashashwamedh Aarti Terrace', 'Banarasi Silk Atelier Visit', 'Historian Escort', 'Heritage Stay'],
    description: 'Immerse in the oldest living city on earth. Drift past centuries-old riverside ghats at dawn, visit where Buddha gave his first sermon in Sarnath, and experience the mesmerizing bells and lamps of evening Ganga Aarti.',
    highlights: [
      'Reserved private boat & rooftop balcony view for evening Ganga Aarti',
      'Guided sunrise walking tour through Old Kashi’s spice & temple alleys',
      'Visit Banarasi handloom master weavers and Sarnath Dhamek Stupa'
    ],
    included: ['Boutique heritage accommodation', 'Private boats & AC car', 'Expert cultural guide'],
    cancellationPolicy: 'Free cancellation up to 48 hours before arrival.'
  },
  {
    id: 'tour-6',
    type: 'tour',
    category: 'Wildlife Expedition',
    title: '4-Day Kaziranga One-Horned Rhino & Majuli River Island',
    tagline: 'Spot Indian one-horned rhinos and visit Assam’s vibrant river island monasteries.',
    location: 'Kaziranga National Park & Majuli, Assam, India',
    price: 24900,
    priceUnit: 'person',
    rating: 4.92,
    reviewCount: 154,
    badge: 'UNESCO Wild',
    featured: false,
    image: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Open 4x4 Jeep Safaris', 'Elephant Dawn Safari', 'Brahmaputra Ferry to Majuli', 'Assamese Tea Tasting', 'Jungle Lodge'],
    description: 'Home to two-thirds of the world’s greater one-horned rhinoceroses, Kaziranga’s tall elephant grass plains pair beautifully with a ferry crossing to Majuli, the world’s largest inhabited river island.',
    highlights: [
      '3 open-jeep safaris across Central, Western & Eastern ranges',
      'Visit Neo-Vaishnavite Satras and mask-making artisans in Majuli',
      'Organic Assam tea estate walk and local Assamese thali dinner'
    ],
    included: ['Park entry & Jeep safari permits', '3 nights jungle & island stay', 'All meals and ferry tickets'],
    cancellationPolicy: 'Free cancellation up to 10 days prior.'
  },

  // --- FLIGHT + HOTEL PACKAGES IN INDIA ---
  {
    id: 'pkg-1',
    type: 'flight',
    category: 'Flight + Resort Combo',
    title: 'Andaman Island Escape: Return Flights + 5 Nights Havelock Beach Villa',
    tagline: 'Roundtrip flights, private ferry, and beachfront villa on Radhanagar Beach.',
    location: 'Port Blair & Havelock Island, Andaman & Nicobar, India',
    price: 46000,
    priceUnit: 'package',
    rating: 4.98,
    reviewCount: 190,
    badge: 'All Inclusive',
    featured: true,
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Return Flights (Ex-DEL/BOM/BLR)', 'High-Speed Makruzz Catamaran', 'Radhanagar Beach Villa', 'Scuba Diving Session', 'Island Transfers'],
    description: 'An idyllic tropical getaway on Asia’s best beach. Package includes roundtrip flights, luxury Makruzz catamaran island transfers, and 5 nights in a luxury beachfront timber villa with private beach access.',
    highlights: [
      'Roundtrip domestic scheduled airfare included',
      'Discover underwater coral reefs with a certified PADI beginner scuba dive',
      'Sunset champagne setup on the powdery sands of Radhanagar Beach'
    ],
    included: ['Roundtrip flights', 'Catamaran ferry tickets', '5 nights luxury resort', 'Daily gourmet breakfast & candlelit dinner'],
    cancellationPolicy: 'Free date change up to 14 days prior to departure.'
  },
  {
    id: 'pkg-2',
    type: 'flight',
    category: 'Flight + Resort Combo',
    title: 'Kashmir Valley Paradise: Flights, Dal Lake Houseboat & Gulmarg Ski Resort',
    tagline: 'Flights + 2 Nights Dal Lake Houseboat + 3 Nights Gulmarg Resort.',
    location: 'Srinagar, Dal Lake & Gulmarg, Kashmir, India',
    price: 36000,
    priceUnit: 'package',
    rating: 4.94,
    reviewCount: 240,
    badge: 'Best Combo',
    featured: false,
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Return Domestic Flights', 'Carved Walnut Houseboat', 'Shikara Sunset Rides', 'Gulmarg Gondola Tickets', 'Private Chauffeur'],
    description: 'Experience heaven on earth. Enjoy cedar wood-paneled luxury houseboats floating on tranquil Dal Lake, serene shikara rides through floating lotus gardens, and crisp alpine air in Gulmarg.',
    highlights: [
      'Roundtrip flights to Srinagar included',
      'Stay in authentic carved walnut wood luxury houseboat on Dal Lake',
      'Gulmarg Gondola Phase 1 & 2 tickets included for snow activities'
    ],
    included: ['Roundtrip airfare', '5 nights accommodation', 'Daily breakfast & dinner', 'Dedicated private vehicle for all transfers'],
    cancellationPolicy: 'Free cancellation up to 7 days before departure.'
  },
  {
    id: 'pkg-3',
    type: 'flight',
    category: 'Flight + Resort Combo',
    title: 'Goa Sun & Heritage Weekend: Return Flights + 4 Nights South Goa Resort',
    tagline: 'Flights ex-Delhi/Mumbai/BLR, airport transfers, and beachfront infinity pool stay.',
    location: 'Cavelossim & Majorda, South Goa, India',
    price: 24500,
    priceUnit: 'package',
    rating: 4.91,
    reviewCount: 315,
    badge: 'Weekend Hit',
    featured: false,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Return Domestic Flights', 'GOX / GOI Airport Transfers', '4 Nights 5-Star Resort', 'Sunset Mandovi Cruise', 'Breakfast Buffet'],
    description: 'Zero-hassle coastal break. Fly straight to Goa with private sedan pickup, settle into white-sand South Goa luxury, and enjoy a complimentary Latin Quarter Fontainhas food walk.',
    highlights: [
      'Direct return flights from major Indian metro hubs',
      'Private AC airport transfers + half-day Old Goa heritage tour',
      'Complimentary beach sundowner platter at sunset'
    ],
    included: ['Return flights', '4 nights beachfront room', 'Daily breakfast', 'Airport transfers'],
    cancellationPolicy: 'Free date modification up to 7 days prior.'
  },
  {
    id: 'pkg-4',
    type: 'flight',
    category: 'Flight + Resort Combo',
    title: 'Kerala Ayurveda & Backwaters Retreat: Flights + Munnar + Alleppey',
    tagline: 'Return flights to Kochi, 2N Munnar Tea Resort, 2N Alleppey Houseboat.',
    location: 'Kochi, Munnar & Alleppey, Kerala, India',
    price: 31500,
    priceUnit: 'package',
    rating: 4.95,
    reviewCount: 274,
    badge: 'Couple Favorite',
    featured: false,
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Return Flights to Kochi', 'Private Kettuvallam Houseboat', 'Munnar Tea Estate Stay', 'Chauffeur Sedan', 'All Houseboat Meals'],
    description: 'Seamless hill-to-lagoon holiday across Kerala. Breathe crisp misty air in Munnar tea hills before floating along palm-lined canals on an exclusive private houseboat.',
    highlights: [
      'Return economy airfare to Cochin International Airport',
      'Private AC deluxe houseboat with freshly cooked Malabar seafood',
      'Guided tea tasting and Kathakali cultural evening'
    ],
    included: ['Return flights', '4 nights accommodation', 'Private AC sedan', 'Breakfast daily + full houseboat board'],
    cancellationPolicy: 'Free cancellation up to 7 days prior.'
  },

  // --- CAR & VEHICLE RENTALS IN INDIA ---
  {
    id: 'car-1',
    type: 'car',
    category: 'Adventure 4x4',
    title: 'Mahindra Thar 4x4 Hard Top Expedition Spec',
    tagline: 'Built to conquer Himalayan switchbacks, desert sands, and coastal trails.',
    location: 'Available in: Manali, Leh, Goa, Jaipur, India',
    price: 3800,
    priceUnit: 'day',
    rating: 4.94,
    reviewCount: 175,
    badge: 'Adventure 4x4',
    featured: false,
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Mechanical 4x4 Low Range', 'All-Terrain Tyres', 'Touchscreen Apple CarPlay', 'Zero-Deductible Insurance', 'Roof Rack Available'],
    description: 'The ultimate Indian adventure vehicle. Whether cruising Goa’s coastal roads, crossing Rohtang Pass, or exploring the sands of Jaisalmer, the Mahindra Thar delivers unstoppable off-road prowess in full air-conditioned comfort.',
    highlights: [
      'Unlimited kilometers option available with zero deductible insurance',
      'Automatic transmission with turbo-diesel torque for steep mountain passes',
      'Doorstep hotel delivery and airport pickup across all major travel hubs'
    ],
    included: ['Full insurance coverage', '24/7 roadside mechanical assistance', 'GPS navigation unit'],
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup.'
  },
  {
    id: 'car-2',
    type: 'car',
    category: 'Luxury Chauffeur',
    title: 'Toyota Innova Crysta Luxury Touring Edition (with Chauffeur)',
    tagline: 'The undisputed king of comfortable intercity and hill station touring.',
    location: 'Available in: Delhi, Jaipur, Mumbai, Kochi, Bengaluru, India',
    price: 4200,
    priceUnit: 'day',
    rating: 4.97,
    reviewCount: 310,
    badge: 'Chauffeur Driven',
    featured: false,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Professional Uniformed Chauffeur', 'Captain Leather Recliner Seats', 'Dual Climate AC', 'All State Tolls Included', 'Complimentary Bottled Water'],
    description: 'Travel effortlessly between Indian cities and mountain hill stations. Relax in plush leather captain seats with an experienced, courteous English/Hindi speaking chauffeur managing routes, parking, and tolls.',
    highlights: [
      'Experienced verified chauffeur with 10+ years interstate highway experience',
      'Includes 250 km daily allowance, all state permit taxes, and toll gates',
      'Complimentary chilled bottled Himalayan water and onboard phone chargers'
    ],
    included: ['Fuel and chauffeur allowances', 'All interstate entry taxes & tolls', 'Clean sanitised vehicle daily'],
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup.'
  },
  {
    id: 'car-3',
    type: 'car',
    category: 'Adventure Bike',
    title: 'Royal Enfield Himalayan 450 Expedition Motorcycle',
    tagline: 'Purpose-built for Himalayan passes, high desert trails, and scenic ghats.',
    location: 'Available in: Leh Ladakh, Manali, Rishikesh, Goa, India',
    price: 1900,
    priceUnit: 'day',
    rating: 4.96,
    reviewCount: 220,
    badge: 'Biker Favorite',
    featured: false,
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['Sherpa 450 Liquid-Cooled Engine', 'Panniers & Saddle Stays', 'Tubeless Spoke Wheels', 'Dual-Channel ABS', 'Helmets Included'],
    description: 'The definitive machine for motorcycling through India. Featuring long-travel suspension, integrated Tripper navigation, and rugged luggage racks, ready to take on Ladakh passes, Western Ghats, or Goa’s backroads.',
    highlights: [
      'Fully serviced, road-ready with hard luggage panniers attached',
      'Comes with 2 premium DOT-certified helmets and puncture repair kit',
      'Mechanic backup network across major Himalayan touring routes'
    ],
    included: ['Comprehensive motorcycle insurance', 'Panniers & luggage carrier', 'Standard safety gear'],
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup.'
  },
  {
    id: 'car-4',
    type: 'car',
    category: 'Family SUV',
    title: 'Toyota Fortuner 4x4 Legender Expedition SUV',
    tagline: 'Executive 7-seater SUV built for Spiti, Ladakh, and cross-country luxury road trips.',
    location: 'Available in: Chandigarh, Delhi, Leh, Udaipur, India',
    price: 7500,
    priceUnit: 'day',
    rating: 4.95,
    reviewCount: 142,
    badge: 'Executive 4x4',
    featured: false,
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['4WD Hill Descent Control', 'JBL 11-Speaker Audio', 'Ventilated Leather Seats', 'Roof Carrier Optional', 'Chauffeur / Self-Drive'],
    description: 'Tackle rugged Himalayan river crossings or cruise Rajasthan expressways in commanding luxury. Available with veteran mountain chauffeur or self-drive permit.',
    highlights: [
      'High ground clearance ready for Spiti & Ladakh terrain',
      'Spacious 7-seat cabin with rear AC vents across all three rows',
      '24/7 pan-India breakdown support'
    ],
    included: ['Comprehensive insurance', 'Mountain emergency kit', 'Toll FASTag ready'],
    cancellationPolicy: 'Free cancellation up to 48 hours before pickup.'
  }
];

export const TRAVEL_LISTINGS = [
  ...FLAGSHIP_HOTELS,
  ...EXTRA_HOTEL_CONFIGS.map(buildHotelSeed),
  ...TOURS_PACKAGES_VEHICLES
];

export const TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Priyanka Sharma',
    role: 'Travel Blogger & Photographer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    title: 'The Alleppey houseboat experience was pure magic',
    comment: 'TripSync made booking our Kerala family holiday so smooth. Our private houseboat was pristine, the traditional Karimeen fish fry was delicious, and the backwaters sunset was breathtaking!',
    location: 'Traveled to Kerala'
  },
  {
    id: 'test-2',
    name: 'Rohan & Neha Kapoor',
    role: 'Architects & Travel Enthusiasts',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    title: 'Unforgettable royal hospitality in Udaipur',
    comment: 'Staying at the Mewar Lake Palace was a dream come true. The boat arrival on Lake Pichola with rose petals and the heritage butler service were unmatched. TripSync is our go-to for India travel!',
    location: 'Traveled to Rajasthan'
  },
  {
    id: 'test-3',
    name: 'David & Sarah Miller',
    role: 'Tourists from the UK',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    title: 'Ladakh 4x4 expedition was seamless & safe',
    comment: 'As foreign tourists traveling to Leh and Pangong Lake, TripSync handled all our Inner Line permits, oxygen safety, and provided an exceptional mountain driver. Outstanding service across India!',
    location: 'Traveled to Ladakh, Kashmir'
  }
];

export const TRAVEL_ITINERARIES = [
  {
    id: 'itin-1',
    title: '7-Day Royal Rajasthan Heritage Trail',
    destinations: 'Jaipur • Jodhpur • Udaipur',
    duration: '7 Days / 6 Nights',
    style: 'Palaces, Forts & Desert Royalty',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrival in Pink City Jaipur & Hawa Mahal Evening Walk' },
      { day: 2, title: 'Amber Fort Elephant Ramparts & City Palace Museum' },
      { day: 3, title: 'Scenic Drive to Blue City Jodhpur & Mehrangarh Fort' },
      { day: 4, title: 'Jaswant Thada & Drive to Udaipur via Ranakpur Jain Temples' },
      { day: 5, title: 'Lake Pichola Sunset Boat Cruise & City Palace of Udaipur' },
      { day: 6, title: 'Saheliyon Ki Bari & Royal Rajasthani Culinary Experience' },
      { day: 7, title: 'Farewell Breakfast & Udaipur Airport Transfer' }
    ]
  },
  {
    id: 'itin-2',
    title: '6-Day Kerala Backwaters & Munnar Tea Trails',
    destinations: 'Kochi • Munnar • Alleppey Backwaters',
    duration: '6 Days / 5 Nights',
    style: 'Misty Hills, Spices & Houseboats',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Kochi: Fort Kochi Chinese Fishing Nets & Kathakali Show' },
      { day: 2, title: 'Scenic Drive through Cheeyappara Waterfalls to Munnar Tea Hills' },
      { day: 3, title: 'Eravikulam National Park (Nilgiri Tahr) & Tea Museum Tasting' },
      { day: 4, title: 'Drive to Alleppey & Check-in to Private Luxury Houseboat' },
      { day: 5, title: 'Cruise through Village Backwaters, Paddy Fields & Ayurvedic Massage' },
      { day: 6, title: 'Morning Canal Shikara Cruise & Kochi Airport Drop' }
    ]
  },
  {
    id: 'itin-3',
    title: '5-Day Kashmir Paradise Valley Escapade',
    destinations: 'Srinagar • Gulmarg • Pahalgam',
    duration: '5 Days / 4 Nights',
    style: 'Snow Peaks, Dal Lake & Saffron Meadows',
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Srinagar: Dal Lake Shikara Ride & Walnut Houseboat Stay' },
      { day: 2, title: 'Mughal Gardens (Shalimar & Nishat Bagh) & Old Srinagar Bazaar' },
      { day: 3, title: 'Day Trip to Gulmarg: Highest Gondola Ride Phase 1 & 2' },
      { day: 4, title: 'Pahalgam Valley of Shepherds, Betaab Valley & Saffron Fields' },
      { day: 5, title: 'Traditional Kashmiri Wazwan Feast & Departure' }
    ]
  },
  {
    id: 'itin-4',
    title: '5-Day Golden Triangle & Ranthambore Safari',
    destinations: 'New Delhi • Agra • Ranthambore • Jaipur',
    duration: '5 Days / 4 Nights',
    style: 'Taj Mahal, Tigers & Pink City',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Old & New Delhi Heritage: Humayun’s Tomb & Chandni Chowk Rickshaw' },
      { day: 2, title: 'Expressway to Agra: Mehtab Bagh Sunset View of Taj Mahal' },
      { day: 3, title: 'Sunrise Taj Mahal & Fatehpur Sikri en route to Ranthambore' },
      { day: 4, title: 'Dawn & Dusk Tiger Safari Drives in Ranthambore Zones 1-4' },
      { day: 5, title: 'Jaipur Amber Fort Tour & Farewell Rajasthani Thali' }
    ]
  },
  {
    id: 'itin-5',
    title: '8-Day Ladakh High-Pass & Tso Moriri Loop',
    destinations: 'Leh • Nubra Valley • Pangong Tso • Tso Moriri',
    duration: '8 Days / 7 Nights',
    style: 'Monasteries, High Passes & Lakes',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Leh (11,500 ft): Complete Acclimatization & Shanti Stupa Sunset' },
      { day: 2, title: 'Sham Valley: Magnetic Hill, Hall of Fame & Sangam River Confluence' },
      { day: 3, title: 'Cross Khardung La (17,982 ft) to Nubra Sand Dunes & Diskit Monastery' },
      { day: 4, title: 'Excursion to Turtuk Last Balti Heritage Village near Siachen' },
      { day: 5, title: 'Shyok River Route to Azure Pangong Lake & Lakeside Glamping' },
      { day: 6, title: 'Drive via Tsaga La to Nomadic Tso Moriri High-Altitude Lake' },
      { day: 7, title: 'Return to Leh via Puga Hot Springs & Tanglang La Pass' },
      { day: 8, title: 'Early Morning Flight over Himalayan Peaks from Leh Airport' }
    ]
  },
  {
    id: 'itin-6',
    title: '6-Day Andaman Coral Reefs & Havelock Island',
    destinations: 'Port Blair • Havelock • Neil Island',
    duration: '6 Days / 5 Nights',
    style: 'Scuba Diving, White Sands & Ferries',
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Port Blair: Corbyn’s Cove & Cellular Jail Sound & Light Show' },
      { day: 2, title: 'High-Speed Makruzz Ferry to Havelock & Radhanagar Beach Sunset' },
      { day: 3, title: 'Elephant Beach Reef Snorkeling & Beginner Scuba Dive at Nemo Reef' },
      { day: 4, title: 'Kayaking through Mangrove Creeks & Kalapathar Sunrise' },
      { day: 5, title: 'Ferry to Neil Island: Natural Bridge Rock Arch & Laxmanpur Lagoon' },
      { day: 6, title: 'Return Catamaran to Port Blair & Island Souvenir Shopping' }
    ]
  },
  {
    id: 'itin-7',
    title: '5-Day Goa Heritage, Spice Farms & South Beaches',
    destinations: 'Fontainhas • Old Goa • Palolem • Agonda',
    duration: '5 Days / 4 Nights',
    style: 'Portuguese Villas, Sunsets & Coastal Coves',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Check-in to Vagator / Assagao Boutique Villa & Chapora Sunset' },
      { day: 2, title: 'Fontainhas Latin Quarter Heritage Walk & Basilica of Bom Jesus' },
      { day: 3, title: 'Ponda Spice Plantation Lunch & Move South to Palolem Bay' },
      { day: 4, title: 'Silent Headphone Beach Walk, Kayaking & Cabo de Rama Fort Sunset' },
      { day: 5, title: 'Leisurely Goan Fish Curry Brunch & Dabolim / Mopa Airport Drop' }
    ]
  },
  {
    id: 'itin-8',
    title: '7-Day Himachal Shimla Toy Train & Manali Valleys',
    destinations: 'Kalka • Shimla • Kullu • Manali • Solang',
    duration: '7 Days / 6 Nights',
    style: 'Toy Train, Pine Forests & Snow Passes',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Board UNESCO Kalka-Shimla Shivalik Express Toy Train to Shimla' },
      { day: 2, title: 'The Ridge Colonial Walk, Jakhoo Temple & Mashobra Cedar Forests' },
      { day: 3, title: 'Scenic Beas River Drive via Kullu Shawl Weavers to Manali' },
      { day: 4, title: 'Hadimba Devi Cedar Temple, Old Manali Cafes & Vashisht Hot Springs' },
      { day: 5, title: 'Atal Tunnel Drive to Sissu Waterfall & Solang Valley Paragliding' },
      { day: 6, title: 'Naggar Castle Heritage Art Gallery & Apple Orchard Picnic' },
      { day: 7, title: 'Drive to Chandigarh Airport with Mountain Memories' }
    ]
  },
  {
    id: 'itin-9',
    title: '9-Day Spiti Valley Cold Desert Overland',
    destinations: 'Shimla • Sangla • Kalpa • Tabo • Kaza • Chandratal',
    duration: '9 Days / 8 Nights',
    style: 'Cliff Monasteries & Alpine Lakes',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Chandigarh to Narkanda Apple Country' },
      { day: 2, title: 'Hindustan-Tibet Cliff Road to Sangla & Chitkul Last Village' },
      { day: 3, title: 'Kalpa Heritage Village Facing Kinner Kailash Peaks' },
      { day: 4, title: 'Enter Spiti via Nako Lake & 1,000-Year-Old Tabo Mud Monastery' },
      { day: 5, title: 'Dhankar Cliff Monastery & Mud-Brick Homestay Check-in at Kaza' },
      { day: 6, title: 'Key Monastery, Chicham Asia’s Highest Bridge & Langza Fossils' },
      { day: 7, title: 'Mail Postcards from Hikkim (World’s Highest Post Office)' },
      { day: 8, title: 'Cross Kunzum Pass to Turquoise Chandratal Moon Lake Camp' },
      { day: 9, title: 'Batal to Manali via Atal Tunnel' }
    ]
  },
  {
    id: 'itin-10',
    title: '6-Day Meghalaya Waterfalls & Kaziranga Rhinos',
    destinations: 'Guwahati • Shillong • Cherrapunji • Kaziranga',
    duration: '6 Days / 5 Nights',
    style: 'Living Bridges, Cloud Falls & Wildlife',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Guwahati & Sunset Umiam Lake Check-in at Shillong' },
      { day: 2, title: 'Cherrapunji: Nohkalikai Falls, Seven Sisters & Mawsmai Caves' },
      { day: 3, title: 'Trek 3,500 Steps to Nongriat Double-Decker Living Root Bridge' },
      { day: 4, title: 'Crystal Umngot Boat Ride at Dawki & Cleanest Village Mawlynnong' },
      { day: 5, title: 'Drive to Kaziranga National Park for Afternoon Jeep Safari' },
      { day: 6, title: 'Sunrise Elephant Safari for One-Horned Rhinos & Guwahati Drop' }
    ]
  },
  {
    id: 'itin-11',
    title: '5-Day Darjeeling Toy Train & Gangtok Alpine Escape',
    destinations: 'Bagdogra • Darjeeling • Gangtok • Tsomgo Lake',
    duration: '5 Days / 4 Nights',
    style: 'Tea Gardens, Himalayan Monasteries & Snow Lakes',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Drive from Bagdogra through Kurseong Tea Gardens to Darjeeling' },
      { day: 2, title: 'Tiger Hill Sunrise over Kanchenjunga & Himalayan Mountaineering Institute' },
      { day: 3, title: 'Tea Estate Tasting & Teesta River Drive to Gangtok, Sikkim' },
      { day: 4, title: 'Excursion to Glacial Tsomgo Lake (12,310 ft) & Rumtek Monastery' },
      { day: 5, title: 'MG Marg Morning Walk & Return to Bagdogra Airport' }
    ]
  },
  {
    id: 'itin-12',
    title: '5-Day Sacred Ganga, Rishikesh Yoga & Corbett Wild',
    destinations: 'Haridwar • Rishikesh • Jim Corbett Reserve',
    duration: '5 Days / 4 Nights',
    style: 'Ganga Aarti, Rafting & Jungle Safaris',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Dehradun/Haridwar & Private Ganga Aarti at Rishikesh Resort' },
      { day: 2, title: 'Sunrise Hatha Yoga, Laxman Jhula Walk & Beatles Ashram Art Trail' },
      { day: 3, title: '16 km Shivpuri White-Water Rafting & Riverside Bonfire' },
      { day: 4, title: 'Drive to Jim Corbett Foothills & Evening Bijrani Zone Safari' },
      { day: 5, title: 'Morning Dhikala / Garjiya River Walk & Delhi Return' }
    ]
  },
  {
    id: 'itin-13',
    title: '6-Day Royal Coorg Coffee, Mysore & Ooty Nilgiris',
    destinations: 'Bengaluru • Mysore • Coorg • Ooty',
    duration: '6 Days / 5 Nights',
    style: 'Palaces, Coffee Estates & Blue Mountains',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Bengaluru to Mysore: Illuminated Mysore Palace & Devaraja Market' },
      { day: 2, title: 'Bylakkupe Golden Tibetan Monastery en route to Coorg Coffee Estates' },
      { day: 3, title: 'Abbey Falls, Dubare Elephant Camp & Estate Bean-to-Cup Walk' },
      { day: 4, title: 'Drive through Bandipur Tiger Reserve to Ooty Queen of Hills' },
      { day: 5, title: 'Nilgiri Mountain Railway Toy Train & Doddabetta Peak Views' },
      { day: 6, title: 'Descend Mettupalayam Ghats to Coimbatore Airport' }
    ]
  },
  {
    id: 'itin-14',
    title: '5-Day Hampi Boulder Ruins & Badami Cave Temples',
    destinations: 'Hubballi • Hampi • Aihole • Pattadakal • Badami',
    duration: '5 Days / 4 Nights',
    style: 'UNESCO Ruins, Coracles & Ancient Chalukya Caves',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Hubballi & Check-in at Kamalapura Vijayanagara Palace' },
      { day: 2, title: 'Vittala Stone Chariot, Musical Pillars & Virupaksha Bazaar' },
      { day: 3, title: 'Tungabhadra Coracle Boat Ride & Sunset atop Matanga Hill' },
      { day: 4, title: 'Pattadakal UNESCO Temples & Red Sandstone Caves of Badami' },
      { day: 5, title: 'Aihole Cradle of Indian Architecture & Return Transfer' }
    ]
  },
  {
    id: 'itin-15',
    title: '4-Day Varanasi, Sarnath & Khajuraho Temple Trail',
    destinations: 'Varanasi • Sarnath • Khajuraho • Orchha',
    duration: '4 Days / 3 Nights',
    style: 'Ghats, UNESCO Temples & Bundelkhand Forts',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Varanasi: Subah-e-Banaras Walk & Evening Dashashwamedh Aarti' },
      { day: 2, title: 'Dawn Ganga Boat Cruise, Sarnath Stupa & Flight to Khajuraho' },
      { day: 3, title: 'Western Group Chandela UNESCO Temples & Raneh Canyon Falls' },
      { day: 4, title: 'Betwa Riverside Cenotaphs in Orchha & Jhansi Shatabdi Express' }
    ]
  },
  {
    id: 'itin-16',
    title: '5-Day White Rann of Kutch & Gir Asiatic Lions',
    destinations: 'Bhuj • Dhordo White Rann • Gir National Park',
    duration: '5 Days / 4 Nights',
    style: 'Salt Desert Moonrise & Asiatic Lions',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=600&q=80',
    days: [
      { day: 1, title: 'Arrive Bhuj: Prag Mahal Palace & Bhujodi Handloom Artisan Village' },
      { day: 2, title: 'Dhordo Tent City & Full-Moon Walk across the White Salt Desert' },
      { day: 3, title: 'Kalo Dungar Black Hill & Drive to Sasan Gir Forest Lodge' },
      { day: 4, title: 'Two Open-Jeep Safaris Tracking Rare Asiatic Lions in Gir' },
      { day: 5, title: 'Morning Birding Walk & Rajkot / Diu Airport Departure' }
    ]
  }
];

export const FAQS = [
  {
    question: 'How do bookings and instant confirmations work for Indian destinations?',
    answer: 'Once you select your dates and click "Confirm Booking", your reservation is processed instantly. You immediately receive a digital booking voucher with a unique confirmation code (e.g. TS-928410), complete itinerary, and emergency contact for on-ground assistance.'
  },
  {
    question: 'Are domestic flights, permits, and interstate transfers covered?',
    answer: 'Yes! All our flight packages include confirmed domestic air tickets. For special regions like Ladakh, inner-line permits (ILP) and environmental fees are automatically processed by our concierge team.'
  },
  {
    question: 'What payment currencies are supported for Indian tourism?',
    answer: 'TripSync defaults to Indian Rupees (INR ₹), but travelers from around the world can switch anytime to USD ($), EUR (€), GBP (£), or AED via the currency selector with live real-time currency conversion.'
  },
  {
    question: 'Are vegetarian, vegan, and Jain food options available at properties?',
    answer: 'Absolutely. All our partnered luxury hotels, heritage palaces, houseboats, and safari lodges provide extensive, hygienic vegetarian, Jain, and vegan meal options prepared with fresh local ingredients.'
  },
  {
    question: 'What is your cancellation and refund policy?',
    answer: 'Most properties and vehicle rentals offer 100% Free Cancellation up to 48 to 72 hours before arrival. Each listing displays its exact cancellation policy clearly under the amenities section.'
  }
];
