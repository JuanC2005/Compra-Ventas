const router = require('express').Router();
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/', cartController.index);
router.post('/', cartController.add);
router.put('/:id', cartController.update);
router.delete('/:id', cartController.remove);

module.exports = router;
