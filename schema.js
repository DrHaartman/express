// import dependency
const mongoose = require ( 'mongoose' );

//build the schema
const productSchema = new mongoose.Schema({
    id: {type: String, required: true, unique: true},
    name:{ type: String },
    description: { type: String},
    price: {type: Number},
    category: { type: String},
    inStock: {type: Boolean},
}, {timestamps: true});

const products = mongoose.model("product", productSchema);

module.exports = products;