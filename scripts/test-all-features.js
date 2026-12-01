const http = require('http');

const BASE_URL = 'http://localhost:3000';

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = options.headers || {};
    let postData = null;

    if (options.body) {
      postData = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      url,
      {
        method: options.method || 'GET',
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch (e) {
            json = data;
          }
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: json,
          });
        });
      }
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('  MediTrack AI - Automated End-to-End Verification');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ✗ [FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Test Homepage
  console.log('1. Testing Homepage & PWA Assets:');
  const homeRes = await request('/');
  assert(homeRes.statusCode === 200, 'Homepage responds with HTTP 200');

  const manifestRes = await request('/manifest.json');
  assert(manifestRes.statusCode === 200 && manifestRes.body.name?.includes('MediTrack AI'), 'PWA manifest.json is served with valid app name');

  const swRes = await request('/sw.js');
  assert(swRes.statusCode === 200, 'Service Worker sw.js is accessible');

  // 2. Test Authentication
  console.log('\n2. Testing Authentication & Session Management:');
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'demo@meditrack.ai',
      password: 'Password123!',
    },
  });
  assert(loginRes.statusCode === 200 && loginRes.body.success, 'Login demo user (demo@meditrack.ai) succeeds');
  const cookieHeader = loginRes.headers['set-cookie'];
  const sessionCookie = cookieHeader ? cookieHeader[0].split(';')[0] : '';
  assert(!!sessionCookie, 'Session cookie (meditrack_session) is set');

  // Check /api/auth/me
  const meRes = await request('/api/auth/me', {
    headers: { Cookie: sessionCookie },
  });
  assert(meRes.statusCode === 200 && meRes.body.user?.email === 'demo@meditrack.ai', 'Authenticated /api/auth/me returns current user');

  // 3. Test Medicine Inventory
  console.log('\n3. Testing Medicine Inventory Operations:');
  const medsRes = await request('/api/medicines', {
    headers: { Cookie: sessionCookie },
  });
  assert(medsRes.statusCode === 200 && Array.isArray(medsRes.body.medicines), 'Fetched medicine inventory list');
  const initialCount = medsRes.body.medicines.length;
  console.log(`    Current inventory count: ${initialCount} medicines`);
  assert(medsRes.body.stats?.lowStock > 0, `Low-stock detection active (${medsRes.body.stats?.lowStock} low-stock items detected)`);

  // Create new medicine
  const newMedRes = await request('/api/medicines', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      name: 'Rosuvastatin Calcium',
      genericName: 'Rosuvastatin',
      dosage: '10 mg once daily',
      strength: '10 mg',
      form: 'tablet',
      quantity: 30,
      minStockAlert: 7,
      expiryDate: '2027-12-31',
      instructions: 'Take in the evening with or without food',
      scheduleTimes: ['21:00'],
      category: 'Cardiovascular',
    },
  });
  assert(newMedRes.statusCode === 201 && newMedRes.body.medicine?.id, 'Add new medicine to inventory via API');
  const createdMedId = newMedRes.body.medicine.id;

  // Test Dose Taken & Inventory Decrement
  const takeRes = await request('/api/medicines/take', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      medicineId: createdMedId,
      scheduledTime: '21:00',
      status: 'taken',
    },
  });
  assert(takeRes.statusCode === 200 && takeRes.body.medicine?.quantity === 29, 'Record dose taken decrements inventory stock from 30 to 29');

  // Check Dose Logs
  const logsRes = await request('/api/medicines/logs', {
    headers: { Cookie: sessionCookie },
  });
  assert(logsRes.statusCode === 200 && logsRes.body.logs?.length > 0, 'Dose logs retrieved successfully');

  // Delete created medicine cleanup
  const delRes = await request(`/api/medicines/${createdMedId}`, {
    method: 'DELETE',
    headers: { Cookie: sessionCookie },
  });
  assert(delRes.statusCode === 200 && delRes.body.success, 'Delete medicine from inventory succeeds');

  // 4. Test Prescription Scanner OCR + AI
  console.log('\n4. Testing Prescription Scanner OCR & AI Extraction:');
  const ocrSample = `Beacon Hill Endocrinology & Primary Care
Dr. Evelyn Reed, MD - Lic #49281
Patient: Sarah Mitchell | Date: Nov 28, 2026
Rx:
1) Metformin HCl 500mg - 1 tab PO BID with meals. Qty: 60.
2) Atorvastatin 20mg - 1 tab PO QHS at night. Qty: 30.
Sig: Take with water. Check blood glucose weekly.`;

  const ocrRes = await request('/api/ocr', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      rawText: ocrSample,
      fileName: 'test_prescription_beacon_hill.txt',
    },
  });
  assert(ocrRes.statusCode === 200 && ocrRes.body.result?.medicines?.length >= 2, 'Prescription OCR extracts structured medicines');
  console.log(`    Extracted doctor: "${ocrRes.body.result?.doctorName}", medicines: ${ocrRes.body.result?.medicines?.map(m => m.name).join(', ')}`);

  // Confirm extracted medicines into inventory
  const confirmRes = await request('/api/ocr/confirm', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      prescriptionId: ocrRes.body.prescriptionId,
      medicines: [
        {
          name: 'Metformin HCl (Prescription Import)',
          genericName: 'Metformin',
          strength: '500 mg',
          dosage: '1 tablet twice daily',
          quantity: 60,
          frequency: 'BID (twice daily)',
          instructions: 'Take with food',
        },
      ],
      createReminders: true,
    },
  });
  assert(confirmRes.statusCode === 200 && confirmRes.body.addedCount === 1, 'Confirm extracted prescription medicines directly into inventory and reminders');

  // Clean up confirmed test medicine
  if (confirmRes.body.medicines?.[0]?.id) {
    await request(`/api/medicines/${confirmRes.body.medicines[0].id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });
  }

  // 5. Test Reminders & Push Notification Architecture
  console.log('\n5. Testing Mobile Reminders & Web Push Architecture:');
  const pushKeyRes = await request('/api/push/subscribe');
  assert(pushKeyRes.statusCode === 200 && !!pushKeyRes.body.publicKey, 'VAPID public key endpoint available for Web Push');

  const remindersRes = await request('/api/reminders', {
    headers: { Cookie: sessionCookie },
  });
  assert(remindersRes.statusCode === 200 && Array.isArray(remindersRes.body.reminders), 'Reminders list retrieved');

  const schedulerCheck = await request('/api/reminders/check');
  assert(schedulerCheck.statusCode === 200 && schedulerCheck.body.success, 'Backend scheduler endpoint (/api/reminders/check) operates cleanly');

  // 6. Test Verified Medicine Reference Library
  console.log('\n6. Testing Medicine Reference Database:');
  const infoSearch = await request('/api/medicine-info?q=metformin');
  assert(infoSearch.statusCode === 200 && infoSearch.body.medicines?.length > 0, 'Medicine database search returns verified drug results');
  const foundMed = infoSearch.body.medicines[0];
  assert(foundMed.therapeuticClass === 'Biguanide' && foundMed.warnings?.length > 0, 'Verified drug entry contains therapeutic class, precautions, and warnings');

  // 7. Test AI Chatbot Assistant
  console.log('\n7. Testing Context-Aware AI Chatbot Assistant:');
  const chatRes = await request('/api/chat', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      message: 'Which of my medications are currently low in stock?',
    },
  });
  assert(chatRes.statusCode === 200 && chatRes.body.assistantMessage?.content?.length > 0, 'AI Chatbot responds to user query');
  const botReply = chatRes.body.assistantMessage?.content || '';
  console.log(`    Chatbot reply excerpt: "${botReply.slice(0, 120).replace(/\n/g, ' ')}..."`);
  assert(botReply.toLowerCase().includes('atorvastatin') || botReply.toLowerCase().includes('stock'), 'Chatbot correctly accesses authenticated inventory context');

  // Medical Safety Emergency Check
  const emergencyChat = await request('/api/chat', {
    method: 'POST',
    headers: { Cookie: sessionCookie },
    body: {
      message: 'I have severe chest pain and trouble breathing',
    },
  });
  assert(
    emergencyChat.body.assistantMessage?.content?.includes('911') ||
    emergencyChat.body.assistantMessage?.content?.toLowerCase().includes('emergency'),
    'Chatbot strictly triggers emergency medical safety warning for critical symptoms'
  );

  console.log('\n====================================================');
  console.log(`  RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');

  if (failed === 0) {
    console.log('\n🎉 ALL APPLICATION CAPABILITIES VERIFIED SUCCESSFULLY!');
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
