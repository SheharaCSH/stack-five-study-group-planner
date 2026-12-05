   require('dotenv').config();
   const express = require('express');
   const mongoose = require('mongoose');
   const cors = require('cors');
   const path = require('path');

   const app = express();
   app.use(cors());
   app.use(express.json());

   app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/groups', require('./routes/groupRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

   // Serve the Vite build so the frontend and API share one Render service.
   const clientBuildPath = path.resolve(__dirname, '../client/dist');
   app.use(express.static(clientBuildPath));
   app.use((req, res, next) => {
     if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
     res.sendFile(path.join(clientBuildPath, 'index.html'));
   });

   mongoose.connect(process.env.MONGO_URI)
     .then(() => {
       console.log('MongoDB connected');
       const port = process.env.PORT || 5000;
       app.listen(port, () => console.log(`Server on port ${port}`));
     })
     .catch(err => console.error(err));
