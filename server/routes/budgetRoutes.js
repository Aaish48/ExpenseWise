const router = require('express').Router();
const ctrl = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idRule, periodRules } = require('../validators/commonValidators');
const { budgetRules } = require('../validators/budgetValidators');

router.use(protect);

router.route('/')
  .post(budgetRules, validate, ctrl.create)
  .get(periodRules, validate, ctrl.list);

router.route('/:id')
  .put(idRule, budgetRules, validate, ctrl.update)
  .delete(idRule, validate, ctrl.remove);

module.exports = router;
