const express = require('express');
const { requireAuth } = require('../middleware/auth');
const  {  getOrders,getOrderById,updateOrderById}  = require('../controllers/orderController');

const router = express.Router();

// Checkout itself is public (guest buyers) — see routes/checkoutRoutes.js when built.
// This router is the SELLER's view of their own orders.
router.use(requireAuth);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderById);


module.exports = router;
