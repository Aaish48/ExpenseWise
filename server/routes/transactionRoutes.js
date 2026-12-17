const router = require('express').Router();
const ctrl = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idRule } = require('../validators/commonValidators');
const { transactionRules, listRules } = require('../validators/transactionValidators');

router.use(protect); // every transaction route needs a valid token

router.route('/')
  .post(transactionRules, validate, ctrl.create)
  .get(listRules, validate, ctrl.list);

router.route('/:id')
  .get(idRule, validate, ctrl.getOne)
  .put(idRule, transactionRules, validate, ctrl.update)
  .delete(idRule, validate, ctrl.remove);

module.exports = router;
