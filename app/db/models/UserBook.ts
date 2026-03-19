import mongoose from "mongoose";

const userBookSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    status: {
      type: String,
      enum: ["want to read", "currently reading", "read"],
      default: "want to read",
    },
    currentPage: { type: Number, default: 0 },
    startDate: { type: Date },
    finishedDate: { type: Date },
  },
  { timestamps: true },
);

userBookSchema.index({ user: 1, book: 1 }, { unique: true });

const UserBook = mongoose.model("UserBook", userBookSchema);

export default UserBook;
