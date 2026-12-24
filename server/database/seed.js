const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function seedDatabase() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const dbName = process.env.DB_NAME || 'real_estate_db';

  console.log(`Connecting to ${dbName} at ${host}:${port}...`);
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database: dbName,
    multipleStatements: true
  });

  try {
    console.log('Clearing existing data...');
    await connection.query('SET FOREIGN_KEY_CHECKS = 0;');
    const tables = [
      'activity_logs', 'inquiry_notes', 'inquiries', 'favorites',
      'unit_images', 'units', 'floors', 'buildings',
      'project_images', 'projects', 'private_property_images', 'private_properties',
      'settings', 'users'
    ];
    for (const t of tables) {
      await connection.query(`TRUNCATE TABLE \`${t}\`;`);
    }
    await connection.query('SET FOREIGN_KEY_CHECKS = 1;');

    console.log('Seeding Settings...');
    const settings = [
      ['company_name', 'Apex Real Estate Developments', 'Registered company name'],
      ['company_currency', 'ETB', 'Primary operating currency code'],
      ['currency_symbol', 'ETB', 'Currency display symbol'],
      ['contact_email', 'sales@apexrealestate.com', 'Primary contact email'],
      ['contact_phone', '+251 911 234 567', 'Official sales phone number'],
      ['company_address', 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia', 'Headquarters address'],
      ['working_hours', 'Monday - Saturday: 8:30 AM - 5:30 PM', 'Office operating hours']
    ];
    for (const [k, v, desc] of settings) {
      await connection.query(
        'INSERT INTO settings (setting_key, setting_value, description) VALUES (?, ?, ?)',
        [k, v, desc]
      );
    }

    console.log('Seeding Users...');
    const adminHash = await bcrypt.hash('Admin123!', 10);
    const managerHash = await bcrypt.hash('Manager123!', 10);
    const agentHash = await bcrypt.hash('Agent123!', 10);
    const customerHash = await bcrypt.hash('Customer123!', 10);

    const users = [
      ['Super Administrator', 'admin@realestate.com', '+251 911 000 001', adminHash, 'ADMIN'],
      ['Yonas Alemu (Property Manager)', 'manager@realestate.com', '+251 911 000 002', managerHash, 'PROPERTY_MANAGER'],
      ['Abebe Tadesse (Senior Agent)', 'agent1@realestate.com', '+251 911 000 003', agentHash, 'AGENT'],
      ['Bethlehem Haile (Sales Agent)', 'agent2@realestate.com', '+251 911 000 004', agentHash, 'AGENT'],
      ['Dawit Kebede', 'customer1@gmail.com', '+251 922 111 222', customerHash, 'CUSTOMER'],
      ['Sara Mengistu', 'customer2@gmail.com', '+251 933 444 555', customerHash, 'CUSTOMER']
    ];

    const userIds = {};
    for (const [name, email, phone, pwdHash, role] of users) {
      const [result] = await connection.query(
        'INSERT INTO users (full_name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, phone, pwdHash, role, 'ACTIVE']
      );
      userIds[email] = result.insertId;
    }

    console.log('Seeding Projects...');
    const projectsData = [
      {
        name: 'Bole Residence',
        slug: 'bole-residence',
        location: 'Bole, Ring Road, Addis Ababa',
        description: 'Luxury high-rise residential complex located in the vibrant heart of Bole. Featuring state-of-the-art building infrastructure, modern elevators, secured underground parking, and breathtaking city skyline panoramas.',
        main_image: '/images/projects/bole-residence-main.jpg',
        status: 'UNDER_CONSTRUCTION',
        total_buildings: 3,
        amenities: JSON.stringify(['24/7 Standby Generator', 'High-Speed Elevators', 'Underground Parking', 'Gym & Fitness Center', 'Children Playground', 'Fire Detection System', 'Water Reservoir']),
        nearby_locations: 'Bole Airport (5 min), Edna Mall, Medhanialem Cathedral, Atlas Hotels',
        starting_price: 4800000.00,
        latitude: 8.9952,
        longitude: 38.7891
      },
      {
        name: 'CMC Heights',
        slug: 'cmc-heights',
        location: 'CMC, Near Ayat Roundabout, Addis Ababa',
        description: 'Family-centered urban community with lush landscaped gardens, peaceful community courts, and convenient direct access to the Light Rail Transit.',
        main_image: '/images/projects/cmc-heights-main.jpg',
        status: 'READY',
        total_buildings: 2,
        amenities: JSON.stringify(['Gated Compound', 'On-site Commercial Mall', 'CCTV Security', 'Dedicated Parking', 'Central Courtyard', 'Solar Backed Common Lighting']),
        nearby_locations: 'LRT Station, St. Michael Church, CMC Commercial Strip, International Schools',
        starting_price: 5200000.00,
        latitude: 9.0223,
        longitude: 38.8504
      },
      {
        name: 'Kazanchis Royal Towers',
        slug: 'kazanchis-royal-towers',
        location: 'Kazanchis, UNECA Avenue, Addis Ababa',
        description: 'Elite diplomatic apartments overlooking the UNECA and palace grounds. Designed for international executives, diplomats, and investors seeking unmatched sophistication.',
        main_image: '/images/projects/kazanchis-royal-main.jpg',
        status: 'PLANNING',
        total_buildings: 1,
        amenities: JSON.stringify(['24-Hour Concierge', 'Infinity Rooftop Pool', 'Diplomatic Security Standards', 'Smart Home Integration', 'Executive Boardroom', 'Spa & Wellness Center']),
        nearby_locations: 'UNECA Headquarters, Inter Luxury Hotel, Radisson Blu, National Palace',
        starting_price: 7800000.00,
        latitude: 9.0180,
        longitude: 38.7635
      }
    ];

    const projectIds = {};
    for (const p of projectsData) {
      const [res] = await connection.query(
        `INSERT INTO projects (name, slug, location, description, main_image, status, total_buildings, amenities, nearby_locations, starting_price, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.name, p.slug, p.location, p.description, p.main_image, p.status, p.total_buildings, p.amenities, p.nearby_locations, p.starting_price, p.latitude, p.longitude]
      );
      projectIds[p.name] = res.insertId;
    }

    console.log('Seeding Buildings & Blocks...');
    const buildingsData = [
      { projectId: projectIds['Bole Residence'], name: 'Block A', totalFloors: 12, description: 'West wing luxury tower overlooking Bole boulevard', status: 'UNDER_CONSTRUCTION', mainImage: '/images/buildings/block-a.jpg' },
      { projectId: projectIds['Bole Residence'], name: 'Block B', totalFloors: 10, description: 'Central tower with quiet courtyard orientation', status: 'UNDER_CONSTRUCTION', mainImage: '/images/buildings/block-b.jpg' },
      { projectId: projectIds['Bole Residence'], name: 'Block C', totalFloors: 8, description: 'East residential block with spacious family configurations', status: 'PLANNING', mainImage: '/images/buildings/block-c.jpg' },
      { projectId: projectIds['CMC Heights'], name: 'Tower 1', totalFloors: 14, description: 'Prime front tower with direct avenue frontage', status: 'COMPLETED', mainImage: '/images/buildings/cmc-tower-1.jpg' },
      { projectId: projectIds['CMC Heights'], name: 'Tower 2', totalFloors: 12, description: 'Garden-facing residence tower', status: 'COMPLETED', mainImage: '/images/buildings/cmc-tower-2.jpg' },
      { projectId: projectIds['Kazanchis Royal Towers'], name: 'Imperial Tower', totalFloors: 16, description: 'Diplomatic high-rise landmark', status: 'PLANNING', mainImage: '/images/buildings/kazanchis-tower.jpg' }
    ];

    const buildingIds = {};
    for (const b of buildingsData) {
      const [res] = await connection.query(
        `INSERT INTO buildings (project_id, name, total_floors, description, main_image, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [b.projectId, b.name, b.totalFloors, b.description, b.mainImage, b.status]
      );
      buildingIds[`${b.projectId}_${b.name}`] = res.insertId;
    }

    console.log('Seeding Floors...');
    // Seed floors for Block A (12 floors)
    const blockAId = buildingIds[`${projectIds['Bole Residence']}_Block A`];
    const floorIds = {};

    for (let f = 1; f <= 12; f++) {
      const [res] = await connection.query(
        'INSERT INTO floors (building_id, floor_number, name, description) VALUES (?, ?, ?, ?)',
        [blockAId, f, `Floor ${f}`, `Level ${f} residential floor of Block A`]
      );
      floorIds[`BlockA_${f}`] = res.insertId;
    }

    // Seed floors for Block B (10 floors)
    const blockBId = buildingIds[`${projectIds['Bole Residence']}_Block B`];
    for (let f = 1; f <= 10; f++) {
      const [res] = await connection.query(
        'INSERT INTO floors (building_id, floor_number, name, description) VALUES (?, ?, ?, ?)',
        [blockBId, f, `Floor ${f}`, `Level ${f} of Block B`]
      );
      floorIds[`BlockB_${f}`] = res.insertId;
    }

    // Seed floors for CMC Tower 1 (14 floors)
    const cmcTower1Id = buildingIds[`${projectIds['CMC Heights']}_Tower 1`];
    for (let f = 1; f <= 14; f++) {
      const [res] = await connection.query(
        'INSERT INTO floors (building_id, floor_number, name, description) VALUES (?, ?, ?, ?)',
        [cmcTower1Id, f, `Floor ${f}`, `Level ${f} of CMC Tower 1`]
      );
      floorIds[`Tower1_${f}`] = res.insertId;
    }

    console.log('Seeding Units with Unit-Specific Pricing...');
    const unitsData = [
      // Block A - Floor 1
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_1'],
        unitNumber: 'A-101', bedrooms: 1, bathrooms: 1, area: 68.0, price: 4800000.00, status: 'AVAILABLE',
        desc: 'Cozy 1-bedroom apartment on the 1st floor with quiet courtyard view.',
        features: JSON.stringify(['Balcony', 'Open Kitchen', 'Built-in Wardrobe']),
        plan: '/images/floorplans/plan-1bed-68.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_1'],
        unitNumber: 'A-102', bedrooms: 2, bathrooms: 2, area: 102.0, price: 7200000.00, status: 'AVAILABLE',
        desc: 'Spacious 2-bedroom home featuring master en-suite and dual balconies.',
        features: JSON.stringify(['Master En-suite', 'Two Balconies', 'Storage Room']),
        plan: '/images/floorplans/plan-2bed-102.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_1'],
        unitNumber: 'A-103', bedrooms: 3, bathrooms: 2, area: 138.0, price: 9400000.00, status: 'SOLD',
        desc: '3-bedroom corner unit with abundant natural light and dedicated laundry space.',
        features: JSON.stringify(['Corner Unit', 'Laundry Room', 'Fitted Cabinets']),
        plan: '/images/floorplans/plan-3bed-138.jpg'
      },

      // Block A - Floor 2
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_2'],
        unitNumber: 'A-201', bedrooms: 1, bathrooms: 1, area: 70.0, price: 4950000.00, status: 'AVAILABLE',
        desc: 'Modern 1-bedroom flat with elevated greenery aspect.',
        features: JSON.stringify(['Balcony', 'Breakfast Bar', 'High Ceiling']),
        plan: '/images/floorplans/plan-1bed-68.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_2'],
        unitNumber: 'A-202', bedrooms: 2, bathrooms: 2, area: 105.0, price: 7400000.00, status: 'RESERVED',
        desc: 'Generously proportioned 2-bedroom with separate dining alcove.',
        features: JSON.stringify(['Dining Nook', 'Master Walk-in Closet', 'Balcony']),
        plan: '/images/floorplans/plan-2bed-102.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_2'],
        unitNumber: 'A-203', bedrooms: 3, bathrooms: 2, area: 140.0, price: 9650000.00, status: 'AVAILABLE',
        desc: '3-bedroom residence with sunrise orientation and premium flooring.',
        features: JSON.stringify(['Sunrise Orientation', 'Hardwood Finishes', 'Double Vanities']),
        plan: '/images/floorplans/plan-3bed-138.jpg'
      },

      // Block A - Floor 7
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_7'],
        unitNumber: 'A-701', bedrooms: 2, bathrooms: 2, area: 110.0, price: 7900000.00, status: 'RESERVED',
        desc: 'Mid-tower 2-bedroom residence with unobstructed city sunset view.',
        features: JSON.stringify(['Sunset View', 'Smart Thermostat', 'Granite Countertops']),
        plan: '/images/floorplans/plan-2bed-102.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_7'],
        unitNumber: 'A-702', bedrooms: 3, bathrooms: 2, area: 142.0, price: 10200000.00, status: 'RESERVED',
        desc: '3-bedroom corner suite on Floor 7 with panoramic city view.',
        features: JSON.stringify(['Corner View', 'Dual Balconies', 'Custom Millwork']),
        plan: '/images/floorplans/plan-3bed-138.jpg'
      },

      // Block A - Floor 8 (Signature Example from Master Prompt)
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_8'],
        unitNumber: 'A-801', bedrooms: 1, bathrooms: 1, area: 85.0, price: 5000000.00, status: 'AVAILABLE',
        desc: 'Large 1-bedroom executive suite on Floor 8 with open layout and designer bathroom.',
        features: JSON.stringify(['Floor 8 View', 'Spacious 85m²', 'Designer Bathroom', 'Large Balcony']),
        plan: '/images/floorplans/plan-1bed-85.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_8'],
        unitNumber: 'A-802', bedrooms: 2, bathrooms: 2, area: 110.0, price: 7000000.00, status: 'SOLD',
        desc: 'Floor 8 premium 2-bedroom with floor-to-ceiling glass windows. Sold to private investor.',
        features: JSON.stringify(['Floor 8 Elevation', 'Panoramic Glazing', 'En-suite Master']),
        plan: '/images/floorplans/plan-2bed-110.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_8'],
        unitNumber: 'A-803', bedrooms: 3, bathrooms: 2, area: 135.0, price: 9000000.00, status: 'AVAILABLE',
        desc: 'Signature 3-bedroom apartment on the 8th floor of Block A. Features high elevation views, expansive open-plan lounge, master bedroom with private balcony, and European fitted kitchen.',
        features: JSON.stringify(['Prime 8th Floor View', 'Master Suite with Balcony', 'Imported Kitchen Fixtures', 'Expansive 135m²']),
        plan: '/images/floorplans/plan-3bed-135.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_8'],
        unitNumber: 'A-804', bedrooms: 1, bathrooms: 1, area: 75.0, price: 5200000.00, status: 'RESERVED',
        desc: 'Quiet 1-bedroom apartment with morning sun orientation on Floor 8.',
        features: JSON.stringify(['Quiet Orientation', 'Morning Sun', 'Fitted Wardrobe']),
        plan: '/images/floorplans/plan-1bed-68.jpg'
      },

      // Block A - Floor 12 (Penthouse Level)
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_12'],
        unitNumber: 'A-1201', bedrooms: 3, bathrooms: 3, area: 195.0, price: 15500000.00, status: 'AVAILABLE',
        desc: 'Penthouse level 3-bedroom residence with private terrace and 270-degree panorama.',
        features: JSON.stringify(['Rooftop Terrace', 'Penthouse Elevation', 'Private Elevator Access', 'Jacuzzi Ready']),
        plan: '/images/floorplans/plan-penthouse-195.jpg'
      },
      {
        projectId: projectIds['Bole Residence'], buildingId: blockAId, floorId: floorIds['BlockA_12'],
        unitNumber: 'A-1202', bedrooms: 4, bathrooms: 4, area: 240.0, price: 19800000.00, status: 'SOLD',
        desc: 'Grand Penthouse occupying half of the 12th floor with double living rooms and sky terrace.',
        features: JSON.stringify(['Grand Penthouse', 'Double Living Room', 'Sky Terrace', 'Private Foyer']),
        plan: '/images/floorplans/plan-penthouse-240.jpg'
      },

      // CMC Heights - Tower 1 (Floors 1, 4, 8, 14)
      {
        projectId: projectIds['CMC Heights'], buildingId: cmcTower1Id, floorId: floorIds['Tower1_1'],
        unitNumber: 'T1-101', bedrooms: 2, bathrooms: 2, area: 95.0, price: 5200000.00, status: 'AVAILABLE',
        desc: 'Ground elevation 2-bedroom with direct garden patio access.',
        features: JSON.stringify(['Private Garden Access', 'Modern Tiles', 'Security Grilles']),
        plan: '/images/floorplans/plan-2bed-102.jpg'
      },
      {
        projectId: projectIds['CMC Heights'], buildingId: cmcTower1Id, floorId: floorIds['Tower1_4'],
        unitNumber: 'T1-401', bedrooms: 3, bathrooms: 2, area: 132.0, price: 7100000.00, status: 'RESERVED',
        desc: '4th floor family residence overlooking CMC central fountain and courtyard.',
        features: JSON.stringify(['Courtyard View', 'Dedicated Storage', 'Wide Living Room']),
        plan: '/images/floorplans/plan-3bed-135.jpg'
      },
      {
        projectId: projectIds['CMC Heights'], buildingId: cmcTower1Id, floorId: floorIds['Tower1_8'],
        unitNumber: 'T1-801', bedrooms: 3, bathrooms: 2, area: 140.0, price: 7800000.00, status: 'AVAILABLE',
        desc: 'High-floor 3-bedroom apartment with magnificent mountain backdrop view.',
        features: JSON.stringify(['Mountain View', 'Floor 8', 'Master En-suite', 'Spacious Balcony']),
        plan: '/images/floorplans/plan-3bed-135.jpg'
      },
      {
        projectId: projectIds['CMC Heights'], buildingId: cmcTower1Id, floorId: floorIds['Tower1_14'],
        unitNumber: 'T1-1401', bedrooms: 4, bathrooms: 3, area: 215.0, price: 13200000.00, status: 'AVAILABLE',
        desc: 'Top floor 14th level luxury penthouse with breathtaking panoramic vistas.',
        features: JSON.stringify(['Top Floor 14', 'Terrace Balcony', '4 Bedrooms', 'High Ceilings']),
        plan: '/images/floorplans/plan-penthouse-195.jpg'
      }
    ];

    const unitIds = {};
    for (const u of unitsData) {
      const [res] = await connection.query(
        `INSERT INTO units (project_id, building_id, floor_id, unit_number, property_type, bedrooms, bathrooms, area_sqm, price, currency, status, description, features, floor_plan_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.projectId, u.buildingId, u.floorId, u.unitNumber, 'APARTMENT', u.bedrooms, u.bathrooms, u.area, u.price, 'ETB', u.status, u.desc, u.features, u.plan]
      );
      unitIds[u.unitNumber] = res.insertId;

      // Seed realistic unit gallery images
      const images = [
        { url: '/images/units/living-room-modern.jpg', isPrimary: 1, caption: 'Spacious Living & Dining Area' },
        { url: '/images/units/bedroom-master.jpg', isPrimary: 0, caption: 'Master Bedroom with Balcony Access' },
        { url: '/images/units/kitchen-fitted.jpg', isPrimary: 0, caption: 'European Fitted Kitchen' },
        { url: '/images/units/bathroom-modern.jpg', isPrimary: 0, caption: 'Contemporary Bathroom Finishes' },
        { url: '/images/units/balcony-city-view.jpg', isPrimary: 0, caption: 'Panoramic City Balcony View' }
      ];
      for (let i = 0; i < images.length; i++) {
        await connection.query(
          'INSERT INTO unit_images (unit_id, image_url, is_primary, sort_order, caption) VALUES (?, ?, ?, ?, ?)',
          [res.insertId, images[i].url, images[i].isPrimary, i, images[i].caption]
        );
      }
    }

    console.log('Seeding Private Properties (Houses & Villas)...');
    const privateProperties = [
      {
        title: 'Luxury Diplomatic Villa in Old Airport',
        slug: 'luxury-diplomatic-villa-old-airport',
        type: 'LUXURY_VILLA',
        location: 'Old Airport, Near Golf Club, Addis Ababa',
        price: 38000000.00,
        bedrooms: 5,
        bathrooms: 4,
        buildingArea: 380.0,
        landArea: 520.0,
        floors: 2,
        parking: 3,
        hasGarden: 1,
        status: 'AVAILABLE',
        desc: 'Exquisite modern villa located in the prestigious Old Airport diplomatic quarter. Built on 520 m² of land with 380 m² built-up area across two floors. Features manicured landscaped gardens, spacious family salons, master retreat with walk-in closet and jacuzzi, external maid quarters, guardhouse, and advanced electric perimeter fence.',
        amenities: JSON.stringify(['Private Landscaped Garden', 'High Perimeter Electric Fence', 'Service Quarter with Kitchen', 'Guardhouse', 'Solar Water Heating', 'Three-Car Covered Parking']),
        plan: '/images/floorplans/villa-old-airport-plan.jpg',
        mainImage: '/images/properties/villa-old-airport-main.jpg'
      },
      {
        title: 'Modern Contemporary Villa in Bole Bulbula',
        slug: 'modern-contemporary-villa-bole-bulbula',
        type: 'VILLA',
        location: 'Bole Bulbula, Mariam Sefer, Addis Ababa',
        price: 24500000.00,
        bedrooms: 4,
        bathrooms: 3,
        buildingArea: 290.0,
        landArea: 360.0,
        floors: 2,
        parking: 2,
        hasGarden: 1,
        status: 'AVAILABLE',
        desc: 'Brand new architect-designed 4-bedroom villa featuring clean minimalist lines, high ceiling lounge, expansive windows, open-plan island kitchen, and private grass lawn.',
        amenities: JSON.stringify(['Lawn Garden', 'Balconies on all Bedrooms', 'Water Tank & Booster Pump', 'Contemporary Kitchen Island', 'Intercom System']),
        plan: '/images/floorplans/villa-bulbula-plan.jpg',
        mainImage: '/images/properties/villa-bulbula-main.jpg'
      },
      {
        title: 'Executive Townhouse in Sarbet',
        slug: 'executive-townhouse-sarbet',
        type: 'TOWNHOUSE',
        location: 'Sarbet, Behind Canadian Embassy, Addis Ababa',
        price: 17200000.00,
        bedrooms: 3,
        bathrooms: 3,
        buildingArea: 215.0,
        landArea: 180.0,
        floors: 3,
        parking: 2,
        hasGarden: 0,
        status: 'RESERVED',
        desc: 'Chic 3-level townhouse with private rooftop terrace overlooking Sarbet and Mekanisa hills. Located in a secure closed compound with 24-hour guard service.',
        amenities: JSON.stringify(['Rooftop Sunset Terrace', 'Gated Compound', 'Secure Double Garage', 'European Bathrooms']),
        plan: '/images/floorplans/townhouse-sarbet-plan.jpg',
        mainImage: '/images/properties/townhouse-sarbet-main.jpg'
      },
      {
        title: 'Grand Hillside Estate in Summit',
        slug: 'grand-hillside-estate-summit',
        type: 'LUXURY_VILLA',
        location: 'Summit, Gated Hillside, Addis Ababa',
        price: 45000000.00,
        bedrooms: 6,
        bathrooms: 5,
        buildingArea: 480.0,
        landArea: 650.0,
        floors: 3,
        parking: 4,
        hasGarden: 1,
        status: 'SOLD',
        desc: 'Masterpiece 6-bedroom hillside villa with 650 m² grounds. Includes infinity edge view balcony, steam and sauna suites, chef kitchen, and private driveway.',
        amenities: JSON.stringify(['650m² Land Estate', 'Steam & Sauna Room', 'Wine Cellar / Store', '4-Car Driveway', 'CCTV Automation']),
        plan: '/images/floorplans/villa-summit-plan.jpg',
        mainImage: '/images/properties/estate-summit-main.jpg'
      }
    ];

    const propIds = {};
    for (const p of privateProperties) {
      const [res] = await connection.query(
        `INSERT INTO private_properties (title, slug, property_type, location, price, currency, bedrooms, bathrooms, building_area_sqm, land_area_sqm, floors, parking_spaces, has_garden, amenities, floor_plan_url, status, description, main_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.title, p.slug, p.type, p.location, p.price, 'ETB', p.bedrooms, p.bathrooms, p.buildingArea, p.landArea, p.floors, p.parking, p.hasGarden, p.amenities, p.plan, p.status, p.desc, p.mainImage]
      );
      propIds[p.slug] = res.insertId;

      // Seed gallery images
      const images = [
        { url: '/images/properties/villa-exterior.jpg', isPrimary: 1 },
        { url: '/images/properties/villa-living.jpg', isPrimary: 0 },
        { url: '/images/properties/villa-kitchen.jpg', isPrimary: 0 },
        { url: '/images/properties/villa-garden.jpg', isPrimary: 0 }
      ];
      for (let i = 0; i < images.length; i++) {
        await connection.query(
          'INSERT INTO private_property_images (property_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)',
          [res.insertId, images[i].url, images[i].isPrimary, i]
        );
      }
    }

    console.log('Seeding Customer Favorites...');
    const customer1Id = userIds['customer1@gmail.com'];
    const customer2Id = userIds['customer2@gmail.com'];

    // Customer 1 saved Unit A-803 and Old Airport Villa
    await connection.query('INSERT INTO favorites (user_id, unit_id) VALUES (?, ?)', [customer1Id, unitIds['A-803']]);
    await connection.query('INSERT INTO favorites (user_id, private_property_id) VALUES (?, ?)', [customer1Id, propIds['luxury-diplomatic-villa-old-airport']]);

    // Customer 2 saved Unit A-102 and Unit T1-801
    await connection.query('INSERT INTO favorites (user_id, unit_id) VALUES (?, ?)', [customer2Id, unitIds['A-102']]);
    await connection.query('INSERT INTO favorites (user_id, unit_id) VALUES (?, ?)', [customer2Id, unitIds['T1-801']]);

    console.log('Seeding Inquiries & Price Snapshots...');
    const agent1Id = userIds['agent1@realestate.com'];
    const agent2Id = userIds['agent2@realestate.com'];

    // Inquiry 1: Unit A-803
    const [inq1] = await connection.query(
      `INSERT INTO inquiries (customer_id, unit_id, customer_name, customer_email, customer_phone, message, price_snapshot, currency_snapshot, property_summary_snapshot, status, assigned_agent_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer1Id,
        unitIds['A-803'],
        'Dawit Kebede',
        'customer1@gmail.com',
        '+251 922 111 222',
        'Hello, I am interested in unit A-803 on Floor 8 of Bole Residence. Can you provide the construction milestone delivery schedule and payment structure?',
        9000000.00,
        'ETB',
        'Bole Residence - Block A - Floor 8 - Unit A-803 (3 Bedroom)',
        'FOLLOW_UP',
        agent1Id
      ]
    );

    // Inquiry note for inquiry 1
    await connection.query(
      'INSERT INTO inquiry_notes (inquiry_id, user_id, note) VALUES (?, ?, ?)',
      [inq1.insertId, agent1Id, 'Customer visited our sales gallery on Saturday. Requested a 3-stage installment plan breakdown. Waiting for developer finance approval.']
    );

    // Inquiry 2: Luxury Diplomatic Villa
    const [inq2] = await connection.query(
      `INSERT INTO inquiries (customer_id, private_property_id, customer_name, customer_email, customer_phone, message, price_snapshot, currency_snapshot, property_summary_snapshot, status, assigned_agent_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer2Id,
        propIds['luxury-diplomatic-villa-old-airport'],
        'Sara Mengistu',
        'customer2@gmail.com',
        '+251 933 444 555',
        'Inquiring regarding site viewing for the Luxury Diplomatic Villa in Old Airport. We are relocating back to Addis Ababa next month.',
        38000000.00,
        'ETB',
        'Luxury Diplomatic Villa in Old Airport (5 Bedroom, 520m²)',
        'CONTACTED',
        agent2Id
      ]
    );

    await connection.query(
      'INSERT INTO inquiry_notes (inquiry_id, user_id, note) VALUES (?, ?, ?)',
      [inq2.insertId, agent2Id, 'Spoke with client on WhatsApp. Scheduled on-site property tour for Tuesday 10:00 AM with her representative.']
    );

    // Inquiry 3: Unit A-102 (New, unassigned)
    await connection.query(
      `INSERT INTO inquiries (customer_id, unit_id, customer_name, customer_email, customer_phone, message, price_snapshot, currency_snapshot, property_summary_snapshot, status, assigned_agent_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer1Id,
        unitIds['A-102'],
        'Dawit Kebede',
        'customer1@gmail.com',
        '+251 922 111 222',
        'Is unit A-102 still available for purchase with cash discount?',
        7200000.00,
        'ETB',
        'Bole Residence - Block A - Floor 1 - Unit A-102 (2 Bedroom)',
        'NEW',
        null
      ]
    );

    console.log('Seeding Activity Logs...');
    const adminId = userIds['admin@realestate.com'];
    const managerId = userIds['manager@realestate.com'];

    await connection.query(
      'INSERT INTO activity_logs (user_id, user_name, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [adminId, 'Super Administrator', 'INITIALIZE_SYSTEM', 'SYSTEM', 1, JSON.stringify({ message: 'System initialized with default settings and seed inventory.' })]
    );
    await connection.query(
      'INSERT INTO activity_logs (user_id, user_name, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [managerId, 'Yonas Alemu (Property Manager)', 'UNIT_STATUS_CHANGED', 'UNIT', unitIds['A-802'], JSON.stringify({ unit_number: 'A-802', old_status: 'AVAILABLE', new_status: 'SOLD', price: 7000000.00 })]
    );
    await connection.query(
      'INSERT INTO activity_logs (user_id, user_name, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [agent1Id, 'Abebe Tadesse (Senior Agent)', 'INQUIRY_STATUS_UPDATED', 'INQUIRY', inq1.insertId, JSON.stringify({ status: 'FOLLOW_UP', note: 'Customer requested 3-stage installment breakdown.' })]
    );

    console.log('✅ Database seeded successfully with realistic data!');
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seedDatabase();
