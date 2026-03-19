import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: [String] },
    description: { type: String },
    releaseYear: { type: Number },
    slug: { type: String, required: true, unique: true },
    pageCount: { type: Number },
    rating: { type: Number },
    tags: { type: [String] },
    moods: { type: [String] },
    ratingsCount: { type: Number },
    genres: { type: [String] },
    coverImage: { url: String, width: Number, height: Number },
  },
  { timestamps: true },
);

const Book = mongoose.model("Book", bookSchema);

export default Book;
