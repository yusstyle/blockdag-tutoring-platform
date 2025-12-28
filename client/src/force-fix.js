// EMERGENCY FIX - Add this to fix all API calls
console.log('🚨 Applying emergency API fix...');

// Override fetch
const realFetch = window.fetch;
window.fetch = function(url, options) {
  if (typeof url === 'string') {
    // Fix /api/ URLs
    if (url.startsWith('/api/')) {
      url = 'http://localhost:3000' + url;
      console.log('Fixed URL:', url);
    }
    // Fix :5174/api/ URLs
    if (url.includes(':5174/api/')) {
      url = url.replace(':5174/api/', ':3000/api/');
      console.log('Fixed port:', url);
    }
  }
  return realFetch.call(this, url, options);
};

console.log('✅ Emergency fix applied');
