import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.js';
import bcrypt from 'bcrypt';

async function seed() {
  // Read API keys from command-line arguments
  const OPENAI_API_KEY = process.argv[2];
  const BRAVE_API_KEY = process.argv[3];

  // Validate that both keys are provided
  if (!OPENAI_API_KEY || !BRAVE_API_KEY) {
    throw new Error('Error: API keys must be provided as command-line arguments.');
  }

  // Connect to database
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'politiqs_gpt_v3',
  });

  const db = drizzle(connection, { schema, mode: 'default' });

  try {
    console.log('🌱 Starting database seeding...');

    // 1. Insert subscription plans
    console.log('📋 Inserting subscription plans...');
    await db.insert(schema.subscriptionPlans).values([
      {
        name: 'Free',
        price: 0,
        maxAnalyses: 5,
        maxEvents: 10,
        features: JSON.stringify([
          'Basic political analysis',
          'Limited event tracking',
          'Standard support',
        ]),
        isActive: 1,
      },
      {
        name: 'Basic',
        price: 29.99,
        maxAnalyses: 50,
        maxEvents: 100,
        features: JSON.stringify([
          'Advanced political analysis',
          'Extended event tracking',
          'Priority support',
          'Export to PDF',
        ]),
        isActive: 1,
      },
      {
        name: 'Pro',
        price: 99.99,
        maxAnalyses: 200,
        maxEvents: 500,
        features: JSON.stringify([
          'Comprehensive political analysis',
          'Unlimited event tracking',
          'Premium support',
          'Export to PDF & Word',
          'API access',
          'Custom reports',
        ]),
        isActive: 1,
      },
      {
        name: 'Enterprise',
        price: 299.99,
        maxAnalyses: -1, // Unlimited
        maxEvents: -1, // Unlimited
        features: JSON.stringify([
          'All Pro features',
          'Unlimited analyses',
          'Unlimited events',
          'Dedicated support',
          'Custom integrations',
          'White-label options',
          'Team collaboration',
        ]),
        isActive: 1,
      },
    ]);
    console.log('✅ Subscription plans inserted');

    // 2. Insert admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('AdminPassword123!', 10);
    await db.insert(schema.users).values({
      name: 'Admin',
      email: 'admin@politiqs.com',
      password: hashedPassword,
      role: 'admin',
      loginMethod: 'email',
      subscriptionPlanId: 4, // Enterprise plan
    });
    console.log('✅ Admin user created');

    // 3. Insert API keys
    console.log('🔑 Inserting API keys...');
    await db.insert(schema.apiKeys).values([
      {
        service: 'openai',
        key: OPENAI_API_KEY,
        isActive: 1,
      },
      {
        service: 'brave',
        key: BRAVE_API_KEY,
        isActive: 1,
      },
    ]);
    console.log('✅ API keys inserted');

    console.log('\n✅ Database seeded successfully with initial plans, admin user, and API keys.');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

// Run the seed function
seed().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
