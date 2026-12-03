// FUWEI LOGISTICS - Pilot Backend - Week 1 + 2
// Run: node server.js
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// --- DATA - 103 Trucks, Pilot = Team 3 Only ---
let trucks = [
  { plate: 'AYE01XC', driver: 'Yusuf Abubakar', assistant: 'A001', team: 'Team 3', manager: 'Olaf', singleTank: false },
  { plate: 'AYE02XC', driver: 'Musbahu Bala', assistant: 'A002', team: 'Team 3', manager: 'Olaf', singleTank: false },
  { plate: 'AYE03XC', driver: 'Driver 3', assistant: 'A003', team: 'Team 3', manager: 'Olaf', singleTank: false },
  { plate: 'AYE04XC', driver: 'Driver 4', assistant: 'A004', team: 'Team 3', manager: 'Olaf', singleTank: false },
  { plate: 'AYE05XC', driver: 'Driver 5', assistant: 'A005', team: 'Team 3', manager: 'Olaf', singleTank: false },
  // Add rest of 40 Team 3 trucks here from Excel
  // Single Tank examples:
  { plate: 'KSH798XA', driver: 'Driver KSH', assistant: 'A006', team: 'Team 3', manager: 'Olaf', singleTank: true },
  { plate: 'AJW726XA', driver: 'Driver AJW726', assistant: 'A007', team: 'Team 3', manager: 'Olaf', singleTank: true },
  { plate: 'AJW727XA', driver: 'Driver AJW727', assistant: 'A008', team: 'Team 3', manager: 'Olaf', singleTank: true },
  { plate: 'AJW728XA', driver: 'Driver AJW728', assistant: 'A009', team: 'Team 3', manager: 'Olaf', singleTank: true },
  { plate: 'AJW729XA', driver: 'Driver AJW729', assistant: 'A010', team: 'Team 3', manager: 'Olaf', singleTank: true },
];

let users = [
  { phone: '09068435601', pin: '1111', name: 'Olaf Ofah', role: 'OLAF' },
  { phone: '08138139733', pin: '2222', name: 'Bright Istifanus Pedon', role: 'SUB' },
  { phone: '08108703608', pin: '3333', name: 'Hossana Mohadapwa Linus', role: 'SUB' },
  { phone: '08107423939', pin: '4444', name: 'Monday James Emiko', role: 'SUB' },
  { phone: 'A001', pin: '5555', name: 'Assistant A001', role: 'ASSISTANT', truck: 'AYE01XC' },
];

let incidents = [];
let idCounter = 1;

const maskPhone = (p) => p ? p.substring(0,4) + '*' + p.substring(p.length-4) : '';

// Login
app.post('/login', (req, res) => {
  const { phone, pin } = req.body;
  const u = users.find(x => x.phone === phone && x.pin === pin);
  if (!u) return res.status(401).json({ error: 'Wrong phone / PIN' });
  res.json({ name: u.name, role: u.role, truck: u.truck || null, phone: maskPhone(u.phone) });
});

// Get trucks
app.get('/trucks', (req, res) => res.json(trucks));

// Get incidents - ALL office users see ALL Team 3 incidents
app.get('/incidents', (req, res) => {
  res.json(incidents.slice().reverse());
});

// Create incident - from Assistant App
app.post('/incidents', (req, res) => {
  const inc = {
    id: idCounter++,
    plate: req.body.plate,
    driver: req.body.driver,
    type: req.body.type, // PANIC, THEFT, ACCIDENT, BREAKDOWN, FUEL
    subType: req.body.subType || '',
    brand: req.body.brand || '',
    tyreSize: req.body.tyreSize || '',
    whichTyre: req.body.whichTyre || '',
    tyreNumber: req.body.tyreNumber || '',
    note: req.body.note || '',
    photoCount: req.body.photoCount || 0,
    location: req.body.location || 'Lagos-Ibadan Exp.',
    time: new Date().toLocaleString('en-NG'),
    status: 'NEW', // NEW -> HANDLING -> ASSIGNED -> RESOLVED
    handler: 'Olaf', // Default handler is Olaf
    assignedTo: null,
    notes: [],
  };
  incidents.push(inc);
  console.log('NEW INCIDENT:', inc.type, inc.plate);
  // TODO Week 1: Send WhatsApp / SMS here via Termii / Twilio
  res.json(inc);
});

// Olaf assigns to Sub - ONLY Olaf can do this
app.post('/incidents/:id/assign', (req, res) => {
  const inc = incidents.find(x => x.id == req.params.id);
  if (!inc) return res.status(404).json({ error: 'Not found' });
  if (req.body.requesterRole !== 'OLAF') {
    return res.status(403).json({ error: 'Only Olaf can assign' });
  }
  inc.assignedTo = req.body.assignTo; // Bright / Hossana / Monday
  inc.handler = req.body.assignTo;
  inc.status = 'ASSIGNED';
  res.json(inc);
});

// Sub adds note for Olaf - Subs CANNOT call, only note
app.post('/incidents/:id/note', (req, res) => {
  const inc = incidents.find(x => x.id == req.params.id);
  if (!inc) return res.status(404).json({ error: 'Not found' });
  inc.notes.push({ from: req.body.from, text: req.body.text, time: new Date().toLocaleTimeString() });
  res.json(inc);
});

// Sub reports back to Olaf
app.post('/incidents/:id/report-back', (req, res) => {
  const inc = incidents.find(x => x.id == req.params.id);
  inc.status = 'HANDLING';
  inc.handler = 'Olaf';
  inc.notes.push({ from: req.body.from, text: 'Reported back to Olaf: ' + (req.body.text || ''), time: new Date().toLocaleTimeString() });
  res.json(inc);
});

// Olaf marks resolved - ONLY Olaf
app.post('/incidents/:id/resolve', (req, res) => {
  const inc = incidents.find(x => x.id == req.params.id);
  if (req.body.requesterRole !== 'OLAF') return res.status(403).json({ error: 'Only Olaf can resolve' });
  inc.status = 'RESOLVED';
  inc.assignedTo = null;
  res.json(inc);
});

app.listen(3000, () => console.log('FUWEI Backend running on http://localhost:3000'));