
const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    eventName: {
      type: String,
      required: true,
      trim: true,
    },

    experienceType: {
      type: String,
      required: true,
      enum: [
        "hackathon",
        "internship",
        "workshop",
        "conference",
        "competition",
        "networking",
        "concert",
        "travel",
        "cultural",
        "volunteering",
        "custom",
      ],
    },

    customExperienceType: {
      type: String,
      trim: true,
      required: function () {
        return this.experienceType === "custom";
      },
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    whatExperienced: {
      type: String,
      required: true,
      trim: true,
    },

    whatLearned: {
      type: String,
      trim: true,
      default: "",
    },

    peopleMetOrWentWith: {
      type: String,
      required: true,
      trim: true,
    },

    memorableMoments: {
      type: String,
      trim: true,
      default: "",
    },

    implementOrExplore: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Experience", experienceSchema);
