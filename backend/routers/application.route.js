import express from "express";
import multer from "multer";
import applicationController from "../controllers/application.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

// Use memory storage so we can stream buffers to Cloudinary
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const isImage = typeof file.mimetype === "string" && file.mimetype.startsWith("image/");
    const isPdf = file.mimetype === "application/pdf";

    if (isImage || isPdf) {
      cb(null, true);
      return;
    }

    cb(new Error("Only PDF and image files are allowed"));
  },
});

// Expect multipart/form-data with optional files:
// - resume: single file (pdf/image)
// - photo: single image
// - marksheets: multiple files
router.post(
  "/",
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "photo", maxCount: 1 },
    { name: "marksheets", maxCount: 10 },
  ]),
  applicationController.createApplication
);

router.get("/track/:trackingId", applicationController.getApplicationStatusByTrackingId);
router.get("/", protectRoute, applicationController.getAllApplications);
router.get("/:applicationId", protectRoute, applicationController.getApplicationDetails);
router.patch("/:applicationId/accept", protectRoute, applicationController.acceptApplication);
router.patch("/:applicationId/reject", protectRoute, applicationController.rejectApplication);

export default router;
