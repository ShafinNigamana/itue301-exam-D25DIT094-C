require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const HUB_SEED_DATA = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seed() {
  try {
    await connectDB();

    // Upsert hubs idempotently by name
    const hubs = [];
    for (const hubData of HUB_SEED_DATA) {
      const hub = await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );
      hubs.push(hub);
    }

    // Ensure a sample agent and customer exist for testing
    const agentPassword = await bcrypt.hash('Agent@123', 10);
    const agent = await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.com' },
      {
        $setOnInsert: {
          name: 'SwiftParcel Agent',
          email: 'agent@swiftparcel.com',
          password: agentPassword,
          phone: '9876500001',
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const customerPassword = await bcrypt.hash('Customer@123', 10);
    const customer = await Customer.findOneAndUpdate(
      { email: 'aarav@swiftparcel.com' },
      {
        $setOnInsert: {
          name: 'Aarav Patel',
          email: 'aarav@swiftparcel.com',
          password: customerPassword,
          phone: '9876500002',
          role: 'customer',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('\nSeeded Hubs:');
    hubs.forEach((h) => {
      console.log(`- ${h.name} (${h.city}, ${h.pincode}) | operational=${h.isOperational} | _id=${h._id}`);
    });

    console.log('\nSeeded Demo Accounts:');
    console.log(`- Agent:    ${agent.email} / Agent@123 (role=${agent.role})`);
    console.log(`- Customer: ${customer.email} / Customer@123 (role=${customer.role})\n`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
