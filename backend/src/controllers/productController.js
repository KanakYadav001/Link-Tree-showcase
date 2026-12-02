const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const { Profile, Product } = require('../models');
const { imagekit } = require('../service/imageKit.service');


const getAllProducts = asyncHandler(async (req, res) => {

  const user = req.user._id;
  const profile = await Profile.findOne({ owner: user, $or: [{ status: "published"}, { status: "draft" }] }).select("_id").lean();
  if (!profile) {
    res.status(404);
    throw new Error('Profile not found for the user');
  }
  const products = await Product.find({ profile: profile._id }).sort({ order: 1 });



  res.json(products);

})
const createProduct = asyncHandler(async (req, res) => {

  const user = req.user._id;

  const profile = await Profile.findOne({ owner: user, $or: [{ status: "published"}, { status: "draft" }] }).select("_id").lean();

  if (!profile) {
    res.status(404);
    throw new Error('Profile is required to create a product make sure you have created a profile first');
  }



  const { title, description, type, price, discountPrice, currency, stock, isHidden, digitalAssetUrl, category, tags, isFeatured, order, imagePosition } = req.body;

  const product = await Product.create({
    profile: profile._id,
    owner: user,
    title,
    description,
    type,
    price,
    discountPrice: discountPrice || null,
    currency,
    stock: stock || 0,
    isHidden: isHidden || false,
    digitalAssetUrl: digitalAssetUrl || "",
    category: category || "",
    tags: tags || [],
    isFeatured: isFeatured || false,
    order: order || 0,
    imagePosition,
  });

  res.status(201).json(product);

})

const updateProduct = asyncHandler(async (req, res) => {
  const user = req.user._id;
  const productId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const profile = await Profile.findOne({ owner: user, $or: [{ status: "published"}, { status: "draft" }] }).select("_id").lean();

  if (!profile) {
    res.status(404);
    throw new Error('Profile not found for the user');
  }

  const product = await Product.findOne({ _id: productId, profile: profile._id, owner: user });

  if (!product) {
    res.status(404);
    throw new Error('Product not found or you do not have permission to update it');
  }

  const { title, description, type, tags, price, discountPrice, currency, stock, order, isHidden, digitalAssetUrl, imagePosition } = req.body;


 if (tags !== undefined) {
    if (!Array.isArray(tags)) {
      res.status(400);
      throw new Error('Tags must be an array');
    }
    product.tags = tags;
  }
  if (title !== undefined) product.title = title;
  if (description !== undefined) product.description = description;
  if (type !== undefined) product.type = type;
  if (price !== undefined) product.price = price;
  if (discountPrice !== undefined) product.discountPrice = discountPrice;
  if (currency !== undefined) product.currency = currency;
  if (stock !== undefined) product.stock = stock;
  if (order !== undefined) product.order = order;
  if (isHidden !== undefined) product.isHidden = isHidden;
  if (digitalAssetUrl !== undefined) product.digitalAssetUrl = digitalAssetUrl;
  if (imagePosition !== undefined) product.imagePosition = imagePosition;



    const updatedProduct = await Product.findByIdAndUpdate(productId, product , { new: true });

  if (!updatedProduct) {
    res.status(404);
    throw new Error('Failed to update product');
  }

  res.json(updatedProduct);
})
const deleteProduct = asyncHandler(async (req, res) => {

  const user = req.user._id;
  const productId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const profile = await Profile.findOne({ owner: user, $or: [{ status: "published"}, { status: "draft" }] }).select("_id").lean();

  if (!profile) {
    res.status(404);
    throw new Error('Profile not found for the user');
  }

  let product = await Product.findOne({ _id: productId, profile: profile._id, owner: user , isHidden: false } );

  if (!product) {
    res.status(404);
    throw new Error('Product not found or you do not have permission to delete it or it is already deleted');
  }


  product.isHidden = true;
  await product.save();



  res.json({ message: 'Product removed successfully' });
})

const uploadProductImage = asyncHandler(async (req, res) => {
    const user = req.user._id;
    const productId = req.params.id;

     if (!mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400);
      throw new Error('Invalid product ID');
    }

      const image = req.files?.image // Access the uploaded file from req.form

         if (!image) {
      res.status(400);
      throw new Error('No image uploaded');
    }

   

    const profile = await Profile.findOne({ owner: user, $or: [{ status: "published"}, { status: "draft" }] }).select("_id").lean();

    if (!profile) {
      res.status(404);
      throw new Error('Profile not found for the user');
    }

    let product = await Product.findOne({ _id: productId, profile: profile._id, owner: user , isHidden: false });

    if (!product) {
      res.status(404);
      throw new Error('Product not found or you do not have permission to update it or it is already deleted');
    }

 

    const uploadResult = await imagekit.upload({
      file: image.data, // Use the file buffer
      fileName: image.name,
      folder: "product-images",
      
    });

    product.images.push(uploadResult.url);
    await product.save();

    res.json({ message: 'Product image uploaded successfully', imageUrl: uploadResult.url });
})

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage
};