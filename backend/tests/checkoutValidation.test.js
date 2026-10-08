const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

describe('Checkout & Stock Pricing Rules', () => {
  it('validates product price snapshot logic (discountPrice over price)', () => {
    const productWithDiscount = {
      _id: new mongoose.Types.ObjectId(),
      title: 'Workshop',
      price: 2000,
      discountPrice: 1499,
      stock: 10,
    };

    const productWithoutDiscount = {
      _id: new mongoose.Types.ObjectId(),
      title: 'E-Book',
      price: 599,
      discountPrice: null,
      stock: 50,
    };

    function calculateUnitPrice(prod) {
      return (prod.discountPrice !== null && prod.discountPrice !== undefined)
        ? prod.discountPrice
        : prod.price;
    }

    assert.equal(calculateUnitPrice(productWithDiscount), 1499);
    assert.equal(calculateUnitPrice(productWithoutDiscount), 599);
  });

  it('validates quantity exceeds stock check', () => {
    const product = {
      title: 'Exclusive Hoodie',
      stock: 3,
    };

    function validateStock(stock, requestedQty) {
      if (stock !== null && requestedQty > stock) {
        throw new Error(`Quantity for product ${product.title} exceeds available stock`);
      }
      return true;
    }

    assert.equal(validateStock(product.stock, 2), true);
    assert.throws(() => validateStock(product.stock, 5), /exceeds available stock/);
  });

  it('validates invalid ObjectIds and malformed order requests', () => {
    assert.equal(mongoose.Types.ObjectId.isValid('not-a-valid-id'), false);
    assert.equal(mongoose.Types.ObjectId.isValid('123'), false);
    assert.equal(mongoose.Types.ObjectId.isValid(new mongoose.Types.ObjectId().toString()), true);
  });

  it('rejects non-positive and non-integer checkout quantities', () => {
    function isValidQuantity(quantity) {
      return typeof quantity === 'number' && quantity > 0 && Number.isInteger(quantity);
    }

    assert.equal(isValidQuantity(1), true);
    assert.equal(isValidQuantity(5), true);
    assert.equal(isValidQuantity(0), false);
    assert.equal(isValidQuantity(-2), false);
    assert.equal(isValidQuantity(1.5), false);
    assert.equal(isValidQuantity('2'), false);
  });
});
