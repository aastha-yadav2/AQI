/**
 * Live API Verification Script — Phase 4
 * Tests all endpoints on the deployed Render backend.
 * Run with: node tests/integration/live-api-verify.mjs
 */

const BASE = 'https://aqi-1pax.onrender.com/api';

const results = [];

async function testEndpoint(label, method, path, body = null, headers = {}) {
  const url = `${BASE}${path}`;
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
  };
  if (body) opts.body = JSON.stringify(body);

  const start = Date.now();
  try {
    const res = await fetch(url, opts);
    const latency = Date.now() - start;
    let data;
    try { data = await res.json(); } catch { data = null; }
    const corsHeader = res.headers.get('access-control-allow-origin');
    const passed = res.ok;
    results.push({ label, method, path, status: res.status, latency, corsHeader, passed });
    const icon = passed ? '✅' : '❌';
    console.log(`${icon} [${res.status}] ${method} ${path} — ${latency}ms | CORS: ${corsHeader || 'none'}`);
    if (!passed) console.log('   Error body:', JSON.stringify(data).slice(0, 200));
  } catch (err) {
    const latency = Date.now() - start;
    results.push({ label, method, path, status: 'ERR', latency, error: err.message, passed: false });
    console.log(`❌ [ERR] ${method} ${path} — ${latency}ms | ${err.message}`);
  }
}

console.log('\n🌐 BreatheWise Live API Verification');
console.log('=' .repeat(60));
console.log(`Backend: ${BASE}`);
console.log('=' .repeat(60));

await testEndpoint('Health', 'GET', '/health');
await testEndpoint('Profile GET', 'GET', '/profile');
await testEndpoint('Habits GET', 'GET', '/habits');
await testEndpoint('Weekly Insights', 'GET', '/weekly-insights');
await testEndpoint('Community Challenges', 'GET', '/community-challenges');
await testEndpoint('Profile Presets', 'GET', '/profiles/presets');
await testEndpoint('Location Search (Delhi)', 'GET', '/locations/search?q=Delhi');
await testEndpoint('Location Search (empty)', 'GET', '/locations/search');
await testEndpoint('Environment (default)', 'GET', '/environment');
await testEndpoint('Environment (custom coords)', 'GET', '/environment?lat=19.076&lon=72.877&name=Mumbai');
await testEndpoint('Environment (demo high_pollution)', 'GET', '/environment?demo=true&scenario=high_pollution');
await testEndpoint('Weather (default)', 'GET', '/weather');
await testEndpoint('Indoor GET (default)', 'GET', '/indoor-recommendations');
await testEndpoint('Daily Plan POST (empty)', 'POST', '/daily-plan', {});
await testEndpoint('Daily Plan POST (demo)', 'POST', '/daily-plan', { demoScenario: 'moderate_pollution', forceDemo: true });
await testEndpoint('What-If POST', 'POST', '/what-if', {
  activity: 'Evening basketball',
  plannedTime: '6 PM',
  durationMinutes: 60,
  location: 'Outdoor court, Delhi',
  transportMode: 'walking',
});
await testEndpoint('Indoor POST', 'POST', '/indoor-recommendations', {
  homeType: 'apartment',
  roomSizeSqFt: 300,
  ventilationAvailability: 'single_window',
  hasAirPurifier: false,
  cookingFuel: 'lpg_gas',
  indoorSmokingExposure: false,
  budget: 'low',
  householdMembers: 3,
  hasSensitiveMembers: false,
  outdoorAqi: 150,
});
await testEndpoint('AI Chat POST', 'POST', '/ai-chat', {
  message: 'Is it safe to run outside today in Delhi?',
});
await testEndpoint('Habit Toggle POST', 'POST', '/habits/toggle', {
  userId: 'default-user',
  actionId: 'live-test-action',
  actionTitle: 'Live API test habit',
  category: 'CHANGE',
  completed: true,
});
await testEndpoint('Community Action POST', 'POST', '/community-challenges/action', {
  challengeId: 'shared-commute',
});

// Validation failure cases
await testEndpoint('What-If POST (missing activity) — expect 400', 'POST', '/what-if', {
  plannedTime: '6 PM',
  durationMinutes: 60,
  location: 'Park',
  transportMode: 'walking',
});
await testEndpoint('AI Chat POST (empty message) — expect 400', 'POST', '/ai-chat', { message: '' });
await testEndpoint('Community Action (bad ID) — expect 404', 'POST', '/community-challenges/action', {
  challengeId: 'does-not-exist-xyz',
});

const total = results.length;
const passed = results.filter((r) => r.passed).length;
const failed = total - passed;

console.log('\n' + '=' .repeat(60));
console.log(`📊 Results: ${passed}/${total} passed | ${failed} failed`);
const avgLatency = Math.round(results.reduce((s, r) => s + (r.latency || 0), 0) / total);
console.log(`⏱  Average latency: ${avgLatency}ms`);
if (failed > 0) {
  console.log('\nFailed endpoints:');
  results.filter((r) => !r.passed).forEach((r) => console.log(`  ❌ ${r.method} ${r.path} — ${r.status}`));
}
console.log('=' .repeat(60));
