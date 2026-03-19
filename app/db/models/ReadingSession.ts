import mongoose from "mongoose";

const readingSessionSchema = new mongoose.Schema(
  {
    userBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserBook",
      required: true,
    },
    date: { type: Date, default: Date.now },
    pagesRead: { type: Number, required: true },
    minutesRead: { type: Number },
  },
  { timestamps: true },
);

const ReadingSession = mongoose.model("ReadingSession", readingSessionSchema);

export default ReadingSession;
