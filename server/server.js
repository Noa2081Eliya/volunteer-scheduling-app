/*const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// נתוני מתנדבים ראשוניים (במקום DB כרגע)
let volunteers = [
  { id: 1, name: 'משה כהן', days: ['ראשון', 'שלישי'] },
  { id: 2, name: 'שרה לוי', days: ['שני', 'חמישי'] }
];

// נתוני שיבוץ ראשוניים
let scheduling = {
  ראשון: null,
  שני: null,
  שלישי: null,
  רביעי: null,
  חמישי: null
};

// --- מסלולים (Routes) ---

// 1. שליפת כל המתנדבים
app.get('/api/volunteers', (req, res) => {
  res.json(volunteers);
});

// 2. הוספת מתנדב חדש
app.post('/api/volunteers', (req, res) => {
  const newVolunteer = { id: Date.now(), ...req.body };
  volunteers.push(newVolunteer);
  res.status(201).json(newVolunteer);
});

// 3. שליפת השיבוץ
app.get('/api/scheduling', (req, res) => {
  res.json(scheduling);
});

// 4. עדכון שיבוץ ליום מסוים
app.post('/api/scheduling', (req, res) => {
  const { day, volunteer } = req.body;
  scheduling[day] = volunteer;
  res.json(scheduling);
});

// 5. איפוס שיבוץ
app.delete('/api/scheduling', (req, res) => {
  scheduling = { ראשון: null, שני: null, שלישי: null, רביעי: null, חמישי: null };
  res.json(scheduling);
});

// הרצת השרת
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// עדכון מתנדב קיים
app.put('/api/volunteers/:id', (req, res) => {
  const { id } = req.params;
  const updatedVolunteer = req.body;

  const index = volunteers.findIndex(v => v.id == id);
  if (index === -1) {
    return res.status(404).json({ message: 'Volunteer not found' });
  }

  volunteers[index] = { ...volunteers[index], ...updatedVolunteer };
  res.json(volunteers[index]);
});*/

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = 3000;

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());

// --- קריאת נתונים קיימים מהקבצים ---
let volunteers = [];
let scheduling = {
  ראשון: null,
  שני: null,
  שלישי: null,
  רביעי: null,
  חמישי: null
};

// אם יש קובץ volunteers.json — נטען אותו
if (fs.existsSync('volunteers.json')) {
  volunteers = JSON.parse(fs.readFileSync('volunteers.json', 'utf8'));
} else {
  // נתוני ברירת מחדל
  volunteers = [
    { id: 1, name: 'משה כהן', days: ['ראשון', 'שלישי'] },
    { id: 2, name: 'שרה לוי', days: ['שני', 'חמישי'] }
  ];
}

// אם יש קובץ scheduling.json — נטען אותו
if (fs.existsSync('scheduling.json')) {
  scheduling = JSON.parse(fs.readFileSync('scheduling.json', 'utf8'));
}

// --- פונקציות עזר ---
function saveToFile(fileName, data) {
  fs.writeFileSync(fileName, JSON.stringify(data, null, 2), 'utf8');
}

// --- Routes ---

// 1️⃣ שליפת כל המתנדבים
app.get('/api/volunteers', (req, res) => {
  res.json(volunteers);
});

// 2️⃣ שליפת מתנדב לפי ID
app.get('/api/volunteers/:id', (req, res) => {
  const id = Number(req.params.id);
  const volunteer = volunteers.find(v => v.id === id);
  if (volunteer) {
    res.json(volunteer);
  } else {
    res.status(404).json({ message: 'Volunteer not found' });
  }
});

// 3️⃣ הוספת מתנדב חדש
app.post('/api/volunteers', (req, res) => {
  const newVolunteer = { id: Date.now(), ...req.body };
  volunteers.push(newVolunteer);
  saveToFile('volunteers.json', volunteers);
  res.status(201).json(newVolunteer);
});

// 4️⃣ עדכון מתנדב קיים
app.put('/api/volunteers/:id', (req, res) => {
  const id = Number(req.params.id);
  const updatedVolunteer = req.body;
  const index = volunteers.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Volunteer not found' });
  }
  volunteers[index] = { ...volunteers[index], ...updatedVolunteer };
  saveToFile('volunteers.json', volunteers);
  res.json(volunteers[index]);
});

// 5️⃣ שליפת השיבוץ
app.get('/api/scheduling', (req, res) => {
  res.json(scheduling);
});

// 6️⃣ עדכון שיבוץ ליום מסוים
app.post('/api/scheduling', (req, res) => {
  const { day, volunteer } = req.body;
  scheduling[day] = volunteer;
  console.log('📁 שמירה לקובץ scheduling.json', scheduling);

  saveToFile('scheduling.json', scheduling);
  res.json(scheduling);
});

// 7️⃣ איפוס שיבוץ
app.delete('/api/scheduling', (req, res) => {
  scheduling = { ראשון: null, שני: null, שלישי: null, רביעי: null, חמישי: null };
  saveToFile('scheduling.json', scheduling);
  res.json(scheduling);
});

// מחיקת מתנדב לפי ID
app.delete('/api/volunteers/:id', (req, res) => {
  const { id } = req.params;
  const index = volunteers.findIndex(v => v.id == id);
  if (index === -1) {
    return res.status(404).json({ message: 'Volunteer not found' });
  }

  volunteers.splice(index, 1);
  res.json({ message: 'Volunteer deleted successfully' });
});

// --- הפעלת השרת ---
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});



