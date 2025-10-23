//import
const express = require ('express');
const router = express.Router(); // calling Express' router
const products = require('../schema/schema');
const { json } = require('body-parser');

//List all products
router.get('/api/products', async(req, res)=> {
    try {
        const product = await products.find();
        res.json(product);
    } catch (error) {
        res.status(500).json({message: error.message}); // server error
    }
});

//Get a specific product by ID
router.get('/api/products', async(req, res)=> {
    try {
        const product = await products.findById(req.params.id);
        if(product == null) {  // check if the product exists
            return res.status(404).json({message: 'Cannot find product'});
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({message: error.message}); // server error
    }
});

//Create a new product
router.post('/api/products', async (req, res) => {
    const {id, name, description, price, category, inStock} = req.body;
    try {
        const product = new Product({id, name, description, price, category, inStock});
        const saved = await product.save();
        res.status(201).json(saved);
    } catch (error) {
        json.status(400).json({mesage: error.message}); //client error
    }
});

// Update an existing product
router.put('/api/products', async (req, res) => {
    try {
        const product = await products.findOneAndUpdate(
            req.params,
            req.body,
            {new: true}
        );
        res.json(product);
    } catch (error) {
        res.status(400).json({message: error.message});
    }
});

// Delete a product
router.delete('/api/products', async (req, res) => {
    try {
        const product = await products.findOneAndDelete(
            req.params
        );
        res.json({message: 'product deleted'});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
});


//ROUTE: FILTERING, SEARCH, AND PAGINATION

// GET /products?category=...&search=...&page=...&limit=...
router.get('/api/products', async (req, res) => {
    const { category, search, page = 1, limit = 10 } = req.query;
    
    // Initializing the Mongoose query object
    const query = {};
    
    //  filtering by category
    if (category) {
        // Adding a condition to match the specified category exactly
        query.category = category;
    }
    
    // searching products by name
    if (search) {
        query.name = { $regex: search, $options: 'i' }; 
    }
    
    //pagination support
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    const skip = (pageNum - 1) * limitNum;

    try {
        const product = await Products.find(query)
            .sort({ name: 1 }) 
            .skip(skip)
            .limit(limitNum);
        
        const totalProducts = await Products.countDocuments(query);

        res.json({
            product,
            currentPage: pageNum,
            totalPages: Math.ceil(totalProducts / limitNum),
            totalProducts
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


//PRODUCT STATISTICS

// GET /products/stats
router.get('api/products/stats', async (req, res) => {
    try {
        const stats = await Products.aggregate([
            {
                $group: {
                    _id: '$category', 
                    count: { $sum: 1 }, 
                    averagePrice: { $avg: '$price' }, 
                    totalValue: { $sum: { $multiply: ['$price', '$stock'] } } 
                }
            },
            {
                $sort: { count: -1 } 
            },
            {
                $project: {
                    category: '$_id',
                    count: 1,
                    averagePrice: 1,
                    totalValue: 1,
                    _id: 0
                }
            }
        ]);
        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;