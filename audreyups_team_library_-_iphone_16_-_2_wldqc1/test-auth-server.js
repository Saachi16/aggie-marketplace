// Simple test script to check if auth server is working
const testAuthServer = async () => {
  console.log('🧪 Testing Auth Server Connection...\n');
  
  try {
    // Test 1: Check if server is responding
    console.log('1. Testing server connection...');
    const response = await fetch('http://localhost:4001/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'testuser',
        schoolEmail: 'test@tamu.edu',
        password: 'testpassword123',
      }),
    });
    
    console.log(`✅ Server responded with status: ${response.status}`);
    
    const data = await response.json();
    console.log('📄 Response data:', data);
    
    if (data.success) {
      console.log('✅ Registration endpoint is working!');
    } else {
      console.log('❌ Registration failed:', data.error);
    }
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Make sure auth server is running: npm run start:auth-server');
    console.log('2. Check if port 4001 is available');
    console.log('3. Verify no firewall is blocking the connection');
  }
};

// Run the test
testAuthServer();
