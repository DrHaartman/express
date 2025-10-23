const express = require ('express'); // import express
const dotenv = require ('dotenv'); // import dotenv
const connectDB = require('./config/db'); // import mongoDb
const { 
    requestLogger, 
    authenticateToken, 
    errorHandler 
} = require('./middleware');

const app = express()
dotenv.config();

//middleware
app.use(express.json());
app.use(errorHandler); 
app.use(requestLogger);

//connectdb
connectDB();

//routes
app.use("products", require("./routes/productRoutes"));

//default route
app.get('/', (req, res) => {
    res.send("API server working");
})

//Start server
const PORT = process.env.PORT || 3000;


app.listen(PORT, ()=> {
    console.log(`Server running on http://localhost${PORT}`);
});