const mongoose = require('mongoose');

const mongoUri = 'mongodb://admin:password123@hostelops-mongodb:27017/hostelops?authSource=admin';

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
  .then(async () => {
    console.log('Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Update admin@test.com to have admin role
    const adminUpdate = await db.collection('users').updateOne(
      { email: 'admin@test.com' },
      { $set: { role: 'admin' } }
    );
    console.log('Admin update result:', adminUpdate);
    
    // Update student@test.com to have student role  
    const studentUpdate = await db.collection('users').updateOne(
      { email: 'student@test.com' },
      { $set: { role: 'student' } }
    );
    console.log('Student update result:', studentUpdate);
    
    // Verify both
    const admin = await db.collection('users').findOne({ email: 'admin@test.com' });
    const student = await db.collection('users').findOne({ email: 'student@test.com' });
    
    console.log('\nAfter update:');
    console.log('Admin account role:', admin?.role);
    console.log('Student account role:', student?.role);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
