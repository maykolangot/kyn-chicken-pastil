const prisma = require("../config/db");
const bcrypt = require("bcrypt");



// to run "node src/utils/createOwner.js"
// Creates one Owner with 
// username: Owner
// password: admin123

async function createOwner() {
  const username = "owner";
  const password = "admin123";

  const existing = await prisma.user.findUnique({
    where: { username }
  });

  if (existing) {
    console.log("Owner already exists");
    return;
  }

  const hashed = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      username,
      password: hashed,
      role: "OWNER"
    }
  });

  console.log("Owner created successfully");
}

createOwner()
  .catch(console.error)
  .finally(() => process.exit());