const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../config/firebase');

// Get all notifications for user
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching notifications for user:', req.user.id);
    
    const notificationsSnapshot = await db.collection('notifications')
      .where('userId', '==', req.user.id)
      .orderBy('createdAt', 'desc')
      .get();
    
    const notifications = [];
    
    for (const doc of notificationsSnapshot.docs) {
      const notificationData = doc.data();
      notifications.push({
        id: doc.id,
        ...notificationData
      });
    }
    
    // If no notifications, return sample data for demo
    if (notifications.length === 0) {
      console.log('No notifications found, returning sample data');
      const sampleNotifications = [
        {
          id: 'notif-001',
          userId: req.user.id,
          type: 'admission',
          title: 'Admission Decision Available',
          message: 'Your admission decision for Computer Science at National University of Lesotho is ready to view.',
          priority: 'high',
          read: false,
          actionUrl: '/student/applications',
          actionText: 'View Decision',
          createdAt: new Date(),
          metadata: {
            applicationId: 'app-001',
            institution: 'National University of Lesotho',
            course: 'Computer Science'
          }
        },
        {
          id: 'notif-002',
          userId: req.user.id,
          type: 'job_match',
          title: 'New Job Match Found',
          message: 'A Software Developer position at Tech Solutions Lesotho matches your qualifications and career interests.',
          priority: 'medium',
          read: false,
          actionUrl: '/student/jobs',
          actionText: 'View Job',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          metadata: {
            jobId: 'job-001',
            company: 'Tech Solutions Lesotho',
            position: 'Software Developer'
          }
        },
        {
          id: 'notif-003',
          userId: req.user.id,
          type: 'application_update',
          title: 'Application Under Review',
          message: 'Your application for Business Administration at Limkokwing University is now under review.',
          priority: 'medium',
          read: true,
          actionUrl: '/student/applications',
          actionText: 'Check Status',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
          metadata: {
            applicationId: 'app-002',
            institution: 'Limkokwing University',
            course: 'Business Administration'
          }
        },
        {
          id: 'notif-004',
          userId: req.user.id,
          type: 'document',
          title: 'Document Verification Complete',
          message: 'Your academic transcripts have been verified and are ready for institution review.',
          priority: 'low',
          read: true,
          actionUrl: '/student/documents',
          actionText: 'View Documents',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          metadata: {
            documentType: 'transcript',
            status: 'verified'
          }
        },
        {
          id: 'notif-005',
          userId: req.user.id,
          type: 'system',
          title: 'Welcome to Career Guidance Platform',
          message: 'Complete your profile to get personalized course and job recommendations.',
          priority: 'low',
          read: true,
          actionUrl: '/student/profile',
          actionText: 'Complete Profile',
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000)
        },
        {
          id: 'notif-006',
          userId: req.user.id,
          type: 'deadline',
          title: 'Application Deadline Approaching',
          message: 'The application deadline for Limkokwing University is in 3 days. Complete your application soon.',
          priority: 'high',
          read: false,
          actionUrl: '/student/courses',
          actionText: 'Apply Now',
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
          metadata: {
            institution: 'Limkokwing University',
            deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
          }
        }
      ];
      return res.json({
        success: true,
        notifications: sampleNotifications
      });
    }
    
    console.log(`Returning ${notifications.length} notifications`);
    res.json({
      success: true,
      notifications: notifications
    });
    
  } catch (error) {
    console.error('Notifications fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notifications'
    });
  }
});

// Mark notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Marking notification as read:', id, 'for user:', req.user.id);
    
    const notificationRef = db.collection('notifications').doc(id);
    const notificationDoc = await notificationRef.get();
    
    if (!notificationDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }
    
    const notificationData = notificationDoc.data();
    
    // Check if notification belongs to user
    if (notificationData.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    await notificationRef.update({
      read: true,
      readAt: new Date()
    });
    
    res.json({
      success: true,
      message: 'Notification marked as read'
    });
    
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read'
    });
  }
});

// Mark all notifications as read
router.put('/read-all', auth, async (req, res) => {
  try {
    console.log('Marking all notifications as read for user:', req.user.id);
    
    const notificationsSnapshot = await db.collection('notifications')
      .where('userId', '==', req.user.id)
      .where('read', '==', false)
      .get();
    
    const batch = db.batch();
    
    notificationsSnapshot.docs.forEach(doc => {
      const notificationRef = db.collection('notifications').doc(doc.id);
      batch.update(notificationRef, {
        read: true,
        readAt: new Date()
      });
    });
    
    await batch.commit();
    
    console.log(`Marked ${notificationsSnapshot.size} notifications as read`);
    
    res.json({
      success: true,
      message: `Marked ${notificationsSnapshot.size} notifications as read`
    });
    
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark all notifications as read'
    });
  }
});

// Delete notification
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Deleting notification:', id, 'for user:', req.user.id);
    
    const notificationRef = db.collection('notifications').doc(id);
    const notificationDoc = await notificationRef.get();
    
    if (!notificationDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }
    
    const notificationData = notificationDoc.data();
    
    // Check if notification belongs to user
    if (notificationData.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    await notificationRef.delete();
    
    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete notification'
    });
  }
});

// Clear all notifications
router.delete('/', auth, async (req, res) => {
  try {
    console.log('Clearing all notifications for user:', req.user.id);
    
    const notificationsSnapshot = await db.collection('notifications')
      .where('userId', '==', req.user.id)
      .get();
    
    const batch = db.batch();
    
    notificationsSnapshot.docs.forEach(doc => {
      const notificationRef = db.collection('notifications').doc(doc.id);
      batch.delete(notificationRef);
    });
    
    await batch.commit();
    
    console.log(`Deleted ${notificationsSnapshot.size} notifications`);
    
    res.json({
      success: true,
      message: `Deleted ${notificationsSnapshot.size} notifications`
    });
    
  } catch (error) {
    console.error('Clear all notifications error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear notifications'
    });
  }
});

// Get unread notifications count
router.get('/unread-count', auth, async (req, res) => {
  try {
    console.log('Fetching unread count for user:', req.user.id);
    
    const unreadSnapshot = await db.collection('notifications')
      .where('userId', '==', req.user.id)
      .where('read', '==', false)
      .get();
    
    res.json({
      success: true,
      count: unreadSnapshot.size
    });
    
  } catch (error) {
    console.error('Unread count error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch unread count'
    });
  }
});

// Create a new notification (for testing or admin use)
router.post('/', auth, async (req, res) => {
  try {
    const { type, title, message, priority, actionUrl, actionText, metadata } = req.body;
    
    if (!type || !title || !message) {
      return res.status(400).json({
        success: false,
        error: 'Type, title, and message are required'
      });
    }
    
    const notificationData = {
      userId: req.user.id,
      type,
      title,
      message,
      priority: priority || 'medium',
      read: false,
      actionUrl: actionUrl || '',
      actionText: actionText || 'View Details',
      metadata: metadata || {},
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const notificationRef = await db.collection('notifications').add(notificationData);
    
    res.json({
      success: true,
      message: 'Notification created successfully',
      notificationId: notificationRef.id
    });
    
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create notification'
    });
  }
});

module.exports = router;