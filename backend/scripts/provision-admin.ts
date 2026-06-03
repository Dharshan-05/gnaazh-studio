import { createClient } from '@supabase/supabase-js';
import * as path from 'path';

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config({ path: path.join(__dirname, '../../frontend/.env.local') });

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

async function main() {
  console.log('--- Supabase Auth Admin Provisioning ---');
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const email = 'dharshansv1180@gmail.com';
  const password = 'BLACK@2356';

  console.log(`Checking if user ${email} exists...`);
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  
  if (listError) {
    console.error('Error listing users:', listError.message);
    process.exit(1);
  }

  const existingUser = users.find((u: any) => u.email === email);

  if (existingUser) {
    console.log(`User exists with ID: ${existingUser.id}. Resetting password and confirming email...`);
    const { data, error: updateError } = await supabase.auth.admin.updateUserById(
      existingUser.id,
      {
        password: password,
        email_confirm: true
      }
    );

    if (updateError) {
      console.error('Error updating user:', updateError.message);
      process.exit(1);
    }
    console.log('Successfully updated user credentials and confirmed email!');
  } else {
    console.log('User does not exist. Creating new admin user...');
    const { data, error: createError } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true
    });

    if (createError) {
      console.error('Error creating user:', createError.message);
      process.exit(1);
    }
    console.log('Successfully created new admin user!');
  }

  process.exit(0);
}

main();
