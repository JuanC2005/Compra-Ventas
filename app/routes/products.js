const router = require('express').Router();
const productController = require('../controllers/productController');

router.get('/', productController.list);
router.get('/categories', productController.categories);
router.get('/:id', productController.detail);

module.exports = router;
