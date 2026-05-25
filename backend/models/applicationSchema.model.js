import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },

    // PERSONAL DETAILS
    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    bloodGroup: {
      type: String,
      required: true,
    },

    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
    },

    // JOB DETAILS
    positionApplied: {
      type: String,
      required: true,
    },

    // ADDRESS
    address: {
      residentialAddress: {
        type: String,
        required: true,
      },

      city: {
        type: String,
        required: true,
      },

      state: {
        type: String,
        required: true,
      },

      pincode: {
        type: String,
      },
    },

    // EDUCATION (DYNAMIC ARRAY)
    education: [
      {
        qualificationType: {
          type: String,
          required: true,
        },

        instituteName: {
          type: String,
          required: true,
        },

        boardUniversity: {
          type: String,
        },

        percentageCGPA: {
          type: String,
        },

        passingYear: {
          type: String,
        },

        marksheetUrl: {
          type: String,
        },
      },
    ],

    // FAMILY BACKGROUND (DYNAMIC ARRAY)
    familyBackground: [
      {
        name: {
          type: String,
          required: true,
        },

        relation: {
          type: String,
          required: true,
        },

        occupation: {
          type: String,
        },

        contactNumber: {
          type: String,
        },
      },
    ],

    // DOCUMENTS
    resumeUrl: {
      type: String,
    },

    photoUrl: {
      type: String,
    },

    // APPLICATION STATUS
    status: {
      type: String,
      enum: ["Pending", "Selected", "Rejected"],
      default: "Pending",
    },

    // HR NOTES
    hrNotes: {
      type: String,
    },

    // EMAIL STATUS
    welcomeEmailSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;