const express = require('express');
const { requireAuth, requireTier } = require('../middleware/auth');
const { createProduct, getAllProducts, updateProduct, deleteProduct , uploadProductImage } = require('../controllers/productController');
const fileUpload = require("express-fileupload");


const router = express.Router();
router.use(fileUpload({
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
}));

router.use(requireAuth, requireTier('free', 'premium', 'business', 'enterprise'));
router.get('/', getAllProducts);
router.post('/', createProduct);
router.patch('/:id', updateProduct);
router.delete('/:id', deleteProduct);
router.post('/:id/upload-image',uploadProductImage);

module.exports = router;
