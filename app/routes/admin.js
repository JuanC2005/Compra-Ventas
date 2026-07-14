const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(authenticate, isAdmin);

router.get('/dashboard', adminController.dashboard);

router.get('/products', adminController.listProducts);
router.post('/products', upload.single('image'), adminController.createProduct);
router.put('/products/:id', upload.single('image'), adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

router.get('/orders', adminController.listOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);

router.get('/users', adminController.listUsers);

router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.post('/upload', upload.single('image'), adminController.uploadImage);

module.exports = router;
