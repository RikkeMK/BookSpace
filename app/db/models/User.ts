import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    readingGoals: {
      daily: { type: Number, default: 0 },
      monthly: { type: Number, default: 0 },
      yearly: { type: Number, default: 0 },
    },
    favoriteGenres: [{ type: String }],
    favoriteAuthors: [{ type: String }],
    profileImage: {
      url: { type: String },
    },
    experienceLevel: String,
    onboardingCompleted: { type: Boolean },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
