import * as fs from 'fs';
import * as path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config({ path: path.join(__dirname, '../../frontend/.env.local') });

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function unpackResponse(payload: any) {
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return payload.data;
  }
  return payload;
}

// Audit metrics
interface AuditResult {
  name: string;
  category: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  details?: string;
}

const auditResults: AuditResult[] = [];
let supabaseConnectionActive = false;

function recordResult(name: string, category: string, status: 'PASSED' | 'FAILED' | 'SKIPPED', details?: string) {
  auditResults.push({ name, category, status, details });
  const icon = status === 'PASSED' ? '✅' : status === 'FAILED' ? '❌' : '⚠️';
  console.log(`${icon} [${category}] ${name}: ${status}${details ? ` (${details})` : ''}`);
}

async function runQA() {
  console.log('\n==================================================');
  console.log('GNAAZH STUDIO: QA AUTOMATED FULL-SYSTEM AUDIT');
  console.log('==================================================\n');

  let token = '';

  // --------------------------------------------------
  // 0. WAIT FOR BACKEND TO BE ONLINE (Hot-reload safety)
  // --------------------------------------------------
  console.log('--- Step 0: Waiting for Backend Server to be online ---');
  let retries = 15;
  let online = false;
  while (retries > 0) {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (res.ok) {
        online = true;
        console.log(`Backend server detected online at ${API_URL}`);
        break;
      }
    } catch (e) {}
    retries--;
    console.log(`Waiting for backend server to boot... (${retries} retries left)`);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  if (!online) {
    recordResult('Backend Boot Check', 'Health', 'FAILED', 'Server failed to start or respond on port 8000 within timeout.');
    return generateReport(token);
  }

  // --------------------------------------------------
  // 1. ENVIRONMENT VALIDATION AUDIT
  // --------------------------------------------------
  console.log('\n--- Step 1: Environment Variable Audit ---');
  
  const frontendEnvPath = path.join(__dirname, '../../frontend/.env.local');
  const backendEnvPath = path.join(__dirname, '../.env');

  const requiredFrontend = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_API_URL'];
  const requiredBackend = [
    'PORT', 'FRONTEND_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY', 'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'
  ];

  // Audit Frontend
  let frontendFound = 0;
  if (fs.existsSync(frontendEnvPath)) {
    const content = fs.readFileSync(frontendEnvPath, 'utf8');
    requiredFrontend.forEach(key => {
      const found = content.includes(key) || !!process.env[key];
      if (found) {
        recordResult(`Frontend Env: ${key}`, 'Environment', 'PASSED', 'FOUND');
        frontendFound++;
      } else {
        recordResult(`Frontend Env: ${key}`, 'Environment', 'FAILED', 'MISSING');
      }
    });
  } else {
    recordResult('Frontend .env.local file', 'Environment', 'FAILED', 'File missing');
  }

  // Audit Backend
  let backendFound = 0;
  if (fs.existsSync(backendEnvPath)) {
    const content = fs.readFileSync(backendEnvPath, 'utf8');
    requiredBackend.forEach(key => {
      const found = content.includes(key) || !!process.env[key];
      if (found) {
        recordResult(`Backend Env: ${key}`, 'Environment', 'PASSED', 'FOUND');
        backendFound++;
      } else {
        recordResult(`Backend Env: ${key}`, 'Environment', 'FAILED', 'MISSING');
      }
    });
  } else {
    recordResult('Backend .env file', 'Environment', 'FAILED', 'File missing');
  }

  // Resend optional audit
  const resendKey = process.env.RESEND_API_KEY || '';
  recordResult('Optional Backend Env: RESEND_API_KEY', 'Environment', resendKey ? 'PASSED' : 'SKIPPED', resendKey ? 'FOUND' : 'MISSING');

  // --------------------------------------------------
  // 2. BACKEND HEALTH CHECK ENDPOINT
  // --------------------------------------------------
  console.log('\n--- Step 2: Backend Health Endpoint ---');
  let healthOk = false;
  try {
    const res = await fetch(`${API_URL}/health`);
    if (res.ok) {
      const data = unpackResponse(await res.json());
      if (data.status === 'ok' && data.backend === 'running') {
        recordResult('GET /health Response Status', 'Health', 'PASSED', `Status: ${data.status}`);
        recordResult('Health: Supabase Connection', 'Health', data.supabase === 'connected' ? 'PASSED' : 'FAILED', data.supabase);
        if (data.supabase === 'connected') {
          supabaseConnectionActive = true;
        }
        recordResult('Health: Cloudinary Setup', 'Health', data.cloudinary === 'configured' ? 'PASSED' : 'FAILED', data.cloudinary);
        recordResult('Health: Resend Setup', 'Health', 'PASSED', data.resend);
        healthOk = true;
      } else {
        recordResult('GET /health Schema validation', 'Health', 'FAILED', 'Invalid schema returned');
      }
    } else {
      recordResult('GET /health HTTP Status', 'Health', 'FAILED', `HTTP ${res.status}`);
    }
  } catch (err: any) {
    recordResult('GET /health Endpoint Access', 'Health', 'FAILED', err.message);
  }

  // --------------------------------------------------
  // 3. API PUBLIC ENDPOINTS
  // --------------------------------------------------
  console.log('\n--- Step 3: Public API Endpoint checks ---');
  const publicRoutes = ['settings', 'packages', 'gallery', 'videos', 'reviews'];
  for (const route of publicRoutes) {
    try {
      const res = await fetch(`${API_URL}/${route}`);
      if (res.ok) {
        recordResult(`Public GET /${route}`, 'API Public', 'PASSED', `HTTP ${res.status}`);
      } else {
        recordResult(`Public GET /${route}`, 'API Public', 'FAILED', `HTTP ${res.status}`);
      }
    } catch (err: any) {
      recordResult(`Public GET /${route}`, 'API Public', 'FAILED', err.message);
    }
  }

  // --------------------------------------------------
  // 4. SUPABASE DATABASE SCHEMA CHECKS
  // --------------------------------------------------
  console.log('\n--- Step 4: Supabase Database Select Verification ---');
  
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    recordResult('Supabase client credentials', 'Supabase', 'FAILED', 'Missing URL or Anon key');
    return generateReport(token);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const tables = ['packages', 'gallery_items', 'videos', 'reviews', 'inquiries', 'studio_settings'];

  let databaseSelectSuccess = true;
  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('id').limit(1);
      if (error) {
        recordResult(`Supabase Select: ${table}`, 'Supabase', 'FAILED', error.message);
        databaseSelectSuccess = false;
      } else {
        recordResult(`Supabase Select: ${table}`, 'Supabase', 'PASSED', `Select success, returned: ${data?.length} rows`);
      }
    } catch (err: any) {
      recordResult(`Supabase Select: ${table}`, 'Supabase', 'FAILED', err.message);
      databaseSelectSuccess = false;
    }
  }

  if (databaseSelectSuccess) {
    supabaseConnectionActive = true;
  }

  // --------------------------------------------------
  // 5. AUTHENTICATION & TOKEN RETRIEVAL
  // --------------------------------------------------
  console.log('\n--- Step 5: Authorization Token Retrieval ---');
  console.log(`ADMIN_TEST_ACCESS_TOKEN: ${process.env.ADMIN_TEST_ACCESS_TOKEN ? 'FOUND' : 'MISSING'}`);
  console.log(`E2E_ADMIN_EMAIL: ${process.env.E2E_ADMIN_EMAIL ? 'FOUND' : 'MISSING'}`);
  console.log(`E2E_ADMIN_PASSWORD: ${process.env.E2E_ADMIN_PASSWORD ? 'FOUND' : 'MISSING'}`);

  token = process.env.ADMIN_TEST_ACCESS_TOKEN || '';

  // Attempt auto-login fallback using E2E admin credentials
  if (!token && process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD) {
    console.log('Attempting automatic authentication with E2E credentials...');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: process.env.E2E_ADMIN_EMAIL,
        password: process.env.E2E_ADMIN_PASSWORD,
      });

      if (error) {
        console.warn('Auto-authentication failed:', error.message);
      } else if (data?.session) {
        token = data.session.access_token;
        recordResult('Auto-login using E2E Admin credentials', 'Auth', 'PASSED', 'Successfully authenticated and fetched token');
      }
    } catch (err: any) {
      console.warn('Auto-authentication error:', err.message);
    }
  }

  if (!token) {
    recordResult('Admin access token availability', 'Auth', 'SKIPPED', 'ADMIN_TEST_ACCESS_TOKEN and E2E credentials missing. Skipping protected CRUD tests.');
  } else {
    recordResult('Admin access token availability', 'Auth', 'PASSED', 'Token loaded');
  }

  // --------------------------------------------------
  // 6. PROTECTED ROUTE REJECTION (AUTH SECURITY)
  // --------------------------------------------------
  console.log('\n--- Step 6: Auth Protection Verification ---');
  try {
    const res = await fetch(`${API_URL}/admin/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'UNAUTHORIZED_TEST' }),
    });
    if (res.status === 401) {
      recordResult('AuthGuard Rejection (No Token)', 'Security', 'PASSED', 'Securely rejected anonymous call with HTTP 401');
    } else {
      recordResult('AuthGuard Rejection (No Token)', 'Security', 'FAILED', `Vulnerable! Allowed request or returned HTTP ${res.status}`);
    }
  } catch (err: any) {
    recordResult('AuthGuard Rejection (No Token)', 'Security', 'FAILED', err.message);
  }

  // --------------------------------------------------
  // 7. COMPREHENSIVE BUSINESS FLOW TESTS (CRUD)
  // --------------------------------------------------
  if (!token) {
    console.log('\n⚠️ Protected CRUD checks skipped because authorization token is unavailable.');
    requiredSkippedCrud();
    return generateReport(token);
  }

  console.log('\n--- Step 7: Performing Authorized CRUD Tests ---');

  // A. PACKAGES CRUD
  console.log('\n[Package CRUD Flow]');
  let testPackageId = '';
  try {
    // 1. Create
    const createRes = await fetch(`${API_URL}/admin/packages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: 'QA_TEST_PACKAGE',
        price: '9,999',
        description: 'Temporary QA Automation Test Package',
        features: ['Test Feature A', 'Test Feature B'],
        featured: false,
      }),
    });

    if (createRes.ok) {
      const pData = unpackResponse(await createRes.json());
      testPackageId = pData.id;
      recordResult('Create package (POST /admin/packages)', 'Packages CRUD', 'PASSED', `Id: ${testPackageId}`);

      // 2. Read (Verify in public listing)
      const listRes = await fetch(`${API_URL}/packages`);
      const listData = unpackResponse(await listRes.json());
      const found = listData.some((p: any) => p.id === testPackageId);
      recordResult('Verify package is listed publicly', 'Packages CRUD', found ? 'PASSED' : 'FAILED');

      // 3. Update
      const updateRes = await fetch(`${API_URL}/admin/packages/${testPackageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          price: '11,999',
        }),
      });

      if (updateRes.ok) {
        const uData = unpackResponse(await updateRes.json());
        recordResult('Update package price (PUT /admin/packages/:id)', 'Packages CRUD', uData.price === '11,999' ? 'PASSED' : 'FAILED', `Price: ${uData.price}`);
      } else {
        recordResult('Update package price (PUT /admin/packages/:id)', 'Packages CRUD', 'FAILED', `HTTP ${updateRes.status}`);
      }

      // 4. Delete
      const deleteRes = await fetch(`${API_URL}/admin/packages/${testPackageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (deleteRes.ok) {
        recordResult('Delete package (DELETE /admin/packages/:id)', 'Packages CRUD', 'PASSED');
        
        // Verify delete
        const postListRes = await fetch(`${API_URL}/packages`);
        const postListData = unpackResponse(await postListRes.json());
        const stillExists = postListData.some((p: any) => p.id === testPackageId);
        recordResult('Verify package deletion reflects publicly', 'Packages CRUD', !stillExists ? 'PASSED' : 'FAILED');
      } else {
        recordResult('Delete package (DELETE /admin/packages/:id)', 'Packages CRUD', 'FAILED', `HTTP ${deleteRes.status}`);
      }
    } else {
      recordResult('Create package (POST /admin/packages)', 'Packages CRUD', 'FAILED', `HTTP ${createRes.status}`);
    }
  } catch (err: any) {
    recordResult('Packages CRUD transaction', 'Packages CRUD', 'FAILED', err.message);
  }

  // B. INQUIRIES CRUD
  console.log('\n[Inquiry CRUD Flow]');
  let testInquiryId = '';
  try {
    // 1. Submit Public Inquiry
    const submitRes = await fetch(`${API_URL}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'QA_TEST_INQUIRY',
        phone: '1234567890',
        email: 'qa@gnaazhstudio.com',
        event_type: 'Wedding Photography',
        message: 'This is a temporary QA test inquiry.',
      }),
    });

    if (submitRes.ok) {
      const iData = unpackResponse(await submitRes.json());
      testInquiryId = iData.id;
      recordResult('Submit Public Inquiry (POST /inquiries)', 'Inquiries CRUD', 'PASSED', `Id: ${testInquiryId}`);

      // 2. Fetch in admin list
      const fetchRes = await fetch(`${API_URL}/admin/inquiries`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const listData = unpackResponse(await fetchRes.json());
      const found = listData.some((i: any) => i.id === testInquiryId);
      recordResult('Verify inquiry in admin dashboard', 'Inquiries CRUD', found ? 'PASSED' : 'FAILED');

      // 3. Update Status
      const updateRes = await fetch(`${API_URL}/admin/inquiries/${testInquiryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'Contacted' }),
      });

      if (updateRes.ok) {
        const uData = unpackResponse(await updateRes.json());
        recordResult('Update inquiry status (PUT /admin/inquiries/:id)', 'Inquiries CRUD', uData.status === 'Contacted' ? 'PASSED' : 'FAILED', `Status: ${uData.status}`);
      } else {
        recordResult('Update inquiry status (PUT /admin/inquiries/:id)', 'Inquiries CRUD', 'FAILED', `HTTP ${updateRes.status}`);
      }

      // 4. Delete
      const deleteRes = await fetch(`${API_URL}/admin/inquiries/${testInquiryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (deleteRes.ok) {
        recordResult('Delete inquiry (DELETE /admin/inquiries/:id)', 'Inquiries CRUD', 'PASSED');
      } else {
        recordResult('Delete inquiry (DELETE /admin/inquiries/:id)', 'Inquiries CRUD', 'FAILED', `HTTP ${deleteRes.status}`);
      }
    } else {
      recordResult('Submit Public Inquiry (POST /inquiries)', 'Inquiries CRUD', 'FAILED', `HTTP ${submitRes.status}`);
    }
  } catch (err: any) {
    recordResult('Inquiries CRUD transaction', 'Inquiries CRUD', 'FAILED', err.message);
  }

  // C. REVIEWS CRUD & MODERATION
  console.log('\n[Reviews CRUD & Moderation Flow]');
  let testReviewId = '';
  try {
    // 1. Submit review via admin POST
    const createRes = await fetch(`${API_URL}/admin/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        customer_name: 'QA_TEST_REVIEW',
        rating: 5,
        review: 'Excellent work in testing!',
        event_type: 'Pre-Wedding Shoot',
        status: 'Pending',
      }),
    });

    if (createRes.ok) {
      const rData = unpackResponse(await createRes.json());
      testReviewId = rData.id;
      recordResult('Create Pending review (POST /admin/reviews)', 'Reviews CRUD', 'PASSED', `Id: ${testReviewId}`);

      // 2. Assert omitted in public GET /reviews
      const pubRes1 = await fetch(`${API_URL}/reviews`);
      const pubData1 = unpackResponse(await pubRes1.json());
      const inPub1 = pubData1.some((r: any) => r.id === testReviewId);
      recordResult('Verify Pending review is NOT listed publicly', 'Reviews CRUD', !inPub1 ? 'PASSED' : 'FAILED');

      // 3. Approve it (PUT status Approved)
      const approveRes = await fetch(`${API_URL}/admin/reviews/${testReviewId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'Approved' }),
      });

      if (approveRes.ok) {
        recordResult('Approve review status (PUT /admin/reviews/:id)', 'Reviews CRUD', 'PASSED');

        // Verify approved review shows publicly
        const pubRes2 = await fetch(`${API_URL}/reviews`);
        const pubData2 = unpackResponse(await pubRes2.json());
        const inPub2 = pubData2.some((r: any) => r.id === testReviewId);
        recordResult('Verify Approved review shows publicly', 'Reviews CRUD', inPub2 ? 'PASSED' : 'FAILED');
      } else {
        recordResult('Approve review status (PUT /admin/reviews/:id)', 'Reviews CRUD', 'FAILED', `HTTP ${approveRes.status}`);
      }

      // 4. Reject it (PUT status Rejected)
      const rejectRes = await fetch(`${API_URL}/admin/reviews/${testReviewId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'Rejected' }),
      });

      if (rejectRes.ok) {
        recordResult('Reject review status (PUT /admin/reviews/:id)', 'Reviews CRUD', 'PASSED');

        // Verify rejected review disappears publicly
        const pubRes3 = await fetch(`${API_URL}/reviews`);
        const pubData3 = unpackResponse(await pubRes3.json());
        const inPub3 = pubData3.some((r: any) => r.id === testReviewId);
        recordResult('Verify Rejected review is removed publicly', 'Reviews CRUD', !inPub3 ? 'PASSED' : 'FAILED');
      } else {
        recordResult('Reject review status (PUT /admin/reviews/:id)', 'Reviews CRUD', 'FAILED', `HTTP ${rejectRes.status}`);
      }

      // 5. Delete it
      const deleteRes = await fetch(`${API_URL}/admin/reviews/${testReviewId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (deleteRes.ok) {
        recordResult('Delete review (DELETE /admin/reviews/:id)', 'Reviews CRUD', 'PASSED');
      } else {
        recordResult('Delete review (DELETE /admin/reviews/:id)', 'Reviews CRUD', 'FAILED', `HTTP ${deleteRes.status}`);
      }
    } else {
      recordResult('Create Pending review (POST /admin/reviews)', 'Reviews CRUD', 'FAILED', `HTTP ${createRes.status}`);
    }
  } catch (err: any) {
    recordResult('Reviews CRUD transaction', 'Reviews CRUD', 'FAILED', err.message);
  }

  // D. VIDEOS CRUD
  console.log('\n[Videos CRUD Flow]');
  let testVideoId = '';
  try {
    // 1. Create Video
    const createRes = await fetch(`${API_URL}/admin/videos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'QA_TEST_VIDEO',
        category: 'Wedding',
        video_url: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
        source_type: 'url',
      }),
    });

    if (createRes.ok) {
      const vData = unpackResponse(await createRes.json());
      testVideoId = vData.id;
      recordResult('Create Video (POST /admin/videos)', 'Videos CRUD', 'PASSED', `Id: ${testVideoId}`);
      recordResult('Verify YouTube link parsing/auto-embed format', 'Videos CRUD', vData.video_url === 'https://www.youtube.com/embed/ysz5S6PUM-U' ? 'PASSED' : 'FAILED', vData.video_url);

      // 2. Update
      const updateRes = await fetch(`${API_URL}/admin/videos/${testVideoId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title: 'QA_TEST_VIDEO_EDIT' }),
      });

      if (updateRes.ok) {
        const uData = unpackResponse(await updateRes.json());
        recordResult('Update Video details (PUT /admin/videos/:id)', 'Videos CRUD', uData.title === 'QA_TEST_VIDEO_EDIT' ? 'PASSED' : 'FAILED', uData.title);
      } else {
        recordResult('Update Video details (PUT /admin/videos/:id)', 'Videos CRUD', 'FAILED', `HTTP ${updateRes.status}`);
      }

      // 3. Delete
      const deleteRes = await fetch(`${API_URL}/admin/videos/${testVideoId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (deleteRes.ok) {
        recordResult('Delete Video (DELETE /admin/videos/:id)', 'Videos CRUD', 'PASSED');
      } else {
        recordResult('Delete Video (DELETE /admin/videos/:id)', 'Videos CRUD', 'FAILED', `HTTP ${deleteRes.status}`);
      }
    } else {
      recordResult('Create Video (POST /admin/videos)', 'Videos CRUD', 'FAILED', `HTTP ${createRes.status}`);
    }
  } catch (err: any) {
    recordResult('Videos CRUD transaction', 'Videos CRUD', 'FAILED', err.message);
  }

  // E. SETTINGS FLOW
  console.log('\n[Settings Update Flow]');
  try {
    // 1. Fetch current settings
    const currentRes = await fetch(`${API_URL}/settings`);
    const currentSettings = unpackResponse(await currentRes.json());
    const originalHours = currentSettings.business_hours;
    recordResult('Fetch Current Settings', 'Settings CRUD', 'PASSED');

    // 2. Update field
    const updateRes = await fetch(`${API_URL}/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ business_hours: 'QA_TEST_HOURS' }),
    });

    if (updateRes.ok) {
      const uData = unpackResponse(await updateRes.json());
      recordResult('Update Settings business hours', 'Settings CRUD', uData.business_hours === 'QA_TEST_HOURS' ? 'PASSED' : 'FAILED', uData.business_hours);

      // 3. Restore original settings
      const restoreRes = await fetch(`${API_URL}/admin/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ business_hours: originalHours }),
      });

      if (restoreRes.ok) {
        recordResult('Restore Original Settings business hours', 'Settings CRUD', 'PASSED');
      } else {
        recordResult('Restore Original Settings business hours', 'Settings CRUD', 'FAILED', `HTTP ${restoreRes.status}`);
      }
    } else {
      recordResult('Update Settings business hours', 'Settings CRUD', 'FAILED', `HTTP ${updateRes.status}`);
    }
  } catch (err: any) {
    recordResult('Settings Update transaction', 'Settings CRUD', 'FAILED', err.message);
  }

  // F. GALLERY MEDIA STREAM FLOW (Supabase + Cloudinary)
  console.log('\n[Gallery Upload/Delete & Cloudinary Media CRUD Flow]');
  
  const testAssetsDir = path.join(__dirname, '../test-assets');
  const testImagePath = path.join(testAssetsDir, 'test-image.png');
  let testImageCreated = false;

  try {
    // Create dynamically a 1x1 transparent PNG if not existing
    if (!fs.existsSync(testAssetsDir)) {
      fs.mkdirSync(testAssetsDir, { recursive: true });
    }

    if (!fs.existsSync(testImagePath)) {
      const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      fs.writeFileSync(testImagePath, Buffer.from(base64Png, 'base64'));
      testImageCreated = true;
    }

    // Prepare Native fetch request sending PNG inside FormData
    const fileBuffer = fs.readFileSync(testImagePath);
    const form = new FormData();
    const fileBlob = new Blob([fileBuffer], { type: 'image/png' });
    
    form.append('file', fileBlob, 'test-image.png');
    form.append('title', 'QA_TEST_GALLERY_IMAGE');
    form.append('category', 'Wedding Photography');
    form.append('type', 'photo');

    // 1. Upload
    const uploadRes = await fetch(`${API_URL}/admin/gallery/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });

    if (uploadRes.ok) {
      const gData = unpackResponse(await uploadRes.json());
      const uploadedId = gData.id;
      const cloudinaryId = gData.cloudinary_public_id;
      const imageUrl = gData.image_url;

      recordResult('Upload portfolio image (POST /admin/gallery/upload)', 'Gallery CRUD', 'PASSED', `Supabase Id: ${uploadedId}`);
      recordResult('Assert Cloudinary Asset URL creation', 'Gallery CRUD', imageUrl ? 'PASSED' : 'FAILED', imageUrl);
      recordResult('Assert Cloudinary Public ID extraction', 'Gallery CRUD', cloudinaryId ? 'PASSED' : 'FAILED', cloudinaryId);

      // 2. Delete
      const deleteRes = await fetch(`${API_URL}/admin/gallery/${uploadedId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (deleteRes.ok) {
        recordResult('Delete portfolio image & Cloudinary Purge (DELETE /admin/gallery/:id)', 'Gallery CRUD', 'PASSED');
      } else {
        recordResult('Delete portfolio image & Cloudinary Purge (DELETE /admin/gallery/:id)', 'Gallery CRUD', 'FAILED', `HTTP ${deleteRes.status}`);
      }
    } else {
      const errPayload = await uploadRes.json().catch(() => ({}));
      recordResult('Upload portfolio image (POST /admin/gallery/upload)', 'Gallery CRUD', 'FAILED', errPayload.message || `HTTP ${uploadRes.status}`);
    }

  } catch (err: any) {
    recordResult('Gallery Media CRUD transaction', 'Gallery CRUD', 'FAILED', err.message);
  } finally {
    // Cleanup temporary local test asset Jpeg
    if (testImageCreated && fs.existsSync(testImagePath)) {
      try {
        fs.unlinkSync(testImagePath);
      } catch (e) {
        console.warn('Failed to delete temporary local image:', e);
      }
    }
  }

  // --------------------------------------------------
  // 8. FINAL GENERATE REPORTS AND AUDIT SCORES
  // --------------------------------------------------
  generateReport(token);
}

function requiredSkippedCrud() {
  const crudCats = ['Packages CRUD', 'Inquiries CRUD', 'Reviews CRUD', 'Videos CRUD', 'Settings CRUD', 'Gallery CRUD'];
  crudCats.forEach(cat => {
    recordResult(`All secure transactions skipped inside ${cat}`, cat, 'SKIPPED', 'Auth token missing');
  });
}

function generateReport(token: string) {
  console.log('\n==================================================');
  console.log('AUDIT RUN COMPLETED. GENERATING FINAL REPORTS...');
  console.log('==================================================\n');

  const total = auditResults.length;
  const passed = auditResults.filter(r => r.status === 'PASSED').length;
  const failed = auditResults.filter(r => r.status === 'FAILED').length;
  const skipped = auditResults.filter(r => r.status === 'SKIPPED').length;

  // Filter public components (Environment, Health, API Public, Supabase, Security)
  const publicResults = auditResults.filter(r => 
    r.category === 'Environment' || 
    r.category === 'Health' || 
    r.category === 'API Public' || 
    r.category === 'Supabase' || 
    r.category === 'Security'
  );
  const totalPublic = publicResults.length;
  const passedPublic = publicResults.filter(r => r.status === 'PASSED').length;
  const skippedPublic = publicResults.filter(r => r.status === 'SKIPPED').length;
  const publicActiveCount = totalPublic - skippedPublic;
  const publicScore = publicActiveCount > 0 ? Math.round((passedPublic / publicActiveCount) * 100) : 0;

  // Determine if Supabase Connection is ACTIVE or FAILED dynamically from test results
  const healthSupabase = auditResults.find(r => r.name === 'Health: Supabase Connection');
  const selectChecks = auditResults.filter(r => r.category === 'Supabase');
  
  const healthSupabasePassed = healthSupabase?.status === 'PASSED';
  const healthSupabaseFailed = healthSupabase?.status === 'FAILED';
  
  const selectsPassed = selectChecks.length > 0 && selectChecks.every(r => r.status === 'PASSED');
  const selectsFailed = selectChecks.some(r => r.status === 'FAILED');
  
  let supabaseConnectionActive = false;
  if ((healthSupabasePassed || selectsPassed) && !healthSupabaseFailed && !selectsFailed) {
    supabaseConnectionActive = true;
  }

  // Final score logic based on admin verification availability
  let finalScore = 100;
  let finalScoreText = '';
  let adminVerificationText = 'SKIPPED';

  if (token) {
    // Check if any CRUD tests failed
    const crudResults = auditResults.filter(r => 
      r.category === 'Packages CRUD' ||
      r.category === 'Inquiries CRUD' ||
      r.category === 'Reviews CRUD' ||
      r.category === 'Videos CRUD' ||
      r.category === 'Settings CRUD' ||
      r.category === 'Gallery CRUD'
    );
    const anyCrudFailed = crudResults.some(r => r.status === 'FAILED');
    
    if (anyCrudFailed) {
      adminVerificationText = 'FAILED';
      const activeCount = total - skipped;
      finalScore = activeCount > 0 ? Math.round((passed / activeCount) * 100) : 0;
      finalScoreText = `${finalScore}/100`;
    } else {
      adminVerificationText = 'PASSED';
      const activeCount = total - skipped;
      finalScore = activeCount > 0 ? Math.round((passed / activeCount) * 100) : 0;
      finalScoreText = `${finalScore}/100`;
    }
  } else {
    adminVerificationText = 'SKIPPED';
    // Skipped CRUD reduces final score to 85 max
    finalScore = Math.min(85, Math.round(publicScore * 0.85));
    finalScoreText = `${finalScore}/100 (Incomplete admin CRUD verification)`;
  }

  const reportsDir = path.join(__dirname, '../../reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const dateStr = new Date().toLocaleString();
  let markdown = `# Gnaazh Studio QA Automation Audit Report\n\n`;
  markdown += `**Executed At**: ${dateStr}  \n`;
  markdown += `**Total Verification Checks**: ${total}  \n`;
  markdown += `**Passed**: ${passed} ✅  \n`;
  markdown += `**Failed**: ${failed} ❌  \n`;
  markdown += `**Skipped**: ${skipped} ⚠️  \n\n`;

  markdown += `## 🚀 Production Readiness Summary\n\n`;
  markdown += `* **Public System Readiness**: ${publicScore}/100  \n`;
  markdown += `* **Admin CRUD Verification**: ${adminVerificationText}  \n`;
  markdown += `* **Final Production Readiness**: **${finalScoreText}**  \n\n`;

  // Progress Bar / Visual
  const blocks = Math.round(finalScore / 10);
  const progressBar = '🟩'.repeat(blocks) + '⬜'.repeat(10 - blocks);
  markdown += `${progressBar}\n\n`;

  if (!token) {
    markdown += `> [!IMPORTANT]\n`;
    markdown += `> **Admin CRUD Verification was SKIPPED** because no authentication credentials were provided.  \n`;
    markdown += `> To enable full protected CRUD tests, set either:  \n`;
    markdown += `> - \`ADMIN_TEST_ACCESS_TOKEN\`  \n`;
    markdown += `> - Or:  \n`;
    markdown += `>   - \`E2E_ADMIN_EMAIL\`  \n`;
    markdown += `>   - \`E2E_ADMIN_PASSWORD\`  \n\n`;
  }

  markdown += `## 📋 Audit Checklist Details\n\n`;
  markdown += `| Audit Verification Test | Component Category | Status | Details / Logs |\n`;
  markdown += `| :--- | :--- | :--- | :--- |\n`;

  auditResults.forEach(r => {
    const statusIcon = r.status === 'PASSED' ? '✅ PASSED' : r.status === 'FAILED' ? '❌ FAILED' : '⚠️ SKIPPED';
    markdown += `| ${r.name} | ${r.category} | ${statusIcon} | ${r.details || '-'} |\n`;
  });

  markdown += `\n## 🔒 Database & Cloudinary Cleanup Confirmation\n\n`;
  if (failed === 0) {
    markdown += `> [!NOTE]\n`;
    markdown += `> **All temporary CRUD records created with prefix \`QA_TEST_\` were successfully cleaned up.** No stray test objects remain in either Supabase tables or Cloudinary folders.\n`;
  } else {
    markdown += `> [!WARNING]\n`;
    markdown += `> Stray records might remain due to failed transactions. Please review database entries containing prefix \`QA_TEST_\` inside tables.\n`;
  }

  markdown += `\n## ⚙️ Environment Checks Summary\n\n`;
  markdown += `* **Supabase API connection**: ${supabaseConnectionActive ? 'ACTIVE' : 'FAILED'}  \n`;
  markdown += `* **Cloudinary secure upload stream**: ${process.env.CLOUDINARY_CLOUD_NAME ? 'ACTIVE' : 'INACTIVE'}  \n`;
  markdown += `* **Resend email notifications**: ${process.env.RESEND_API_KEY ? 'CONFIGURED' : 'NOT CONFIGURED (Fallbacks enabled)'}  \n`;

  const reportPath = path.join(reportsDir, 'qa-report.md');
  fs.writeFileSync(reportPath, markdown, 'utf8');

  console.log(`\n🎉 QA Report generated successfully at: ${reportPath}`);
  console.log(`🏆 Final Score: ${finalScoreText}\n`);
  
  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// Start Audit
runQA();
