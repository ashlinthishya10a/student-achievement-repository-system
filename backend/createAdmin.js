const mongoose = require('mongoose');
const Admin = require('./model/admin');

mongoose.connect('mongodb://localhost:27017/studentRepository')
  .then(async () => {
    console.log('Connected to MongoDB');

    // Check whether admin already exists
    const existingAdmin = await Admin.findOne({
      email: 'admin@test.com'
    });

    if (existingAdmin) {
      console.log('Admin already exists');
      process.exit();
    }

    const admin = new Admin({
      name: 'Test Admin',
      email: 'admin@test.com',
      emp_no: '12345678',
      password: 'CegAdmin@5678'
    });

    await admin.save();

    console.log('✅ Admin created successfully!');
    console.log('Email: admin@test.com');
    console.log('Password: CegAdmin@5678');

    process.exit();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });