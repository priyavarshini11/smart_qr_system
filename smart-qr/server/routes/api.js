const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { Department, Year, Semester, Subject, Resource, Admin, PushSubscription } = require('../models');
const { sendNotificationToAll } = require('../services/notification');

// File Upload Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/') // Make sure to create this folder
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname))
  }
});
const upload = multer({ storage: storage });

// --- AUTHENTICATION ---
// "The system authenticates simply by verifying that the Password input perfectly matches the Gmail ID input."
router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (email && email === password) {
    // Highly insecure as requested
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// --- STUDENT FLOW (Read-Only) ---
router.get('/departments', async (req, res) => {
  const departments = await Department.find();
  res.json(departments);
});

router.get('/hierarchy/:departmentId', async (req, res) => {
  const years = await Year.find({ departmentId: req.params.departmentId });
  res.json(years);
});

router.get('/semesters/:yearId', async (req, res) => {
  const semesters = await Semester.find({ yearId: req.params.yearId });
  res.json(semesters);
});

router.get('/subjects/:semesterId', async (req, res) => {
  const subjects = await Subject.find({ semesterId: req.params.semesterId });
  res.json(subjects);
});

router.get('/resources/:subjectId', async (req, res) => {
  const resources = await Resource.find({ subjectId: req.params.subjectId, isDeleted: false });
  res.json(resources);
});

// Search API
router.get('/search', async (req, res) => {
  // Simple full fetch for Fuse.js client side, or perform search here
  const resources = await Resource.find({ isDeleted: false }).populate('subjectId');
  const departments = await Department.find();
  res.json({ resources, departments });
});

// --- ADMIN FLOW (CRUD) ---
router.post('/departments', async (req, res) => {
  const { name, colorHex } = req.body;
  const newDept = new Department({ name, colorHex });
  await newDept.save();
  res.json(newDept);
});

router.post('/upload', upload.single('file'), async (req, res) => {
  const { subjectId, title, type, categoryHeading, startDate, endDate, expirationDate, notify } = req.body;
  
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl; // Handle local or external link

  const newResource = new Resource({
    subjectId, title, type, fileUrl, categoryHeading, startDate, endDate, expirationDate
  });

  await newResource.save();

  if (notify === 'true') {
    await sendNotificationToAll({
      title: 'New Resource Uploaded',
      body: `${title} is now available in the Smart Campus Learning System.`
    });
  }

  res.json(newResource);
});

router.patch('/resources/:id/delete', async (req, res) => {
  // Soft Delete
  const resource = await Resource.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  res.json(resource);
});

router.get('/recycle-bin', async (req, res) => {
  const resources = await Resource.find({ isDeleted: true });
  res.json(resources);
});

router.delete('/resources/:id/permanent', async (req, res) => {
  await Resource.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// --- PUSH NOTIFICATION SUBSCRIPTION ---
router.post('/subscribe', async (req, res) => {
  const subscription = req.body;
  const newSub = new PushSubscription(subscription);
  await newSub.save();
  res.status(201).json({});
});

module.exports = router;
