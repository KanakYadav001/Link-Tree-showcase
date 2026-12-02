const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Profile = require('../src/models/Profile');
const Product = require('../src/models/Product');

describe('Image position settings', () => {
  it('defaults profile and product image positions to center', () => {
    const profile = new Profile({
      owner: new mongoose.Types.ObjectId(),
      slug: 'image-position-test',
      appliedTheme: new mongoose.Types.ObjectId(),
    });
    const product = new Product({
      profile: new mongoose.Types.ObjectId(),
      owner: new mongoose.Types.ObjectId(),
      title: 'Image position test',
      type: 'physical',
      price: 10,
    });

    assert.deepEqual(profile.media.profilePhotoPosition.toObject(), { x: 50, y: 50 });
    assert.deepEqual(profile.media.coverImagePosition.toObject(), { x: 50, y: 50 });
    assert.deepEqual(product.imagePosition.toObject(), { x: 50, y: 50 });
  });

  it('rejects positions outside the image bounds', async () => {
    const profile = new Profile({
      owner: new mongoose.Types.ObjectId(),
      slug: 'image-position-test',
      appliedTheme: new mongoose.Types.ObjectId(),
      media: { coverImagePosition: { x: 101, y: -1 } },
    });
    const product = new Product({
      profile: new mongoose.Types.ObjectId(),
      owner: new mongoose.Types.ObjectId(),
      title: 'Image position test',
      type: 'physical',
      price: 10,
      imagePosition: { x: 101, y: -1 },
    });

    const profileErrors = await profile.validate().then(() => ({}), (error) => error.errors);
    const productErrors = await product.validate().then(() => ({}), (error) => error.errors);

    assert.ok(profileErrors['media.coverImagePosition.x']);
    assert.ok(profileErrors['media.coverImagePosition.y']);
    assert.ok(productErrors['imagePosition.x']);
    assert.ok(productErrors['imagePosition.y']);
  });
});
