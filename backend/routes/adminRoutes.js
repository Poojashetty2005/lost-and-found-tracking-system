const express = require('express');
const {
  getUsers,
  setUserStatus,
  setUserRole,
  deleteUser,
  deleteReport,
  getDashboardStats,
  getDatabaseStats,
  exportReportsCsv,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.put('/users/:id/status', setUserStatus);
router.put('/users/:id/role', setUserRole);
router.delete('/users/:id', deleteUser);

router.delete('/reports/:itemType/:id', deleteReport);
router.get('/reports/export', exportReportsCsv);

router.get('/analytics/dashboard', getDashboardStats);
router.get('/analytics/database', getDatabaseStats);

module.exports = router;
