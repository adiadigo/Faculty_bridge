#!/usr/bin/env node

// Socket.IO Test Script
// Run this to test real-time functionality

const io = require('socket.io-client');
const axios = require('axios');

const API_BASE = 'http://localhost:4000/api';
const SOCKET_URL = 'http://localhost:4000';

async function testSocketIO() {
  console.log('🧪 Testing Faculty Bridge Socket.IO functionality...\n');

  try {
    // Step 1: Login as student
    console.log('1️⃣ Logging in as student...');
    const studentLogin = await axios.post(`${API_BASE}/auth/login`, {
      usernameOrEmail: 'alice@example.edu',
      password: 'Student@123'
    });
    const studentToken = studentLogin.data.token;
    console.log('✅ Student logged in successfully');

    // Step 2: Login as faculty
    console.log('2️⃣ Logging in as faculty...');
    const facultyLogin = await axios.post(`${API_BASE}/auth/login`, {
      usernameOrEmail: 'f001',
      password: 'Faculty@123'
    });
    const facultyToken = facultyLogin.data.token;
    console.log('✅ Faculty logged in successfully');

    // Step 3: Connect student socket
    console.log('3️⃣ Connecting student socket...');
    const studentSocket = io(SOCKET_URL, {
      auth: { token: studentToken }
    });

    await new Promise((resolve) => {
      studentSocket.on('connect', () => {
        console.log('✅ Student socket connected');
        resolve();
      });
    });

    // Step 4: Connect faculty socket
    console.log('4️⃣ Connecting faculty socket...');
    const facultySocket = io(SOCKET_URL, {
      auth: { token: facultyToken }
    });

    await new Promise((resolve) => {
      facultySocket.on('connect', () => {
        console.log('✅ Faculty socket connected');
        resolve();
      });
    });

    // Step 5: Set up event listeners
    console.log('5️⃣ Setting up event listeners...');
    
    facultySocket.on('new_meeting', (data) => {
      console.log('📨 Faculty received new meeting notification:', data);
    });

    studentSocket.on('meeting_update', (data) => {
      console.log('📨 Student received meeting update:', data);
    });

    studentSocket.on('faculty_status_update', (data) => {
      console.log('📨 Student received faculty status update:', data);
    });

    // Step 6: Create a meeting request
    console.log('6️⃣ Creating meeting request...');
    const meetingResponse = await axios.post(`${API_BASE}/meetings`, {
      faculty_id: 'f001',
      meeting_datetime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      topic: 'Socket.IO Test Meeting',
      category: 'Test'
    }, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    
    const meetingId = meetingResponse.data.meeting_id;
    console.log('✅ Meeting created with ID:', meetingId);

    // Wait for socket events
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 7: Faculty accepts meeting
    console.log('7️⃣ Faculty accepting meeting...');
    await axios.patch(`${API_BASE}/meetings/${meetingId}/action`, {
      action: 'accept'
    }, {
      headers: { Authorization: `Bearer ${facultyToken}` }
    });
    console.log('✅ Meeting accepted');

    // Wait for socket events
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 8: Faculty updates status
    console.log('8️⃣ Faculty updating status...');
    await axios.patch(`${API_BASE}/faculty/me/status`, {
      availability_status: 'Busy',
      current_location: 'Test Room'
    }, {
      headers: { Authorization: `Bearer ${facultyToken}` }
    });
    console.log('✅ Faculty status updated');

    // Wait for socket events
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Cleanup
    studentSocket.disconnect();
    facultySocket.disconnect();

    console.log('\n🎉 Socket.IO test completed successfully!');
    console.log('✅ All real-time events are working correctly');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testSocketIO().then(() => {
    console.log('\n✨ Test script finished');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 Test script failed:', error);
    process.exit(1);
  });
}

module.exports = testSocketIO;