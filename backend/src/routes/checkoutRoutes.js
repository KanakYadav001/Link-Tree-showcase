const express = require('express');
const  {createGuestOrder, processPaymentWebhook  } = require('../controllers/checkoutController')

const router = express.Router();

router.post('/', createGuestOrder);
router.post('/webhook', processPaymentWebhook);

module.exports = router;