import { config } from 'dotenv';
config({ path: '.env.local' });

import bcrypt from 'bcryptjs';
import { db } from './index';
import { staffUsers, orders, activityLogs, appSettings } from './schema';

async function seed() {
  console.log('Seeding KlinRug Neon PostgreSQL database...');

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const riderPasswordHash = await bcrypt.hash('rider123', 10);

  // 1. Seed Admin & Field Riders/Operators
  await db
    .insert(staffUsers)
    .values([
      {
        id: 'ADMIN-01',
        name: 'Grace Njeri (Owner)',
        phone: '+254 700 100 200',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
        zone: 'Nairobi HQ',
        status: 'Available',
      },
      {
        id: 'R-01',
        name: 'David Kamau',
        phone: '+254 722 410 892',
        passwordHash: riderPasswordHash,
        role: 'OPERATOR',
        zone: 'Westlands / Parklands',
        status: 'On Route',
      },
      {
        id: 'R-02',
        name: 'Brian Ochieng',
        phone: '+254 714 883 210',
        passwordHash: riderPasswordHash,
        role: 'OPERATOR',
        zone: 'Kilimani / Kileleshwa',
        status: 'On Route',
      },
      {
        id: 'R-03',
        name: 'Samuel Mutua',
        phone: '+254 701 559 304',
        passwordHash: riderPasswordHash,
        role: 'OPERATOR',
        zone: 'South B / South C / Lang’ata',
        status: 'Available',
      },
    ])
    .onConflictDoNothing();

  // 2. Seed Default Rate Setting
  await db
    .insert(appSettings)
    .values({ key: 'current_rate_per_kg', value: '250' })
    .onConflictDoNothing();

  // 3. Seed Realistic Kenyan Demo Orders
  await db
    .insert(orders)
    .values([
      {
        id: 'KR-1042',
        clientName: 'Wanjiku Mwangi',
        clientPhone: '+254 712 345 678',
        location: 'Kilimani, Argwings Kodhek Rd',
        landmark: 'Oakwood Apartments, Block B, 3rd Flr',
        carpetCount: 2,
        pickupWindow: 'Today, 10:00 AM - 12:00 PM',
        status: 'payment_due',
        ratePerKg: 250,
        weightKg: 6.5,
        totalAmount: 1625,
        estimatedDelivery: 'Today, 5:30 PM',
        assignedRiderId: 'R-02',
      },
      {
        id: 'KR-1043',
        clientName: 'Kevin Otieno',
        clientPhone: '+254 720 981 443',
        location: 'Westlands, Waiyaki Way',
        landmark: 'Next to Sarit Centre, Gate 2',
        carpetCount: 1,
        pickupWindow: 'Today, 12:00 PM - 2:00 PM',
        status: 'awaiting_weigh_in',
        ratePerKg: 250,
        assignedRiderId: 'R-01',
      },
      {
        id: 'KR-1044',
        clientName: 'Amina Hassan',
        clientPhone: '+254 733 612 009',
        location: 'Kileleshwa, Oloitoktok Rd',
        landmark: 'Greenview Court, House 14',
        carpetCount: 3,
        pickupWindow: 'Today, 11:00 AM - 1:00 PM',
        status: 'weighed_washing',
        ratePerKg: 250,
        weightKg: 9.0,
        totalAmount: 2250,
        estimatedDelivery: 'Tomorrow, 10:00 AM',
        assignedRiderId: 'R-02',
      },
      {
        id: 'KR-1045',
        clientName: 'Peter Njoroge',
        clientPhone: '+254 718 229 771',
        location: 'South C, Mugoya Estate',
        landmark: 'Phase 3, Blue Gate opposite mosque',
        carpetCount: 2,
        pickupWindow: 'Today, 9:00 AM - 11:00 AM',
        status: 'paid_ready',
        ratePerKg: 250,
        weightKg: 5.2,
        totalAmount: 1300,
        estimatedDelivery: 'Today, 4:00 PM',
        assignedRiderId: 'R-03',
        mpesaReceipt: 'SLK89H2Q1P',
      },
      {
        id: 'KR-1046',
        clientName: 'Faith Chebet',
        clientPhone: '+254 705 441 902',
        location: 'Lavington, James Gichuru Rd',
        landmark: 'Valley Arcade, Apt 4A',
        carpetCount: 1,
        pickupWindow: 'Today, 2:00 PM - 4:00 PM',
        status: 'awaiting_weigh_in',
        ratePerKg: 250,
      },
    ])
    .onConflictDoNothing();

  // 4. Seed Initial Activity Logs
  await db
    .insert(activityLogs)
    .values([
      {
        id: 'LOG-1',
        type: 'MPESA',
        orderId: 'KR-1045',
        phone: '+254 718 229 771',
        summary: 'M-Pesa Express Confirmed (Ref: SLK89H2Q1P)',
        amount: 1300,
        status: 'Confirmed',
      },
      {
        id: 'LOG-2',
        type: 'SMS',
        orderId: 'KR-1042',
        phone: '+254 712 345 678',
        summary: 'Cleaning complete! Pay KES 1,625 via M-Pesa link to schedule free drop-off.',
        status: 'Delivered',
      },
      {
        id: 'LOG-3',
        type: 'SMS',
        orderId: 'KR-1044',
        phone: '+254 733 612 009',
        summary: 'Weighed at 9.0 kg @ KES 250/kg. Total: KES 2,250. Deep wash started.',
        status: 'Delivered',
      },
    ])
    .onConflictDoNothing();

  console.log('Seed completed successfully!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
