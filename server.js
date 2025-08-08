const express = require('express')
const app = express()
const db = require('./db')
require('dotenv').config()
process.env.MONGO_URI

const bodyParser = require('body-parser')
app.use(bodyParser.json())
const PORT = process.env.PORT || 5000

const userRoute = require('./routes/userRoute')
const candidateRoute = require('./routes/candidateRoute')

app.use('/user',userRoute)
app.use('/candidate', candidateRoute)

app.listen(PORT, ()=>{
    console.log('Server Started at 5000')
})