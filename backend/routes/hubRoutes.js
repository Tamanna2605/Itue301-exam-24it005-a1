const router = require('express').Router();
const controller = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
router.get('/', controller.listHubs);
router.patch('/:id', authGuard, authorize('agent'), controller.toggleHub);
module.exports = router;
