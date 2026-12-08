const router = require('express').Router();
const controller = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.post('/', authGuard, authorize('customer'), validateParcel, controller.bookParcel);
router.get('/my', authGuard, authorize('customer'), controller.myParcels);
router.patch('/:id/cancel', authGuard, controller.cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent'), controller.updateStatus);
module.exports = router;
