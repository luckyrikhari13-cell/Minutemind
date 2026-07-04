const express = require("express");
const { uploadMeetingAudio, processMeeting, downloadReport } = require("../controllers/meetingController");
const uploadSingleAudio = require("../middleware/uploadMiddleware");
const asyncWrapper = require("../utils/asyncWrapper");
const validateFields = require("../middleware/validateMiddleware");
const participantsValidator = require("../middleware/participantsMiddleware");

const router = express.Router();

// Optionally validate required fields (uncomment to enforce)
// router.post("/upload", uploadSingleAudio, validateFields(['recipients']), asyncWrapper(uploadMeetingAudio));
router.post("/upload", uploadSingleAudio, asyncWrapper(uploadMeetingAudio));

// New endpoint: accepts multipart/form-data with `audio` file and `participants` JSON string
router.post(
	"/process",
	uploadSingleAudio,
	participantsValidator,
	asyncWrapper(processMeeting)
);

router.get("/reports/:filename", asyncWrapper(downloadReport));

module.exports = router;
