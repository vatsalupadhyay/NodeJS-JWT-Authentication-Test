const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const { expressjwt: exjwt } = require('express-jwt');
const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use((req,res,next) => {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});
const PORT = 3000;

let users = [
    {
        id:1,
        username : 'fabio',
        password : '123'
    },
    {
        id:2,
        username : 'Nolasco',
        password : '456'
    }
];


const secretKey = 'My super secret Key';
const jwtMW = exjwt({
    secret: secretKey,
    algorithms: ['HS256']
});

app.post('/api/login', (req, res) => {
    const {username, password} = req.body;
    console.log(`Username: ${username}, Password: ${password}`);

    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        const token = jwt.sign({id: user.id, username: user.username}, secretKey, {expiresIn: '3m'});
        res.json({
            success: true,
            err: null,
            token
        });
    } else {
        res.status(401).json({
            success: false,
            token: null,
            err: 'Username or password incorrect'
        });
    }
});


app.get('/api/dashboard', jwtMW, (req, res) => {
    console.log(req);
    res.json({
        success: true,
        myContent: 'Only logged in users can see this.'
    });
});

app.get('/api/settings', jwtMW, (req, res) => {
    console.log(req);
    res.json({
        success: true,
        myContent: 'This is the settings page. You can configure your account here.'
    });
});

app.get('/api/prices', jwtMW, (req, res) => {
    console.log(req);
    res.json({
        success: true,
        myContent: 'This is the prices page. Only logged in users can see this.'
    });
});




app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, './index.html'));
});

app.use(function(err, req, res, next) {
    console.log(err.name === 'UnauthorizedError');
    console.log(err);
    if (err.name === 'UnauthorizedError') {
        res.status(401).json({
            success: false,
            err
        });
    } else {
        next(err);
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});