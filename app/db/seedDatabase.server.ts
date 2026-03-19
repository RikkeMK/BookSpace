import connectDb from "./database.server";
import Book from "./models/Book";
import books from "./books.json";
import bcrypt from "bcryptjs";
import User from "./models/User";

export default async function seedDatabase() {
  await connectDb();

  try {
    await seedBooks();
    await seedUsers();
    console.log("Database seeding completed successfully.");
  } catch (error) {
    console.error("Error seeding the database:", error);
  }

  process.exit(0);
}

async function seedBooks() {
  const bookCount = await Book.countDocuments();
  if (bookCount === 0) {
    console.log("Seeding books...");
    await Book.insertMany(books);
    console.log("Books seeded successfully.");
  } else {
    console.log("Books already exist. Skipping books seeding.");
  }
}

async function seedUsers() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log("Seeding users...");
    const hashedPassword = await bcrypt.hash("password123", 10);
    await User.create({
      email: "test@test.com",
      username: "testuser",
      password: hashedPassword,
    });
    console.log("Users seeded successfully.");
  } else {
    console.log("Users already exist. Skipping users seeding.");
  }
}

seedDatabase();
