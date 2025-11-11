const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();

// Get all published admissions for admin
router.get('/admin/published-admissions', async (req, res) => {
  try {
    const admissionsSnapshot = await db.collection('admissions')
      .where('status', '==', 'published')
      .get();

    const admissions = [];
    admissionsSnapshot.forEach(doc => {
      admissions.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.status(200).json(admissions);
  } catch (error) {
    console.error('Error fetching published admissions:', error);
    res.status(500).json({ error: 'Failed to fetch published admissions' });
  }
});

// Institution publishes admissions
router.post('/institution/publish-admissions', async (req, res) => {
  try {
    const { institutionId, programId, admissionData } = req.body;

    // Create admission record
    const admissionRef = await db.collection('admissions').add({
      institutionId,
      programId,
      ...admissionData,
      status: 'published',
      publishedAt: new Date(),
      approvedByAdmin: false // Admin needs to approve
    });

    res.status(200).json({ 
      message: 'Admissions published successfully', 
      admissionId: admissionRef.id 
    });
  } catch (error) {
    console.error('Error publishing admissions:', error);
    res.status(500).json({ error: 'Failed to publish admissions' });
  }
});

// Admin approves admissions
router.put('/admin/approve-admissions/:admissionId', async (req, res) => {
  try {
    const { admissionId } = req.params;

    await db.collection('admissions').doc(admissionId).update({
      approvedByAdmin: true,
      approvedAt: new Date()
    });

    res.status(200).json({ message: 'Admissions approved successfully' });
  } catch (error) {
    console.error('Error approving admissions:', error);
    res.status(500).json({ error: 'Failed to approve admissions' });
  }
});

module.exports = router;