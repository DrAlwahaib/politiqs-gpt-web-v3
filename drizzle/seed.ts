import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.js';
import { eq } from 'drizzle-orm';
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
    console.log('📋 Checking subscription plans...');
    const existingPlans = await db.select().from(schema.subscriptionPlans);
    
    if (existingPlans.length === 0) {
      console.log('📋 Inserting subscription plans...');
      await db.insert(schema.subscriptionPlans).values([
        {
          name: 'Free',
          price: 0,
          description: 'Basic access for individuals',
          durationDays: 30,
          politicalAnalysisAccess: 1,
          politicalAnalysisReportLimit: 2,
          politicalAnalysisDurationDays: 30,
          indicatorsAccess: 0,
          indicatorsDurationDays: 0,
          eventAnalysisAccess: 0,
          eventAnalysisSearchLimit: 0,
          eventAnalysisDurationDays: 0,
          eventsRepositoryAccess: 0,
          eventsRepositoryDurationDays: 0,
          isActive: 1,
        },
        {
          name: 'Basic',
          price: 2000,
          description: 'Enhanced features for professionals',
          durationDays: 30,
          politicalAnalysisAccess: 1,
          politicalAnalysisReportLimit: 10,
          politicalAnalysisDurationDays: 30,
          indicatorsAccess: 1,
          indicatorsDurationDays: 30,
          eventAnalysisAccess: 0,
          eventAnalysisSearchLimit: 0,
          eventAnalysisDurationDays: 0,
          eventsRepositoryAccess: 1,
          eventsRepositoryDurationDays: 30,
          isActive: 1,
        },
        {
          name: 'Pro',
          price: 5000,
          description: 'Advanced tools for experts',
          durationDays: 30,
          politicalAnalysisAccess: 1,
          politicalAnalysisReportLimit: 50,
          politicalAnalysisDurationDays: 30,
          indicatorsAccess: 1,
          indicatorsDurationDays: 30,
          eventAnalysisAccess: 1,
          eventAnalysisSearchLimit: 20,
          eventAnalysisDurationDays: 30,
          eventsRepositoryAccess: 1,
          eventsRepositoryDurationDays: 30,
          isActive: 1,
        },
        {
          name: 'Enterprise',
          price: 15000,
          description: 'Unlimited access for organizations',
          durationDays: 30,
          politicalAnalysisAccess: 1,
          politicalAnalysisReportLimit: -1, // Unlimited
          politicalAnalysisDurationDays: 30,
          indicatorsAccess: 1,
          indicatorsDurationDays: 30,
          eventAnalysisAccess: 1,
          eventAnalysisSearchLimit: -1, // Unlimited
          eventAnalysisDurationDays: 30,
          eventsRepositoryAccess: 1,
          eventsRepositoryDurationDays: 30,
          isActive: 1,
        },
      ]);
      console.log('✅ Subscription plans inserted');
    } else {
      console.log('ℹ️  Subscription plans already exist, skipping...');
    }

    // 2. Insert admin user
    console.log('👤 Checking admin user...');
    const existingAdmin = await db.select().from(schema.users).where(eq(schema.users.email, 'admin@politiqs.com'));
    
    if (existingAdmin.length === 0) {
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
    } else {
      console.log('ℹ️  Admin user already exists, skipping...');
    }

    // 3. Insert API keys
    console.log('🔑 Checking API keys...');
    const existingKeys = await db.select().from(schema.apiKeys);
    
    if (existingKeys.length === 0) {
      console.log('🔑 Inserting API keys...');
      await db.insert(schema.apiKeys).values([
      {
        keyName: 'OPENAI_API_KEY',
        keyValue: OPENAI_API_KEY,
        description: 'OpenAI API Key for GPT models',
      },
      {
        keyName: 'BRAVE_API_KEY',
        keyValue: BRAVE_API_KEY,
        description: 'Brave Search API Key',
      },
      ]);
      console.log('✅ API keys inserted');
    } else {
      console.log('ℹ️  API keys already exist, updating...');
      // Update existing keys
      await db.update(schema.apiKeys)
        .set({ keyValue: OPENAI_API_KEY })
        .where(eq(schema.apiKeys.keyName, 'OPENAI_API_KEY'));
      await db.update(schema.apiKeys)
        .set({ keyValue: BRAVE_API_KEY })
        .where(eq(schema.apiKeys.keyName, 'BRAVE_API_KEY'));
      console.log('✅ API keys updated');
    }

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
