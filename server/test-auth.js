const http = require('http');

const post = (path, data) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
                resolve({ status: res.statusCode, body: JSON.parse(body) });
            });
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
};

async function test() {
    console.log('Testing Admin Login...');
    try {
        const adminRes = await post('/api/auth/login', {
            email: 'admin@example.com',
            password: 'password123',
        });
        console.log('Admin Login Status:', adminRes.status);
        console.log('Admin Token:', adminRes.body.token ? 'Received' : 'Missing');

        if (adminRes.status !== 200) {
            console.error('Admin Login Failed:', adminRes.body);
        }
    } catch (e) {
        console.error('Admin Login Error:', e);
    }

    console.log('\nTesting User Login...');
    try {
        const userRes = await post('/api/auth/user-login', {
            mobile: '9876543210',
        });
        console.log('User Login Status:', userRes.status);
        console.log('User Token:', userRes.body.token ? 'Received' : 'Missing');
        console.log('User Role:', userRes.body.role);

        if (userRes.status !== 200) {
            console.error('User Login Failed:', userRes.body);
        }
    } catch (e) {
        console.error('User Login Error:', e);
    }
}

test();
