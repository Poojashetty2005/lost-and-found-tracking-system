const express = require('express');
const {
  updateProfile,
  uploadAvatar,
  changePassword,
  toggleBookmark,
  getBookmarks,
  getActivity,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const {
  updateProfileValidator,
  changePasswordValidator,
  toggleBookmarkValidator,
} = require('../utils/validators/userValidators');

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfileValidator, validate, updateProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.put('/change-password', changePasswordValidator, validate, changePassword);
router.route('/bookmarks').get(getBookmarks).post(toggleBookmarkValidator, validate, toggleBookmark);
router.get('/activity', getActivity);

module.exports = router;
