const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seedOperationalData() {
  console.log('================================================================');
  console.log('    VIKINGS GRILL ERP — COMPREHENSIVE OPERATIONAL DATA SEEDER');
  console.log('    Roxas, Oriental Mindoro (Bar · Billiards · KTV)');
  console.log('================================================================\n');

  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'vikings_erp',
    port: 3306,
  });

  try {
    const passwordHash = await bcrypt.hash('password123', 10);

    // ─────────────────────────────────────────────────────────────
    // 1. CUSTOMERS & STAFF USER ACCOUNTS
    // ─────────────────────────────────────────────────────────────
    console.log('[1/10] Seeding user accounts & customer profiles...');
    const usersData = [
      ['Michelle Saet (Owner)', 'owner@vikingsgrill.example', '09171112233', passwordHash, 'Owner'],
      ['Operations Manager', 'manager@vikingsgrill.example', '09172223344', passwordHash, 'Manager'],
      ['Lead Cashier', 'cashier@vikingsgrill.example', '09173334455', passwordHash, 'cashier'],
      ['Kitchen Lead', 'kitchen@vikingsgrill.example', '09174445566', passwordHash, 'kitchen_staff'],
      ['HR Specialist', 'hr@vikingsgrill.example', '09175556677', passwordHash, 'hr_staff'],
      ['Accountant', 'accounting@vikingsgrill.example', '09176667788', passwordHash, 'accounting_staff'],
      ['Juan Dela Cruz', 'juan@example.ph', '09181234567', passwordHash, 'customer'],
      ['Maria Clara', 'maria@example.ph', '09179876543', passwordHash, 'customer'],
      ['Carlos Mendoza', 'carlos@example.ph', '09205551234', passwordHash, 'customer'],
      ['Ana Santos', 'ana@example.ph', '09228889900', passwordHash, 'customer'],
      ['Front Desk & Reservation Staff', 'reservation@vikingsgrill.example', '09178889911', passwordHash, 'reservation_staff'],
    ];

    for (const [name, email, phone, hash, role] of usersData) {
      await db.query(
        `INSERT INTO users (name, email, phone, password_hash, role)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), phone=VALUES(phone), password_hash=VALUES(password_hash), role=VALUES(role)`,
        [name, email, phone, hash, role]
      );
    }

    // Retrieve user IDs
    const [userRows] = await db.query('SELECT id, email FROM users');
    const userMap = {};
    for (const u of userRows) userMap[u.email] = u.id;

    // Customer Profiles with Loyalty Points & Dining Preferences
    const profiles = [
      [userMap['juan@example.ph'], '09181234567', 'Bagumbayan, Roxas, Oriental Mindoro', 150, 'Prefers table near window in Main Dining (Table T-01). Birthday in November. Likes extra inasal marinade.'],
      [userMap['maria@example.ph'], '09179876543', 'San Aquilino, Roxas, Oriental Mindoro', 220, 'Prefers VIP KTV room (KTV-01). Family dining with children. Needs high chair and non-smoking area.'],
      [userMap['carlos@example.ph'], '09205551234', 'Dangay Port Area, Roxas, Oriental Mindoro', 85, 'Billiards enthusiast. Prefers Table BIL-01. Orders cold draft beers & crispy bar chow.'],
      [userMap['ana@example.ph'], '09228889900', 'Poblacion, Roxas, Oriental Mindoro', 110, 'Regular weekend customer. Prefers Patio Al Fresco outdoor breeze. Allergic to shrimp paste.'],
    ];

    for (const [uid, phone, addr, pts, prefs] of profiles) {
      if (uid) {
        await db.query(
          `INSERT INTO customer_profiles (user_id, phone, address, loyalty_points, preferences)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE phone=VALUES(phone), address=VALUES(address), loyalty_points=VALUES(loyalty_points), preferences=VALUES(preferences)`,
          [uid, phone, addr, pts, prefs]
        );
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 2. VENUE FLOOR MAP & TABLES
    // ─────────────────────────────────────────────────────────────
    console.log('[2/10] Seeding venue tables, billiards hall & KTV rooms...');
    const tablesData = [
      ['T-01', 4, 'main', 'available'],
      ['T-02', 4, 'main', 'occupied'],
      ['T-03', 2, 'main', 'available'],
      ['T-04', 6, 'main', 'reserved'],
      ['T-05', 8, 'main', 'available'],
      ['B-01', 2, 'bar', 'available'],
      ['B-02', 2, 'bar', 'available'],
      ['B-03', 4, 'bar', 'available'],
      ['BIL-01', 8, 'billiards', 'available'],
      ['BIL-02', 8, 'billiards', 'occupied'],
      ['KTV-01', 10, 'ktv', 'reserved'],
      ['KTV-02', 12, 'ktv', 'available'],
      ['KTV-03', 8, 'ktv', 'available'],
      ['TAKEOUT-01', 1, 'main', 'available'],
    ];

    for (const [tblNum, cap, area, stat] of tablesData) {
      await db.query(
        `INSERT INTO restaurant_tables (table_number, capacity, area, status)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE capacity=VALUES(capacity), area=VALUES(area), status=VALUES(status)`,
        [tblNum, cap, area, stat]
      );
    }

    const [tableRows] = await db.query('SELECT id, table_number FROM restaurant_tables');
    const tableMap = {};
    for (const t of tableRows) tableMap[t.table_number] = t.id;

    // ─────────────────────────────────────────────────────────────
    // 3. MENU ITEMS & SERVICES FOR DIGITAL ORDERING
    // ─────────────────────────────────────────────────────────────
    console.log('[3/10] Seeding food, drinks, and entertainment packages in digital menu...');
    const menuSeed = [
      [1, 'Grilled Pork Belly', 'Juicy marinated pork belly grilled over charcoal with native dip.', 'Grill', 289.00, 1],
      [2, 'Chicken Inasal', 'Bacolod-style charbroiled chicken thigh with garlic annatto oil.', 'Grill', 249.00, 1],
      [3, 'Beef Kare-Kare', 'Tender beef shank & tripe in rich peanut sauce with vegetables and bagoong.', 'Main course', 325.00, 1],
      [4, 'Garlic Rice', 'Fragrant sinangag rice with golden fried garlic chips.', 'Sides', 65.00, 1],
      [5, 'Sinigang na Baboy', 'Classic sour tamarind broth with pork ribs, kangkong, and radish.', 'Main course', 299.00, 1],
      [6, 'Special Halo-Halo', 'Crushed ice dessert with ube halaya, leche flan, sago, and pinipig.', 'Dessert', 145.00, 1],
      [7, 'Iced Tea Pitcher', 'Signature house-brewed iced tea pitcher (serves 3-4 pax).', 'Drinks', 120.00, 1],
      [8, 'Lechon Kawali', 'Crispy deep-fried pork belly chunks served with spiced liver sauce.', 'Grill', 315.00, 1],
      [9, 'Sizzling Pork Sisig', 'Kapampangan-style chopped pork with onions, chili, and egg on a sizzling plate.', 'Grill', 260.00, 1],
      [10, 'Grilled Tuna Panga', 'Marinated yellowfin tuna jaw glazed in sweet-savory BBQ sauce.', 'Grill', 340.00, 1],
      [11, 'Crispy Pata (Family Size)', 'Deep-fried pork knuckle with ultra-crispy skin and tender juicy meat.', 'Main course', 650.00, 1],
      [12, 'San Miguel Pale Pilsen Bucket (6 bottles)', 'Ice-cold classic San Miguel Pale Pilsen beer bucket.', 'Drinks', 390.00, 1],
      [13, 'Red Horse Beer 500ml', 'Extra strong ice-cold beer.', 'Drinks', 95.00, 1],
      [14, 'Leche Flan', 'Velvety smooth caramel custard with golden syrup.', 'Dessert', 95.00, 1],
      [15, 'Plain Steamed Rice', 'Cup of fragrant steamed Jasmine rice.', 'Sides', 40.00, 1],
      [16, 'VIP KTV 1-Hour Session Package', '1 hour private air-conditioned KTV suite with audio system & microphones.', 'KTV & Billiards', 500.00, 1],
      [17, 'Billiards Hall 1-Hour Rental', '1 hour tournament standard billiard table with cues, chalk, and balls.', 'KTV & Billiards', 150.00, 1],
      [18, 'Vikings Barkada Combo Platter', 'Loaded platter: Sisig, Inasal Wings, Crispy Calamari, and Fries.', 'Grill', 799.00, 1],
    ];

    for (const [id, name, desc, cat, price, isAvail] of menuSeed) {
      await db.query(
        `INSERT INTO menu_items (id, name, description, category, price, is_available)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), category=VALUES(category), price=VALUES(price), is_available=VALUES(is_available)`,
        [id, name, desc, cat, price, isAvail]
      );
    }

    // ─────────────────────────────────────────────────────────────
    // 4. RESERVATIONS (Table bookings, KTV parties, Queued walk-ins)
    // ─────────────────────────────────────────────────────────────
    console.log('[4/10] Seeding reservations with guest counts & table preferences...');
    const juanId = userMap['juan@example.ph'];
    const mariaId = userMap['maria@example.ph'];
    const carlosId = userMap['carlos@example.ph'];
    const anaId = userMap['ana@example.ph'];

    // Clear old dependent operational records
    await db.query('DELETE FROM queue_entries');
    await db.query('DELETE FROM seating');
    await db.query('DELETE FROM reservations');

    const reservationsData = [
      // Res 1: Juan Dela Cruz (Confirmed Table T-01 Tonight)
      [juanId, '2026-11-23', '18:30:00', 4, 'main', tableMap['T-01'], 'approved', 'Birthday celebration dinner. Requested window view and extra napkins.'],
      // Res 2: Juan Dela Cruz (Upcoming VIP Room KTV-01 This Weekend)
      [juanId, '2026-11-28', '20:00:00', 10, 'ktv', tableMap['KTV-01'], 'approved', 'Vikings Barkada weekend gathering with KTV suite and beer bucket.'],
      // Res 3: Maria Clara (Reserved VIP Room KTV-02)
      [mariaId, '2026-11-23', '19:30:00', 8, 'ktv', tableMap['KTV-02'], 'approved', 'Family reunion VIP KTV package. Pre-set 4 microphones and kids party songs.'],
      // Res 4: Carlos Mendoza (Waiting in Queue for Billiards Table)
      [carlosId, '2026-11-23', '19:00:00', 4, 'billiards', null, 'queued', 'Waiting for next open tournament billiard table (BIL-01).'],
      // Res 5: Ana Santos (Waiting in Queue for Main Dining)
      [anaId, '2026-11-23', '19:15:00', 3, 'main', null, 'queued', 'Family dinner with toddler. Requesting high chair and table near play area.'],
      // Res 6: Active Seated Group for Juan on Table T-01
      [juanId, '2026-11-23', '18:00:00', 4, 'main', tableMap['T-01'], 'seated', 'Customer arrived and seated on Table T-01.'],
      // Res 7: Past Completed Reservation
      [carlosId, '2026-11-22', '17:30:00', 2, 'bar', tableMap['B-01'], 'completed', 'Happy hour drinks & appetizers.'],
    ];

    const reservationIds = [];
    for (const r of reservationsData) {
      const [resResult] = await db.query(
        `INSERT INTO reservations (customer_id, reservation_date, reservation_time, guests, table_preference, table_id, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        r
      );
      reservationIds.push(resResult.insertId);
    }

    // ─────────────────────────────────────────────────────────────
    // 5. LIVE QUEUE ENTRIES (Tokens Q-101, Q-102, Q-103)
    // ─────────────────────────────────────────────────────────────
    console.log('[5/10] Seeding live customer waiting queue entries...');
    // Ticket 101: Juan Dela Cruz (Called — ready to proceed to host / table!)
    await db.query(
      `INSERT INTO queue_entries (reservation_id, queue_number, position, status)
       VALUES (?, ?, ?, ?)`,
      [reservationIds[0], 101, 1, 'called']
    );

    // Ticket 102: Carlos Mendoza (Waiting — Billiards Hall)
    await db.query(
      `INSERT INTO queue_entries (reservation_id, queue_number, position, status)
       VALUES (?, ?, ?, ?)`,
      [reservationIds[3], 102, 2, 'waiting']
    );

    // Ticket 103: Ana Santos (Waiting — Main Dining)
    await db.query(
      `INSERT INTO queue_entries (reservation_id, queue_number, position, status)
       VALUES (?, ?, ?, ?)`,
      [reservationIds[4], 103, 3, 'waiting']
    );

    // ─────────────────────────────────────────────────────────────
    // 6. SEATING RECORDS (Active seated tables T-01 & BIL-02)
    // ─────────────────────────────────────────────────────────────
    console.log('[6/10] Seeding active table seating records...');
    await db.query(
      `INSERT INTO seating (reservation_id, table_id, status)
       VALUES (?, ?, ?)`,
      [reservationIds[5], tableMap['T-01'], 'seated']
    );
    await db.query(
      `INSERT INTO seating (reservation_id, table_id, status)
       VALUES (?, ?, ?)`,
      [reservationIds[3], tableMap['BIL-02'], 'seated']
    );

    // ─────────────────────────────────────────────────────────────
    // 7. LIVE KITCHEN ORDERS (Pending, Preparing, Ready, Completed)
    // ─────────────────────────────────────────────────────────────
    console.log('[7/10] Seeding active kitchen tickets across cooking stages...');
    await db.query('DELETE FROM order_items');
    await db.query('DELETE FROM orders');

    // Order 1: Juan Dela Cruz on Table T-01 (Preparing on KDS)
    const [ord1] = await db.query(
      `INSERT INTO orders (customer_id, order_type, table_number, status, subtotal, total, notes)
       VALUES (?, 'Dine-in', 'Table T-01', 'preparing', 390.00, 390.00, 'Beef Kare-Kare and Garlic Rice. Less spicy, extra bagoong.')`,
      [juanId]
    );
    await db.query(
      `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES
       (?, 3, 1, 325.00, 325.00),
       (?, 4, 1, 65.00, 65.00)`,
      [ord1.insertId, ord1.insertId]
    );

    // Order 2: Maria Clara on KTV-01 (Pending on KDS)
    const [ord2] = await db.query(
      `INSERT INTO orders (customer_id, order_type, table_number, status, subtotal, total, notes)
       VALUES (?, 'Dine-in', 'KTV-01', 'pending', 1316.00, 1316.00, 'VIP KTV Party. Serve drinks immediately, followed by grilled platters.')`,
      [mariaId]
    );
    await db.query(
      `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES
       (?, 1, 2, 289.00, 578.00),
       (?, 2, 2, 249.00, 498.00),
       (?, 7, 2, 120.00, 240.00)`,
      [ord2.insertId, ord2.insertId, ord2.insertId]
    );

    // Order 3: Carlos Mendoza on BIL-02 (Ready on KDS)
    const [ord3] = await db.query(
      `INSERT INTO orders (customer_id, order_type, table_number, status, subtotal, total, notes)
       VALUES (?, 'Dine-in', 'Billiards BIL-02', 'ready', 809.00, 809.00, 'Billiards tournament snacks. Deliver to billiard station 2.')`,
      [carlosId]
    );
    await db.query(
      `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES
       (?, 8, 1, 315.00, 315.00),
       (?, 5, 1, 299.00, 299.00),
       (?, 4, 3, 65.00, 195.00)`,
      [ord3.insertId, ord3.insertId, ord3.insertId]
    );

    // Order 4: Bar Counter (Completed)
    const [ord4] = await db.query(
      `INSERT INTO orders (customer_id, order_type, table_number, status, subtotal, total, notes)
       VALUES (?, 'Dine-in', 'Bar B-01', 'completed', 650.00, 650.00, 'Sizzling Sisig and Pale Pilsen beer bucket.')`,
      [carlosId]
    );
    await db.query(
      `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES
       (?, 9, 1, 260.00, 260.00),
       (?, 12, 1, 390.00, 390.00)`,
      [ord4.insertId, ord4.insertId]
    );

    // ─────────────────────────────────────────────────────────────
    // 8. COMPLETED POS SALES RECEIPTS & GL ACCOUNTING
    // ─────────────────────────────────────────────────────────────
    console.log('[8/10] Seeding cashier sales receipts, payments (Cash, GCash) & accounting entries...');
    await db.query('DELETE FROM payments');
    await db.query('DELETE FROM sale_items');
    await db.query('DELETE FROM sales');

    const salesSeed = [
      {
        receipt: 'RCP-20261122-0001',
        type: 'Dine-in',
        subtotal: 1111.61,
        tax: 133.39,
        total: 1245.00,
        method: 'Cash',
        tendered: 1500.00,
        items: [
          [8, 'Lechon Kawali', 2, 315.00, 630.00],
          [4, 'Garlic Rice', 3, 65.00, 195.00],
          [7, 'Iced Tea Pitcher', 3, 120.00, 360.00],
          [6, 'Special Halo-Halo', 1, 60.00, 60.00],
        ],
      },
      {
        receipt: 'RCP-20261122-0002',
        type: 'Dine-in',
        subtotal: 1316.96,
        tax: 158.04,
        total: 1475.00,
        method: 'GCash',
        tendered: 1475.00,
        items: [
          [3, 'Beef Kare-Kare', 2, 325.00, 650.00],
          [1, 'Grilled Pork Belly', 2, 289.00, 578.00],
          [4, 'Garlic Rice', 3, 65.00, 195.00],
          [13, 'Red Horse Beer 500ml', 1, 52.00, 52.00],
        ],
      },
      {
        receipt: 'RCP-20261122-0003',
        type: 'Dine-in',
        subtotal: 1464.29,
        tax: 175.71,
        total: 1640.00,
        method: 'Maya',
        tendered: 1640.00,
        items: [
          [11, 'Crispy Pata (Family Size)', 1, 650.00, 650.00],
          [5, 'Sinigang na Baboy', 2, 299.00, 598.00],
          [7, 'Iced Tea Pitcher', 2, 120.00, 240.00],
          [14, 'Leche Flan', 1, 95.00, 95.00],
          [4, 'Garlic Rice', 1, 57.00, 57.00],
        ],
      },
      {
        receipt: 'RCP-20261122-0004',
        type: 'Takeout',
        subtotal: 797.32,
        tax: 95.68,
        total: 893.00,
        method: 'Cash',
        tendered: 1000.00,
        items: [
          [2, 'Chicken Inasal', 2, 249.00, 498.00],
          [9, 'Sizzling Pork Sisig', 1, 260.00, 260.00],
          [4, 'Garlic Rice', 2, 65.00, 130.00],
          [15, 'Plain Steamed Rice', 1, 5.00, 5.00],
        ],
      },
    ];

    for (const s of salesSeed) {
      const [saleRes] = await db.query(
        `INSERT INTO sales (receipt_no, order_type, subtotal, tax_amount, total_amount, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'Completed', NOW() - INTERVAL FLOOR(RAND() * 24) HOUR)`,
        [s.receipt, s.type, s.subtotal, s.tax, s.total]
      );
      const saleId = saleRes.insertId;

      for (const it of s.items) {
        await db.query(
          `INSERT INTO sale_items (sale_id, menu_item_id, item_name, quantity, unit_price, line_total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [saleId, it[0], it[1], it[2], it[3], it[4]]
        );
      }

      await db.query(
        `INSERT INTO payments (sale_id, method, amount, amount_tendered, created_at)
         VALUES (?, ?, ?, ?, NOW() - INTERVAL FLOOR(RAND() * 24) HOUR)`,
        [saleId, s.method, s.total, s.tendered]
      );
    }

    // ─────────────────────────────────────────────────────────────
    // 9. CUSTOMER REVIEWS & FEEDBACK
    // ─────────────────────────────────────────────────────────────
    console.log('[9/10] Seeding 1–5 star reviews across venue services...');
    await db.query('DELETE FROM feedback');

    const feedbackData = [
      [juanId, 'Juan Dela Cruz', 'Food and Beverage', 5, 'The Chicken Inasal and Beef Kare-Kare were exceptionally delicious! Best grill in Roxas, Oriental Mindoro.', 'positive', 'reviewed'],
      [mariaId, 'Maria Clara', 'KTV', 5, 'VIP KTV Room is top notch! High quality audio microphones, clear sound system, and delicious platters. Perfect family celebration.', 'positive', 'reviewed'],
      [carlosId, 'Carlos Mendoza', 'Billiards', 4, 'Billiard tables and cues are well maintained. Cold draft beers arrived fast. Great place to hang out after work.', 'positive', 'reviewed'],
      [anaId, 'Ana Santos', 'Food and Beverage', 4, 'Very accommodating staff who provided a high chair immediately for our baby. Garlic rice is aromatic and delicious!', 'positive', 'reviewed'],
      [juanId, 'Juan Dela Cruz', 'Reservation', 5, 'Online reservation was hassle-free and our table Table T-01 was pre-set right on time. Highly recommended!', 'positive', 'reviewed'],
      [carlosId, 'Carlos Mendoza', 'Customer Service', 4, 'Cashier and waitstaff were friendly and accepted GCash smoothly at the counter.', 'positive', 'reviewed'],
    ];

    for (const f of feedbackData) {
      await db.query(
        `INSERT INTO feedback (user_id, customer_name, service, rating, comment, sentiment, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        f
      );
    }

    // ─────────────────────────────────────────────────────────────
    // 10. PROCUREMENT & SUPPLIER PURCHASE ORDERS
    // ─────────────────────────────────────────────────────────────
    console.log('[10/10] Seeding stock procurement purchase orders...');
    await db.query('DELETE FROM purchase_order_items');
    await db.query('DELETE FROM purchase_orders');

    const [po1] = await db.query(
      `INSERT INTO purchase_orders (order_no, supplier_id, order_date, status, received_at)
       VALUES ('PO-2026-001', 1, CURDATE() - INTERVAL 2 DAY, 'Received', NOW() - INTERVAL 1 DAY)`
    );
    await db.query(
      `INSERT INTO purchase_order_items (purchase_order_id, inventory_item_id, quantity, unit_cost) VALUES
       (?, 1, 25.000, 285.00),
       (?, 2, 20.000, 195.00)`,
      [po1.insertId, po1.insertId]
    );

    const [po2] = await db.query(
      `INSERT INTO purchase_orders (order_no, supplier_id, order_date, status, received_at)
       VALUES ('PO-2026-002', 2, CURDATE() - INTERVAL 1 DAY, 'Received', NOW() - INTERVAL 12 HOUR)`
    );
    await db.query(
      `INSERT INTO purchase_order_items (purchase_order_id, inventory_item_id, quantity, unit_cost) VALUES
       (?, 3, 50.000, 58.00)`,
      [po2.insertId]
    );

    const [po3] = await db.query(
      `INSERT INTO purchase_orders (order_no, supplier_id, order_date, status)
       VALUES ('PO-2026-003', 1, CURDATE(), 'Pending')`
    );
    await db.query(
      `INSERT INTO purchase_order_items (purchase_order_id, inventory_item_id, quantity, unit_cost) VALUES
       (?, 2, 15.000, 195.00)`,
      [po3.insertId]
    );

    // ─────────────────────────────────────────────────────────────
    // 11. EMPLOYEE PAYROLL RUNS & STATS
    // ─────────────────────────────────────────────────────────────
    console.log('[11/11] Seeding employee payroll records...');
    await db.query('DELETE FROM payroll');

    const payrollSeed = [
      // Carlos Reyes (Head Chef)
      [2, 'November 1-15, 2026', '2026-11-01', '2026-11-15', 16000.00, 1500.00, 1000.00, 18500.00, 750.00, 450.00, 100.00, 950.00, 2250.00, 16250.00, 'paid', '2026-11-15'],
      // Ana Mendoza (Lead Cashier)
      [3, 'November 1-15, 2026', '2026-11-01', '2026-11-15', 11000.00, 800.00, 500.00, 12300.00, 550.00, 350.00, 100.00, 450.00, 1450.00, 10850.00, 'paid', '2026-11-15'],
      // Mark Bautista (Grill Master)
      [4, 'November 1-15, 2026', '2026-11-01', '2026-11-15', 12000.00, 1200.00, 500.00, 13700.00, 600.00, 400.00, 100.00, 550.00, 1650.00, 12050.00, 'approved', '2026-11-15'],
      // Sarah Lim (Finance Officer)
      [5, 'November 1-15, 2026', '2026-11-01', '2026-11-15', 15000.00, 0.00, 1000.00, 16000.00, 700.00, 400.00, 100.00, 800.00, 2000.00, 14000.00, 'pending', '2026-11-15'],
    ];

    for (const p of payrollSeed) {
      await db.query(
        `INSERT INTO payroll
           (employee_id, period, period_start, period_end, basic_pay, overtime, allowances, gross_pay, sss, philhealth, pagibig, tax, deductions, net_pay, status, processed_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }

    console.log('\n================================================================');
    console.log('       ALL OPERATIONAL DATA SEEDED SUCCESSFULLY!');
    console.log('================================================================');
    console.log('Summary of Seeded Data:');
    console.log('  • Users & Profiles:  Staff accounts + 4 customer profiles with loyalty points');
    console.log('  • Restaurant Tables: 14 venue tables across Main Dining, Bar, Billiards & KTV');
    console.log('  • Digital Menu:      18 food, drink & entertainment products (all available)');
    console.log('  • Reservations:      7 realistic bookings (approved, queued, seated, completed)');
    console.log('  • Live Queue:        Queue tokens Q-101 (Called for Juan!), Q-102 & Q-103');
    console.log('  • Table Seating:     Live seated tables T-01 (Juan) and BIL-02 (Carlos)');
    console.log('  • Kitchen Orders:    Active tickets across Pending, Preparing, Ready & Served');
    console.log('  • POS Sales Receipts: 4 receipts (₱5,253.00 gross) via Cash, GCash & Maya');
    console.log('  • Customer Feedback: 6 reviews across Dining, KTV, Billiards, Service (4.5★ avg)');
    console.log('  • Purchase Orders:   3 POs for Mindoro Fresh Meats & Roxas Grain Trading\n');
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await db.end();
  }
}

seedOperationalData();
