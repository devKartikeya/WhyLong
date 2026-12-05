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
        `${process.env.FRONTEND_URL.replace(/\/$/, "")}/verify-certificate/${encodeURIComponent(certificate.certificateId)}`;

    const qrBuffer = await QRCode.toBuffer(verificationURL, {
        type: "png",
        width: 300,
        margin: 1,
        errorCorrectionLevel: "H",
    });

    const fs = require("fs");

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

        doc.on("data", chunk => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        const W = 841.89;
        const H = 595.28;

        // ----------------------------------
        // THEME
        // ----------------------------------

        const C = {
            background: "#FCFAF4",
            white: "#FFFFFF",
            ink: "#20211F",
            secondary: "#62625C",
            muted: "#929087",
            gold: "#B38A43",
            goldLight: "#D8C49B",
            goldPale: "#F3EBD9",
            border: "#D8C9A9",
        };

        const formatDate = (date) =>
            new Date(date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            });

        // ----------------------------------
        // BACKGROUND
        // ----------------------------------

        doc.rect(0, 0, W, H).fill(C.background);

        // Outer border
        doc
            .lineWidth(2)
            .strokeColor(C.gold)
            .rect(20, 20, W - 40, H - 40)
            .stroke();

        // Inner border
        doc
            .lineWidth(0.7)
            .strokeColor(C.border)
            .rect(28, 28, W - 56, H - 56)
            .stroke();

        // Inner decorative border
        doc
            .lineWidth(0.4)
            .strokeColor("#E8DDC6")
            .rect(35, 35, W - 70, H - 70)
            .stroke();

        // ----------------------------------
        // CORNER DETAILS
        // ----------------------------------

        const drawCorner = (x, y, horizontal, vertical) => {
            doc
                .save()
                .lineWidth(1.4)
                .strokeColor(C.gold)
                .moveTo(x, y + vertical * 25)
                .lineTo(x, y)
                .lineTo(x + horizontal * 25, y)
                .stroke()
                .restore();

            doc
                .save()
                .fillColor(C.gold)
                .circle(x, y, 2.2)
                .fill()
                .restore();
        };

        drawCorner(43, 43, 1, 1);
        drawCorner(W - 43, 43, -1, 1);
        drawCorner(43, H - 43, 1, -1);
        drawCorner(W - 43, H - 43, -1, -1);

        // ----------------------------------
        // SUBTLE WATERMARK
        // ----------------------------------

        doc.save();

        doc
            .fillOpacity(0.035)
            .font("Helvetica-Bold")
            .fontSize(210)
            .fillColor(C.gold)
            .text("W", 0, 185, {
                width: W,
                align: "center",
            });

        doc.restore();

        // ----------------------------------
        // BRAND HEADER
        // ----------------------------------

        doc
            .fillColor(C.ink)
            .font("Helvetica-Bold")
            .fontSize(25)
            .text("WhyLong", 0, 57, {
                width: W,
                align: "center",
                characterSpacing: -0.5,
            });

        doc
            .fillColor(C.gold)
            .font("Helvetica")
            .fontSize(7)
            .text("LINKS THAT GO FURTHER", 0, 88, {
                width: W,
                align: "center",
                characterSpacing: 2.5,
            });

        // Header ornament
        doc
            .moveTo(365, 108)
            .lineTo(477, 108)
            .lineWidth(0.8)
            .strokeColor(C.goldLight)
            .stroke();

        doc
            .fillColor(C.gold)
            .circle(W / 2, 108, 2)
            .fill();

        // ----------------------------------
        // CERTIFICATE HEADING
        // ----------------------------------

        doc
            .fillColor(C.gold)
            .font("Helvetica-Bold")
            .fontSize(9)
            .text("CERTIFICATE OF ACHIEVEMENT", 0, 126, {
                width: W,
                align: "center",
                characterSpacing: 3,
            });

        doc
            .fillColor(C.ink)
            .font("Times-Bold")
            .fontSize(31)
            .text("Internship Completion", 0, 148, {
                width: W,
                align: "center",
            });

        doc
            .fillColor(C.secondary)
            .font("Times-Italic")
            .fontSize(15)
            .text("Certificate", 0, 183, {
                width: W,
                align: "center",
            });

        // ----------------------------------
        // RECIPIENT INTRODUCTION
        // ----------------------------------

        doc
            .fillColor(C.secondary)
            .font("Helvetica")
            .fontSize(9)
            .text("THIS CERTIFICATE IS PROUDLY PRESENTED TO", 0, 224, {
                width: W,
                align: "center",
                characterSpacing: 1.5,
            });

        // ----------------------------------
        // RECIPIENT NAME
        // ----------------------------------

        const recipientName = certificate.recipientName.trim();

        const nameFontSize =
            recipientName.length > 30 ? 23 :
                recipientName.length > 22 ? 27 : 32;

        doc
            .fillColor(C.ink)
            .font("Times-Bold")
            .fontSize(nameFontSize)
            .text(recipientName, 85, 248, {
                width: W - 170,
                align: "center",
                lineBreak: false,
                ellipsis: true,
            });

        // Name underline
        doc
            .moveTo(320, 290)
            .lineTo(522, 290)
            .lineWidth(1)
            .strokeColor(C.goldLight)
            .stroke();

        // ----------------------------------
        // DESCRIPTION
        // ----------------------------------

        doc
            .fillColor(C.secondary)
            .font("Helvetica")
            .fontSize(10.5)
            .text(
                "In recognition of successfully completing the internship programme",
                100,
                310,
                {
                    width: W - 200,
                    align: "center",
                }
            );

        // Internship role
        const roleFontSize =
            certificate.role.length > 48 ? 10 :
                certificate.role.length > 34 ? 11 : 12;

        doc
            .fillColor(C.ink)
            .font("Helvetica-Bold")
            .fontSize(roleFontSize)
            .text(certificate.role, 100, 330, {
                width: W - 200,
                align: "center",
                ellipsis: true,
            });

        doc
            .fillColor(C.secondary)
            .font("Helvetica")
            .fontSize(10)
            .text(
                "We appreciate their dedication, contribution and commitment.",
                100,
                350,
                {
                    width: W - 200,
                    align: "center",
                }
            );

        // ----------------------------------
        // INTERNSHIP DURATION PANEL
        // ----------------------------------

        const panelX = 260;
        const panelY = 378;
        const panelW = 322;
        const panelH = 48;

        doc
            .roundedRect(panelX, panelY, panelW, panelH, 5)
            .fillAndStroke(C.goldPale, C.border);

        doc
            .fillColor(C.gold)
            .font("Helvetica-Bold")
            .fontSize(7)
            .text("INTERNSHIP PERIOD", panelX, panelY + 8, {
                width: panelW,
                align: "center",
                characterSpacing: 1.5,
            });

        doc
            .fillColor(C.ink)
            .font("Helvetica")
            .fontSize(10)
            .text(
                `${formatDate(certificate.startDate)}  —  ${formatDate(certificate.endDate)}`,
                panelX + 8,
                panelY + 24,
                {
                    width: panelW - 16,
                    align: "center",
                }
            );

        // ----------------------------------
        // SIGNATURE SECTION
        // ----------------------------------

        const signatureX = 125;

        if (fs.existsSync(signaturePath)) {
            doc.image(signaturePath, signatureX + 15, 425, {
                fit: [135, 38],
                align: "center",
            });
        }

        doc
            .moveTo(signatureX, 466)
            .lineTo(signatureX + 165, 466)
            .lineWidth(0.7)
            .strokeColor("#77746B")
            .stroke();

        doc
            .fillColor(C.ink)
            .font("Helvetica-Bold")
            .fontSize(9)
            .text("KARTIKEYA MISHRA", signatureX - 10, 474, {
                width: 185,
                align: "center",
                characterSpacing: 0.6,
            });

        doc
            .fillColor(C.secondary)
            .font("Helvetica")
            .fontSize(8)
            .text("Founder & Project Lead", signatureX - 10, 489, {
                width: 185,
                align: "center",
            });

        doc
            .fillColor(C.gold)
            .font("Helvetica-Bold")
            .fontSize(7)
            .text("WhyLong", signatureX - 10, 501, {
                width: 185,
                align: "center",
                characterSpacing: 1,
            });

        // ----------------------------------
        // QR VERIFICATION SECTION
        // ----------------------------------

        const qrX = 700;
        const qrY = 435;
        const qrSize = 70;

        doc.image(qrBuffer, qrX, qrY, {
            width: qrSize,
            height: qrSize,
        });

        doc
            .fillColor(C.gold)
            .font("Helvetica-Bold")
            .fontSize(7)
            .text("SCAN TO VERIFY", qrX - 12, qrY + 73, {
                width: qrSize + 24,
                align: "center",
                characterSpacing: 1,
            });

        doc
            .fillColor(C.muted)
            .font("Helvetica")
            .fontSize(6.5)
            .text("Authenticity verification", qrX - 20, qrY + 85, {
                width: qrSize + 40,
                align: "center",
            });

        // ----------------------------------
        // FOOTER METADATA
        // ----------------------------------

        doc
            .moveTo(55, 523)
            .lineTo(W - 55, 523)
            .lineWidth(0.5)
            .strokeColor(C.border)
            .stroke();

        doc
            .fillColor(C.secondary)
            .font("Helvetica")
            .fontSize(7.5)
            .text(
                `CERTIFICATE ID: ${certificate.certificateId}`,
                55,
                535
            );

        doc
            .text(
                `DATE OF ISSUE: ${formatDate(certificate.issueDate)}`,
                55,
                549
            );

        doc
            .fillColor(C.gold)
            .font("Helvetica-Bold")
            .fontSize(7)
            .text("WHYLONG  /  GROWTH INTERNSHIP PROGRAM", 0, 552, {
                width: W - 55,
                align: "right",
                characterSpacing: 0.7,
            });

        doc.end();
    });
};



module.exports = {
    issueCertificate,
    generateCertificatePDF,
    getCertificateById,
};