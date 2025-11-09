#!/usr/bin/env node

const axios = require('axios');

async function verifyDeployment() {
  console.log('🔍 Verifying Faculty Bridge deployment...\n');

  const tests = [
    {
      name: 'Frontend Health',
      url: 'http://localhost:3000',
      expected: 200
    },
    {
      name: 'Backend Health',
      url: 'http://localhost:4000/health',
      expected: 200
    },
    {
      name: 'Student Login',
      url: 'http://localhost:4000/api/auth/login',
      method: 'POST',
      data: {
        usernameOrEmail: 'alice@example.edu',
        password: 'Student@123'
      },
      expected: 200
    },
    {
      name: 'Faculty Login',
      url: 'http://localhost:4000/api/auth/login',
      method: 'POST',
      data: {
        usernameOrEmail: 'f001',
        password: 'Faculty@123'
      },
      expected: 200
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const config = {
        method: test.method || 'GET',
        url: test.url,
        timeout: 5000
      };

      if (test.data) {
        config.data = test.data;
        config.headers = { 'Content-Type': 'application/json' };
      }

      const response = await axios(config);
      
      if (response.status === test.expected) {
        console.log(`✅ ${test.name}: PASSED`);
        passed++;
      } else {
        console.log(`❌ ${test.name}: FAILED (Status: ${response.status})`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${test.name}: FAILED (${error.message})`);
      failed++;
    }
  }

  console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);

  if (failed === 0) {
    console.log('🎉 All tests passed! Faculty Bridge is ready to use.');
    console.log('\n🌐 Access the application at: http://localhost:3000');
    console.log('👥 Test accounts:');
    console.log('   Student: alice@example.edu / Student@123');
    console.log('   Faculty: f001 / Faculty@123');
    console.log('   Admin: admin / Admin@123');
  } else {
    console.log('⚠️  Some tests failed. Please check the logs and try again.');
    process.exit(1);
  }
}

if (require.main === module) {
  verifyDeployment().catch(error => {
    console.error('💥 Verification failed:', error.message);
    process.exit(1);
  });
}

module.exports = verifyDeployment;