use hostelops;
db.users.updateOne({email: "admin@test.com"}, {$set: {role: "admin"}});
db.users.updateOne({email: "student@test.com"}, {$set: {role: "student"}});
db.users.find({email: {$in: ["admin@test.com", "student@test.com"]}});