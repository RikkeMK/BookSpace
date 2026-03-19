import connectDb from "./database.server";
import Book from "./models/Book";
import books from "./books.json";

export default async function seedDatabase() {
  await connectDb();

  try {
    await seedBooks();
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

seedDatabase();
