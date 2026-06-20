const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const SECRET_KEY = 'your_super_secret_key_change_me';
const USERS_FILE = path.join(__dirname, 'users.json');
const TRIPS_FILE = path.join(__dirname, 'trips.json');
const HAZARDS_FILE = path.join(__dirname, 'hazards.json');

const readUsers = () => {
    try {
        if (!fs.existsSync(USERS_FILE)) {
            fs.writeFileSync(USERS_FILE, '[]');
        }
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        const users = JSON.parse(data);
        
        // Auto-seed demo user if not present
        if (users.length === 0 || !users.some(u => u.email === 'rohan@algo-rhythm.lk')) {
            const demoPasswordHash = bcrypt.hashSync('ceylon2026', 10);
            users.push({
                id: 'demo-user-id',
                name: 'Rohan Fernando',
                email: 'rohan@algo-rhythm.lk',
                password: demoPasswordHash,
                isAdmin: true
            });
            fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
        }
        return users;
    } catch (err) {
        console.error("Error reading users.json", err);
        return [];
    }
};

// Helper function to write users
const writeUsers = (users) => {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

// Helper function to read trips
const readTrips = () => {
    try {
        if (!fs.existsSync(TRIPS_FILE)) {
            fs.writeFileSync(TRIPS_FILE, '[]');
        }
        const data = fs.readFileSync(TRIPS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading trips.json", err);
        return [];
    }
};

// Helper function to write trips
const writeTrips = (trips) => {
    fs.writeFileSync(TRIPS_FILE, JSON.stringify(trips, null, 2));
};

// Helper function to read hazards
const readHazards = () => {
    try {
        if (!fs.existsSync(HAZARDS_FILE)) {
            fs.writeFileSync(HAZARDS_FILE, '[]');
        }
        const data = fs.readFileSync(HAZARDS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading hazards.json", err);
        return [];
    }
};

// Helper function to write hazards
const writeHazards = (hazards) => {
    fs.writeFileSync(HAZARDS_FILE, JSON.stringify(hazards, null, 2));
};

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access token required' });
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// Signup Route
app.post('/api/signup', async (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const users = readUsers();
    
    // Check if user exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'Email already registered.' });
    }

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password: hashedPassword
        };
        
        users.push(newUser);
        writeUsers(users);
        
        // Generate JWT
        const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name, isAdmin: newUser.isAdmin || false }, SECRET_KEY, { expiresIn: '24h' });
        
        res.status(201).json({ message: 'User created successfully', token, user: { id: newUser.id, name: newUser.name, email: newUser.email, isAdmin: newUser.isAdmin || false } });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    const users = readUsers();
    
    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials.' });
    }

    try {
        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        
        // Generate JWT
        const token = jwt.sign({ id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin || false }, SECRET_KEY, { expiresIn: '24h' });
        
        res.json({ message: 'Login successful', token, user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin || false } });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// Save user trip itinerary
app.post('/api/trips', authenticateToken, (req, res) => {
    const { tripForm, itineraryData } = req.body;
    const userId = req.user.id;
    
    const trips = readTrips();
    const existingIndex = trips.findIndex(t => t.userId === userId);
    
    const newTrip = {
        userId,
        tripForm,
        itineraryData,
        updatedAt: new Date().toISOString()
    };
    
    if (existingIndex > -1) {
        trips[existingIndex] = newTrip;
    } else {
        trips.push(newTrip);
    }
    
    writeTrips(trips);
    res.json({ message: 'Trip persisted successfully', trip: newTrip });
});

// Get user trip itinerary
app.get('/api/trips', authenticateToken, (req, res) => {
    const userId = req.user.id;
    const trips = readTrips();
    const userTrip = trips.find(t => t.userId === userId);
    
    if (!userTrip) {
        return res.json({ tripForm: null, itineraryData: null });
    }
    res.json(userTrip);
});

// --- Hazard Moderation Routes ---

// Submit a new hazard (public/authenticated)
app.post('/api/hazards', authenticateToken, (req, res) => {
    const { type, description, location } = req.body;
    const hazards = readHazards();
    
    const newHazard = {
        id: Date.now().toString(),
        userId: req.user.id,
        userName: req.user.name,
        type,
        description,
        location,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    hazards.push(newHazard);
    writeHazards(hazards);
    res.status(201).json({ message: 'Hazard reported and pending approval', hazard: newHazard });
});

// Get active/approved hazards (public)
app.get('/api/hazards/active', (req, res) => {
    const hazards = readHazards();
    const activeHazards = hazards.filter(h => h.status === 'approved');
    res.json(activeHazards);
});

// Get pending hazards (admin only)
app.get('/api/hazards/pending', authenticateToken, (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admin access required' });
    const hazards = readHazards();
    const pendingHazards = hazards.filter(h => h.status === 'pending');
    res.json(pendingHazards);
});

// Approve a hazard (admin only)
app.put('/api/hazards/:id/approve', authenticateToken, (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admin access required' });
    const hazards = readHazards();
    const hazard = hazards.find(h => h.id === req.params.id);
    if (!hazard) return res.status(404).json({ error: 'Hazard not found' });
    
    hazard.status = 'approved';
    writeHazards(hazards);
    res.json({ message: 'Hazard approved', hazard });
});

// Reject a hazard (admin only)
app.put('/api/hazards/:id/reject', authenticateToken, (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admin access required' });
    const hazards = readHazards();
    const hazard = hazards.find(h => h.id === req.params.id);
    if (!hazard) return res.status(404).json({ error: 'Hazard not found' });
    
    hazard.status = 'rejected';
    writeHazards(hazards);
    res.json({ message: 'Hazard rejected', hazard });
});

// Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
