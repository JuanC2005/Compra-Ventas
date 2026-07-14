const router = require('express').Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.post('/', orderController.checkout);
router.get('/', orderController.myOrders);
router.get('/:id', orderController.detail);

module.exports = router;
