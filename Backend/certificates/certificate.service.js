const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const path = require("path");
const crypto = require("crypto");
const Certificate = require("./certificate.model");

const generateCertificateId = () => {
    const year = new Date().getFullYear();
    const uniqueCode = crypto.randomBytes(4).toString("hex").toUpperCase();

    return `WL-INT-${year}-${uniqueCode}`;
};

const issueCertificate = async (data) => {
    const certificate = await Certificate.create({
        certificateId: generateCertificateId(),
        recipientName: data.recipientName,
        role: data.role,
        startDate: data.startDate,
        endDate: data.endDate,
    });

    return certificate;
};

const getCertificateById = async (certificateId) => {
    return await Certificate.findOne({ certificateId }).lean();
};

// Generate downloadable certificate PDF
const generateCertificatePDF = async (certificate) => {
    const verificationURL =
        `${process.env.FRONTEND_URL}/verify-certificate/${certificate.certificateId}`;

    const qrBuffer = await QRCode.toBuffer(verificationURL, {
        type: "png",
        width: 300,
        margin: 1,
        errorCorrectionLevel: "H",
    });

    const signaturePath = path.join(
        __dirname,
        "assets",
        "signature.png"
    );

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            layout: "landscape",
            margin: 0,
            bufferPages: true,
        });

        const chunks = [];

        doc.on("data", (chunk) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        const width = 841.89;
        const height = 595.28;

        // Background
        doc.rect(0, 0, width, height).fill("#FFFDF7");

        // Outer borders
        doc
            .lineWidth(2)
            .strokeColor("#C69A45")
            .rect(22, 22, width - 44, height - 44)
            .stroke();

        doc
            .lineWidth(0.7)
            .strokeColor("#D9C69D")
            .rect(29, 29, width - 58, height - 58)
            .stroke();

        // Brand
        doc
            .fillColor("#171717")
            .font("Helvetica-Bold")
            .fontSize(27)
            .text("WhyLong", 0, 65, {
                align: "center",
            });

        // Heading
        doc
            .fillColor("#B18A3B")
            .font("Helvetica-Bold")
            .fontSize(13)
            .text("CERTIFICATE", 0, 135, {
                align: "center",
                characterSpacing: 3,
            });

        doc
            .fillColor("#252525")
            .font("Helvetica-Bold")
            .fontSize(25)
            .text("OF INTERNSHIP COMPLETION", 0, 158, {
                align: "center",
            });

        // Intro
        doc
            .fillColor("#555555")
            .font("Helvetica")
            .fontSize(11)
            .text("THIS CERTIFICATE IS PROUDLY PRESENTED TO", 0, 220, {
                align: "center",
                characterSpacing: 1,
            });

        // Recipient
        doc
            .fillColor("#171717")
            .font("Helvetica-Bold")
            .fontSize(25)
            .text(certificate.recipientName.toUpperCase(), 65, 252, {
                width: width - 130,
                align: "center",
            });

        // Description
        doc
            .fillColor("#444444")
            .font("Helvetica")
            .fontSize(12)
            .text(
                `In recognition of successfully completing the internship programme as ${certificate.role}.`,
                115,
                305,
                {
                    width: width - 230,
                    align: "center",
                    lineGap: 6,
                }
            );

        // Internship dates
        const formatDate = (date) =>
            new Date(date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
            });

        doc
            .fontSize(10)
            .fillColor("#666666")
            .text(
                `INTERNSHIP PERIOD: ${formatDate(certificate.startDate)} – ${formatDate(certificate.endDate)}`,
                0,
                365,
                { align: "center" }
            );

        // Signature
        if (require("fs").existsSync(signaturePath)) {
            doc.image(signaturePath, 350, 405, {
                fit: [140, 45],
                align: "center",
            });
        }

        doc
            .strokeColor("#777777")
            .lineWidth(0.7)
            .moveTo(330, 454)
            .lineTo(510, 454)
            .stroke();

        doc
            .fillColor("#222222")
            .font("Helvetica-Bold")
            .fontSize(10)
            .text("KARTIKEYA MISHRA", 300, 460, {
                width: 240,
                align: "center",
            });

        doc
            .font("Helvetica")
            .fontSize(9)
            .text("Founder & Project Lead | WhyLong", 300, 475, {
                width: 240,
                align: "center",
            });

        // QR code
        doc.image(qrBuffer, 735, 440, {
            width: 65,
            height: 65,
        });

        doc
            .fontSize(7)
            .fillColor("#666666")
            .text("SCAN TO VERIFY", 720, 510, {
                width: 95,
                align: "center",
            });

        // Certificate metadata
        doc
            .fontSize(8)
            .fillColor("#666666")
            .text(
                `Certificate ID: ${certificate.certificateId}`,
                50,
                530
            );

        doc.text(
            `Date of Issue: ${formatDate(certificate.issueDate)}`,
            50,
            543
        );

        doc.end();
    });
};


module.exports = {
    issueCertificate,
    generateCertificatePDF,
    getCertificateById,
};