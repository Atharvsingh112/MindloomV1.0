#!/usr/bin/env node

/**
 * Environment Variables Checker
 * Run this before starting the dev server to verify all required keys are set
 */

const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');
const requiredVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'HF_API_KEY',
];

console.log('🔍 Checking environment variables...\n');

if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local file not found!');
  console.log('\n📝 Please create .env.local with the following variables:');
  requiredVars.forEach((varName) => {
    console.log(`   ${varName}=your-value-here`);
  });
  console.log('\nSee QUICK_START.md for instructions on getting your API keys.');
  process.exit(1);
}

// Read .env.local
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach((line) => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const [key, ...valueParts] = trimmed.split('=');
    if (key && valueParts.length > 0) {
      envVars[key.trim()] = valueParts.join('=').trim();
    }
  }
});

let allSet = true;
const missing = [];
const placeholders = [];

requiredVars.forEach((varName) => {
  const value = envVars[varName];
  if (!value) {
    console.error(`❌ ${varName} is missing`);
    missing.push(varName);
    allSet = false;
  } else if (
    value.includes('your-') ||
    value.includes('your_') ||
    value === 'your-value-here'
  ) {
    console.warn(`⚠️  ${varName} contains placeholder value`);
    placeholders.push(varName);
    allSet = false;
  } else {
    console.log(`✅ ${varName} is set`);
  }
});

console.log('');

if (allSet) {
  console.log('✅ All environment variables are configured!');
  console.log('🚀 You can now run: npm run dev\n');
  process.exit(0);
} else {
  if (missing.length > 0) {
    console.error('❌ Missing required variables:', missing.join(', '));
  }
  if (placeholders.length > 0) {
    console.warn('⚠️  Variables with placeholder values:', placeholders.join(', '));
  }
  console.log('\n📝 Please update .env.local with your actual API keys.');
  console.log('   See QUICK_START.md for instructions.\n');
  process.exit(1);
}

