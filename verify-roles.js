use hostelops;
db.users.find({email: {$in: ["admin@test.com", "student@test.com"]}});