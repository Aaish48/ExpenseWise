const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { periodRules } = require('../validators/commonValidators');

router.use(protect);

router.get('/summary', periodRules, validate, ctrl.summary);
router.get('/monthly', periodRules, validate, ctrl.monthly);
router.get('/categories', periodRules, validate, ctrl.categories);
router.get('/recent-transactions', ctrl.recent);

module.exports = router;
