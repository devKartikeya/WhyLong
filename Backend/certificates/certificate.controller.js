const certificateService = require("./certificate.service");

// ISSUE CERTIFICATE

const issueCertificate = async (req, res, next) => {
    try {
        const { recipientName, role, startDate, endDate } = req.body;

        if (
            !recipientName?.trim() ||
            !role?.trim() ||
            !startDate ||
            !endDate
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required.",
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid internship dates.",
            });
        }

        const certificate = await certificateService.issueCertificate({
            recipientName: recipientName.trim(),
            role: role.trim(),
            startDate: start,
            endDate: end,
        });

        const pdfBuffer =
            await certificateService.generateCertificatePDF(certificate);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${certificate.certificateId}.pdf"`
        );

        return res.status(200).send(pdfBuffer);
    } catch (error) {
        next(error);
    }
};


// VERIFY CERTIFICATE
const verifyCertificate = async (req, res, next) => {
    try {
        const { certificateId } = req.params;

        const certificate =
            await certificateService.getCertificateById(
                certificateId.trim().toUpperCase()
            );

        if (!certificate) {
            return res.status(404).json({
                success: false,
                status: "not_found",
                message: "Certificate not found.",
            });
        }

        if (certificate.status === "revoked") {
            return res.status(200).json({
                success: true,
                status: "revoked",
                message: "This certificate has been revoked.",
                certificate: {
                    certificateId: certificate.certificateId,
                    recipientName: certificate.recipientName,
                    role: certificate.role,
                    issueDate: certificate.issueDate,
                    revokedAt: certificate.revokedAt,
                },
            });
        }

        return res.status(200).json({
            success: true,
            status: "valid",
            message: "Certificate successfully verified.",
            certificate: {
                certificateId: certificate.certificateId,
                recipientName: certificate.recipientName,
                role: certificate.role,
                startDate: certificate.startDate,
                endDate: certificate.endDate,
                issueDate: certificate.issueDate,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    issueCertificate,
    verifyCertificate,
};