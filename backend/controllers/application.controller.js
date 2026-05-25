import Application from "../models/applicationSchema.model.js";
import User from "../models/user.model.js";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import { sendApplicationSubmissionEmail, sendCandidateSelectionEmail, sendHrApplicationNotification } from "../utils/mail.js";

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

const uploadBufferToCloudinary = (fileBuffer, fileName, options = {}) =>
  new Promise((resolve, reject) => {
    const cleanFileName = (fileName || "file").replace(/\.[^/.]+$/, "");
    const isPdf = (fileName || "").toLowerCase().endsWith(".pdf");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        ...options,
        resource_type: isPdf ? "image" : options.resource_type || "image",
        public_id: cleanFileName,
        use_filename: true,
        unique_filename: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      },
    );

    uploadStream.end(fileBuffer);
  });

const ensurePdfExtension = (url = "") => {
  if (!url) {
    return url;
  }

  const [pathPart, queryPart] = url.split("?");
  if (/\.[a-z0-9]+$/i.test(pathPart)) {
    return url;
  }

  const normalizedUrl = `${pathPart}.pdf`;
  return queryPart ? `${normalizedUrl}?${queryPart}` : normalizedUrl;
};

const ensureHrAccess = (req, res) => {
  if (!req.user || req.user.role !== "HR") {
    res.status(403).json({ error: "Forbidden: HR access required" });
    return false;
  }

  return true;
};

const generateTrackingId = () => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";

  const pick = (source) => source[crypto.randomInt(0, source.length)];

  return (
    Array.from({ length: 3 }, () => pick(letters)).join("") +
    Array.from({ length: 3 }, () => pick(digits)).join("") +
    pick(letters)
  );
};

const generateUniqueTrackingId = async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const trackingId = generateTrackingId();
    const existingApplication = await Application.exists({ trackingId });

    if (!existingApplication) {
      return trackingId;
    }
  }

  throw new Error("Failed to generate a unique tracking ID");
};

const getApplicationByIdOrFail = async (applicationId, res) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    res.status(400).json({ error: "Invalid application id" });
    return null;
  }

  const application = await Application.findById(applicationId);
  if (!application) {
    res.status(404).json({ error: "Application not found" });
    return null;
  }

  return application;
};

export const createApplication = async (req, res) => {
  try {
    configureCloudinary();

    // Expect application fields in req.body. Complex nested fields may be sent as JSON strings.
    const body = { ...req.body };

    // Parse JSON fields if they arrive as strings
    const parseIfString = (val) => {
      if (!val) return val;
      if (typeof val === "string") {
        try {
          return JSON.parse(val);
        } catch (e) {
          return val;
        }
      }
      return val;
    };

    body.address = parseIfString(body.address) || {};
    body.education = parseIfString(body.education) || [];
    body.familyBackground = parseIfString(body.familyBackground) || [];

    if (typeof body.email === "string") {
      body.email = body.email.trim().toLowerCase();
    }
    if (typeof body.phone === "string") {
      body.phone = body.phone.trim();
    }

    body.trackingId = await generateUniqueTrackingId();

    const existingApplication = await Application.findOne({
      $or: [{ email: body.email }, { phone: body.phone }],
    }).select("email phone");

    if (existingApplication) {
      if (existingApplication.email === body.email) {
        return res.status(409).json({ error: "An application with this email already exists" });
      }
      if (existingApplication.phone === body.phone) {
        return res.status(409).json({ error: "An application with this phone number already exists" });
      }
    }

    // Upload resume and photo and marksheets if provided via multer (memoryStorage)
    const files = req.files || {};

    if (files.resume && files.resume[0]) {
      const result = await uploadBufferToCloudinary(files.resume[0].buffer, files.resume[0].originalname, { folder: "applications/resumes" });
      body.resumeUrl = ensurePdfExtension(result.secure_url);
    }

    if (files.photo && files.photo[0]) {
      const result = await uploadBufferToCloudinary(files.photo[0].buffer, files.photo[0].originalname, { folder: "applications/photos" });
      body.photoUrl = result.secure_url;
    }

    // marksheets: optional multiple files. Map them to education entries in order.
    if (files.marksheets && files.marksheets.length) {
      const uploads = await Promise.all(
        files.marksheets.map((f) => uploadBufferToCloudinary(f.buffer, f.originalname, { folder: "applications/marksheets" }))
      );

      // Attach marksheetUrl to education items in order
      for (let i = 0; i < body.education.length; i++) {
        body.education[i].marksheetUrl = uploads[i] ? ensurePdfExtension(uploads[i].secure_url) : "";
      }
    }

    // Ensure required fields exist according to model; Application model will enforce further validation
    const application = new Application(body);
    await application.save();

    try {
      await sendApplicationSubmissionEmail({
        recipient: application.email,
        candidateName: application.fullName,
        positionApplied: application.positionApplied,
        trackingId: application.trackingId,
      });
    } catch (emailError) {
      console.error("Error sending application submission email:", emailError);
    }

    const hrUsers = await User.find().select("email");
    const hrEmails = hrUsers.map((u) => u.email).filter(Boolean);

    if (hrEmails.length > 0) {
      await sendHrApplicationNotification({
        recipients: hrEmails,
        candidateName: application.fullName,
        candidateEmail: application.email,
        positionApplied: application.positionApplied,
      });
      application.welcomeEmailSent = true;
    } else {
      application.welcomeEmailSent = false;
      console.warn("No HR users found with role 'HR'; skipped application notification email.");
    }

    await application.save();

    res.status(201).json({
      message: "Application submitted successfully",
      applicationId: application.trackingId,
      trackingMessage: `Your application ID is ${application.trackingId}. Please save it for tracking purpose.`,
      application,
    });
  } catch (error) {
    if (error?.code === 11000) {
      if (error?.keyPattern?.trackingId) {
        return res.status(409).json({ error: "Failed to generate a unique tracking ID. Please try again." });
      }
      if (error?.keyPattern?.email) {
        return res.status(409).json({ error: "An application with this email already exists" });
      }
      if (error?.keyPattern?.phone) {
        return res.status(409).json({ error: "An application with this phone number already exists" });
      }
      return res.status(409).json({ error: "Duplicate application data" });
    }

    console.error("Error creating application:", error);
    res.status(500).json({ error: "Failed to submit application" });
  }
};

export const getApplicationStatusByTrackingId = async (req, res) => {
  try {
    const trackingId = typeof req.params.trackingId === "string" ? req.params.trackingId.trim().toUpperCase() : "";

    if (!trackingId) {
      return res.status(400).json({ error: "Tracking ID is required" });
    }

    const application = await Application.findOne({ trackingId }).select(
      "trackingId fullName positionApplied status createdAt updatedAt"
    );

    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    res.status(200).json({
      message: "Application status fetched successfully",
      application,
    });
  } catch (error) {
    console.error("Error fetching application status by tracking ID:", error);
    res.status(500).json({ error: "Failed to fetch application status" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    if (!ensureHrAccess(req, res)) return;

    const applications = await Application.find().sort({ createdAt: -1 });
    res.status(200).json({ applications });
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
};

export const getApplicationDetails = async (req, res) => {
  try {
    if (!ensureHrAccess(req, res)) return;

    const application = await getApplicationByIdOrFail(req.params.applicationId, res);
    if (!application) return;

    res.status(200).json({ application });
  } catch (error) {
    console.error("Error fetching application details:", error);
    res.status(500).json({ error: "Failed to fetch application details" });
  }
};

const updateApplicationDecision = async (req, res, status) => {
  try {
    if (!ensureHrAccess(req, res)) return;

    const application = await getApplicationByIdOrFail(req.params.applicationId, res);
    if (!application) return;

    application.status = status;
    if (typeof req.body?.hrNotes === "string") {
      application.hrNotes = req.body.hrNotes.trim();
    }

    await application.save();

    let selectionEmailSent = false;
    let selectionEmailError = null;

    if (status === "Selected") {
      try {
        await sendCandidateSelectionEmail({
          recipient: application.email,
          candidateName: application.fullName,
          positionApplied: application.positionApplied,
        });
        selectionEmailSent = true;
      } catch (emailError) {
        selectionEmailError = emailError?.message || "Failed to send selection email";
        console.error("Error sending selection email:", emailError);
      }
    }

    res.status(200).json({
      message: `Application ${status.toLowerCase()} successfully`,
      application,
      selectionEmailSent,
      selectionEmailError,
    });
  } catch (error) {
    console.error(`Error updating application status to ${status}:`, error);
    res.status(500).json({ error: "Failed to update application status" });
  }
};

export const acceptApplication = async (req, res) => {
  return updateApplicationDecision(req, res, "Selected");
};

export const rejectApplication = async (req, res) => {
  return updateApplicationDecision(req, res, "Rejected");
};

export default {
  createApplication,
  getApplicationStatusByTrackingId,
  getAllApplications,
  getApplicationDetails,
  acceptApplication,
  rejectApplication,
};
