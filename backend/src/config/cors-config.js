const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];

const corsOptions = {
    origin: allowedOrigins, 
    methods: ["GET", "POST"], 
    allowedHeaders: ["Content-Type", "Authorization", "X-Custom-Header"], 
    credentials: true,
    maxAge: 10,
};

module.exports = corsOptions;