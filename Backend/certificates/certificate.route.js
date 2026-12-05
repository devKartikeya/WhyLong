const express = require("express");
const router = express.Router();

const {
    issueCertificate,
    verifyCertificate,
} = require("./certificate.controller");

router.post("/issue", issueCertificate);
router.get("/verify/:certificateId", verifyCertificate);

module.exports = router;