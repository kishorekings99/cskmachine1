const http = require('http');

const request = (path, method, data, token) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
};

async function test() {
    console.log('--- Starting Backend Verification ---\n');

    // 1. Admin Login
    console.log('1. Admin Login');
    const adminRes = await request('/api/auth/login', 'POST', {
        email: 'admin@example.com',
        password: 'password123',
    });
    if (adminRes.status !== 200) throw new Error('Admin Login Failed');
    const adminToken = adminRes.body.token;
    console.log('   Success. Token received.\n');

    // 2. Create Facility
    console.log('2. Create Facility');
    const facilityRes = await request('/api/facilities', 'POST', {
        name: 'HQ Office',
        location: 'Bangalore',
    }, adminToken);
    if (facilityRes.status !== 201) throw new Error('Create Facility Failed: ' + JSON.stringify(facilityRes.body));
    const facilityId = facilityRes.body.id;
    console.log(`   Success. Facility ID: ${facilityId}\n`);

    // 3. Register Machine
    console.log('3. Register Machine');
    const machineRes = await request('/api/machines', 'POST', {
        name: 'Coffee Machine 01',
        facilityId: facilityId,
    }, adminToken);
    if (machineRes.status !== 201) throw new Error('Register Machine Failed: ' + JSON.stringify(machineRes.body));
    const machineId = machineRes.body.id;
    console.log(`   Success. Machine ID: ${machineId}\n`);

    // 4. Update Machine Status
    console.log('4. Update Machine Status');
    const updateRes = await request(`/api/machines/${machineId}/status`, 'PATCH', {
        status: 'MAINTENANCE',
        maintenanceReason: 'Cleaning',
    }, adminToken);
    if (updateRes.status !== 200) throw new Error('Update Machine Failed');
    console.log('   Success. Machine status updated to MAINTENANCE.\n');

    // 5. User Login
    console.log('5. User Login');
    const userRes = await request('/api/auth/user-login', 'POST', {
        mobile: '9988776655',
    });
    if (userRes.status !== 200) throw new Error('User Login Failed');
    const userToken = userRes.body.token;
    console.log('   Success. User Token received.\n');

    // 6. Get Recipes
    console.log('6. Get Recipes');
    const recipesRes = await request('/api/products/recipes', 'GET', null, null);
    if (recipesRes.status !== 200) throw new Error('Get Recipes Failed');
    console.log(`   Success. Received ${recipesRes.body.length} recipes.\n`);

    // 7. Save Preference
    console.log('7. Save Preference');
    const prefRes = await request('/api/products/preferences', 'POST', {
        decoctionLevel: 7,
        presetName: 'Strong',
    }, userToken);
    if (prefRes.status !== 201) throw new Error('Save Preference Failed: ' + JSON.stringify(prefRes.body));
    console.log('   Success. Preference saved.\n');

    // 8. Get Preferences
    console.log('8. Get Preferences');
    const getPrefRes = await request('/api/products/preferences', 'GET', null, userToken);
    if (getPrefRes.status !== 200) throw new Error('Get Preferences Failed');
    console.log(`   Success. Retrieved ${getPrefRes.body.length} preferences.\n`);

    console.log('--- Verification Complete: ALL TESTS PASSED ---');
}

test().catch((e) => {
    console.error('\nTEST FAILED:', e.message);
    process.exit(1);
});
