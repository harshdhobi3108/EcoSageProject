
const express = require("express");
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");

const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// =====================================================
// ECOSAGE BRAND IDENTITY
// =====================================================

const BRAND = {
  name: process.env.INVOICE_SELLER_NAME || "EcoSage",
  address: process.env.INVOICE_SELLER_ADDRESS || "Ahmedabad, Gujarat, India",
  email: process.env.INVOICE_SUPPORT_EMAIL || "",
  gstin: process.env.INVOICE_GSTIN || "",
  tagline: "CONSCIOUS CHOICES. BETTER LIVING.",
};

const C = {
  forest: "#19382B",
  green: "#294633",
  sage: "#71866D",
  sageLight: "#E9EEE7",
  ivory: "#F8F8F0",
  paper: "#FCFBF8",
  dark: "#26352C",
  body: "#5F6A61",
  muted: "#899188",
  line: "#E5E8E0",
  white: "#FFFFFF",
  paid: "#426B4C",
};

const PAGE = {
  left: 48,
  right: 547,
  width: 499,
  contentBottom: 720,
  footerLine: 765,
};

// =====================================================
// HELPERS
// =====================================================

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function text(value, fallback = "-") {
  if (value === null || value === undefined) return fallback;
  const result = String(value).trim();
  return result || fallback;
}

function currency(value, code = "INR") {
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num(value));

  return `${code} ${formatted}`;
}

function date(value) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getAddressLines(address = {}) {
  return [
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .map((item) => String(item || "").trim())
    .filter(Boolean);
}

function getItem(item) {
  const quantity = Math.max(0, num(item.quantity));
  const price = Math.max(0, num(item.price));

  return {
    name: text(item.name, "Product"),
    quantity,
    price,
    total: quantity * price,
  };
}

function getTextHeight(doc, content, width, fontSize = 8.5) {
  return doc
    .font("Helvetica")
    .fontSize(fontSize)
    .heightOfString(String(content || "-"), {
      width,
      lineGap: 2,
    });
}

function line(doc, x1, y1, x2, y2, color = C.line, width = 0.7) {
  doc
    .save()
    .moveTo(x1, y1)
    .lineTo(x2, y2)
    .lineWidth(width)
    .strokeColor(color)
    .stroke()
    .restore();
}

function sectionLabel(doc, content, x, y) {
  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(C.sage)
    .text(String(content).toUpperCase(), x, y, {
      characterSpacing: 1,
      lineBreak: false,
    });
}

function writeValue(doc, content, x, y, width, options = {}) {
  doc
    .font(options.font || (options.bold ? "Helvetica-Bold" : "Helvetica"))
    .fontSize(options.size || 8.5)
    .fillColor(options.color || C.dark)
    .text(text(content), x, y, {
      width,
      lineGap: 2,
      lineBreak: options.lineBreak !== false,
      align: options.align || "left",
    });
}

// =====================================================
// BRAND MARK
// =====================================================

function drawBrandMark(doc, x, y, size = 39) {
  // Forest-green circular emblem.
  doc
    .circle(x + size / 2, y + size / 2, size / 2)
    .fill(C.forest);

  // ES monogram.
  doc
    .font("Times-Bold")
    .fontSize(size * 0.39)
    .fillColor(C.white)
    .text("E", x + 2, y + size * 0.20, {
      width: size - 4,
      align: "center",
      lineBreak: false,
    });

  // Small botanical accent.
  doc
    .save()
    .lineWidth(0.8)
    .strokeColor("#B8C9B4")
    .moveTo(x + size * 0.52, y + size * 0.68)
    .bezierCurveTo(
      x + size * 0.54,
      y + size * 0.52,
      x + size * 0.70,
      y + size * 0.47,
      x + size * 0.77,
      y + size * 0.49
    )
    .stroke()
    .restore();
}

// =====================================================
// HEADER
// =====================================================

function drawHeader(doc, invoiceNumber, continued = false) {
  // Small top brand accent.
  doc
    .rect(0, 0, PAGE.right + 48, 5)
    .fill(C.forest);

  const top = continued ? 31 : 38;

  drawBrandMark(doc, 48, top, 39);

  // Brand wordmark.
  doc
    .font("Times-Bold")
    .fontSize(25)
    .fillColor(C.forest)
    .text(BRAND.name, 98, top + 1, {
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(C.sage)
    .text(BRAND.tagline, 99, top + 29, {
      characterSpacing: 1.05,
      lineBreak: false,
    });

  // Right-side invoice identity.
  doc
    .font("Times-Bold")
    .fontSize(29)
    .fillColor(C.dark)
    .text(continued ? "INVOICE" : "Invoice", 365, top - 2, {
      width: 182,
      align: "right",
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(C.body)
    .text(invoiceNumber, 365, top + 31, {
      width: 182,
      align: "right",
      lineBreak: false,
    });

  line(doc, 48, top + 57, 547, top + 57, C.forest, 1);

  return top + 76;
}

// =====================================================
// SELLER AND CUSTOMER DETAILS
// =====================================================

function drawParties(doc, order, y) {
  const address = order.address || {};

  const leftX = 48;
  const rightX = 320;
  const leftWidth = 225;
  const rightWidth = 227;

  // Subtle customer background.
  doc
    .roundedRect(rightX - 13, y - 11, 240, 117, 5)
    .fill(C.ivory);

  sectionLabel(doc, "From", leftX, y);
  sectionLabel(doc, "Billed To", rightX, y);

  let leftY = y + 23;
  let rightY = y + 23;

  // Seller details.
  writeValue(doc, BRAND.name, leftX, leftY, leftWidth, {
    font: "Times-Bold",
    size: 13,
  });

  leftY += 21;

  writeValue(doc, BRAND.address, leftX, leftY, leftWidth, {
    size: 8.5,
    color: C.body,
  });

  leftY += getTextHeight(doc, BRAND.address, leftWidth, 8.5) + 6;

  if (BRAND.email) {
    writeValue(doc, BRAND.email, leftX, leftY, leftWidth, {
      size: 8,
      color: C.body,
    });

    leftY += 13;
  }

  if (BRAND.gstin) {
    writeValue(doc, `GSTIN: ${BRAND.gstin}`, leftX, leftY, leftWidth, {
      size: 8,
      color: C.body,
    });

    leftY += 13;
  }

  // Customer details.
  writeValue(
    doc,
    text(address.fullName, "Customer"),
    rightX,
    rightY,
    rightWidth,
    {
      font: "Times-Bold",
      size: 13,
    }
  );

  rightY += 21;

  const customerAddress = getAddressLines(address).join(", ");

  writeValue(
    doc,
    customerAddress || "-",
    rightX,
    rightY,
    rightWidth,
    {
      size: 8,
      color: C.body,
    }
  );

  rightY += getTextHeight(
    doc,
    customerAddress || "-",
    rightWidth,
    8
  ) + 5;

  if (address.phone) {
    writeValue(
      doc,
      `Phone: ${address.phone}`,
      rightX,
      rightY,
      rightWidth,
      {
        size: 8,
        color: C.body,
      }
    );

    rightY += 13;
  }

  return Math.max(leftY, rightY, y + 108) + 13;
}

// =====================================================
// ORDER INFORMATION
// =====================================================

function drawMetadata(doc, order, invoiceNumber, invoiceDate, y) {
  // Compact three-column information strip.
  doc
    .roundedRect(48, y, 499, 65, 5)
    .fill(C.ivory);

  const columns = [
    {
      x: 62,
      width: 145,
      heading: "Invoice Number",
      content: invoiceNumber,
    },
    {
      x: 226,
      width: 145,
      heading: "Invoice Date",
      content: date(invoiceDate),
    },
    {
      x: 402,
      width: 130,
      heading: "Order Date",
      content: date(order.createdAt),
    },
  ];

  columns.forEach((item, index) => {
    sectionLabel(doc, item.heading, item.x, y + 13);

    writeValue(doc, item.content, item.x, y + 32, item.width, {
      bold: true,
      size: 8.5,
    });

    if (index < 2) {
      line(
        doc,
        item.x + item.width + 9,
        y + 13,
        item.x + item.width + 9,
        y + 51,
        C.line,
        0.7
      );
    }
  });

  let nextY = y + 84;

  // Order reference.
  sectionLabel(doc, "Order Reference", 48, nextY);

  writeValue(doc, String(order._id), 48, nextY + 15, 260, {
    size: 8,
    color: C.body,
  });

  // Payment status.
  sectionLabel(doc, "Payment Status", 420, nextY);

  doc
    .roundedRect(420, nextY + 12, 49, 19, 4)
    .fill(C.sageLight);

  doc
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .fillColor(C.paid)
    .text("PAID", 420, nextY + 18, {
      width: 49,
      align: "center",
      lineBreak: false,
      characterSpacing: 0.7,
    });

  nextY += 43;

  if (order.razorpayPaymentId) {
    sectionLabel(doc, "Payment Reference", 48, nextY);

    writeValue(
      doc,
      order.razorpayPaymentId,
      48,
      nextY + 14,
      499,
      {
        size: 8,
        color: C.body,
      }
    );

    nextY += 34;
  }

  line(doc, 48, nextY, 547, nextY);

  return nextY + 17;
}

// =====================================================
// PRODUCT TABLE
// =====================================================

function drawTableHeader(doc, y) {
  // Table heading.
  sectionLabel(doc, "Order Summary", 48, y);

  y += 17;

  doc
    .roundedRect(48, y, 499, 29, 4)
    .fill(C.forest);

  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(C.white)
    .text("PRODUCT", 60, y + 11, {
      characterSpacing: 0.8,
      lineBreak: false,
    });

  doc.text("QTY", 320, y + 11, {
    width: 35,
    align: "center",
    lineBreak: false,
  });

  doc.text("UNIT PRICE", 365, y + 11, {
    width: 80,
    align: "right",
    lineBreak: false,
  });

  doc.text("TOTAL", 455, y + 11, {
    width: 82,
    align: "right",
    lineBreak: false,
  });

  return y + 39;
}

function drawItemRow(doc, item, y, currencyCode, index = 0) {
  const details = getItem(item);
  const nameWidth = 245;

  const nameHeight = getTextHeight(
    doc,
    details.name,
    nameWidth,
    9
  );

  const rowHeight = Math.max(28, nameHeight + 11);

  // Restrained alternating row background.
  if (index % 2 === 1) {
    doc
      .rect(48, y - 4, 499, rowHeight + 4)
      .fill(C.paper);
  }

  writeValue(doc, details.name, 60, y + 4, nameWidth, {
    size: 9,
    color: C.dark,
  });

  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(C.body)
    .text(String(details.quantity), 320, y + 5, {
      width: 35,
      align: "center",
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(C.body)
    .text(currency(details.price, currencyCode), 365, y + 5, {
      width: 80,
      align: "right",
      lineBreak: false,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(C.dark)
    .text(currency(details.total, currencyCode), 455, y + 5, {
      width: 82,
      align: "right",
      lineBreak: false,
    });

  y += rowHeight;

  line(doc, 48, y, 547, y, C.line, 0.55);

  return y + 8;
}

// =====================================================
// PAGINATION
// =====================================================

function addItemsPage(doc, invoiceNumber) {
  doc.addPage({
    size: "A4",
    margins: {
      top: 35,
      bottom: 40,
      left: 48,
      right: 48,
    },
  });

  return drawTableHeader(
    doc,
    drawHeader(doc, invoiceNumber, true)
  );
}

// =====================================================
// TOTALS
// =====================================================

function drawTotals(doc, order, y, invoiceNumber, currencyCode) {
  const rows = [
    {
      label: "Subtotal",
      amount: num(order.subtotal),
      negative: false,
    },
  ];

  if (num(order.shipping) > 0) {
    rows.push({
      label: "Shipping",
      amount: num(order.shipping),
      negative: false,
    });
  }

  if (num(order.discount) > 0) {
    rows.push({
      label: "Discount",
      amount: Math.abs(num(order.discount)),
      negative: true,
    });
  }

  const requiredHeight = rows.length * 23 + 76;

  if (y + requiredHeight > PAGE.contentBottom) {
    y = addItemsPage(doc, invoiceNumber);
  }

  y += 10;

  for (const row of rows) {
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(C.body)
      .text(row.label, 350, y, {
        width: 95,
        lineBreak: false,
      });

    const amountText = row.negative
      ? `-${currency(row.amount, currencyCode)}`
      : currency(row.amount, currencyCode);

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(C.dark)
      .text(amountText, 445, y, {
        width: 102,
        align: "right",
        lineBreak: false,
      });

    y += 23;
  }

  line(doc, 350, y + 1, 547, y + 1, C.sage, 0.9);

  y += 14;

  // Premium total panel.
  doc
    .roundedRect(335, y, 212, 48, 5)
    .fill(C.forest);

  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor("#D5E1D3")
    .text("TOTAL PAID", 349, y + 18, {
      characterSpacing: 1,
      lineBreak: false,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor(C.white)
    .text(currency(order.total, currencyCode), 349, y + 16, {
      width: 184,
      align: "right",
      lineBreak: false,
    });

  return y + 61;
}

// =====================================================
// BRAND CLOSING SECTION
// =====================================================

function drawBrandClosing(doc, y) {
  const panelHeight = 72;

  // Keep closing section on a safe content area.
  if (y + panelHeight > PAGE.contentBottom) {
    return false;
  }

  y += 15;

  doc
    .roundedRect(48, y, 499, panelHeight, 5)
    .fill(C.ivory);

  // Left botanical accent.
  doc
    .circle(78, y + 36, 16)
    .fill(C.sageLight);

  doc
    .font("Times-Bold")
    .fontSize(16)
    .fillColor(C.forest)
    .text("E", 62, y + 27, {
      width: 32,
      align: "center",
      lineBreak: false,
    });

  // Brand message.
  doc
    .font("Times-Bold")
    .fontSize(13)
    .fillColor(C.forest)
    .text("A thoughtful choice, every day.", 108, y + 19, {
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(C.body)
    .text(
      "Thank you for being part of a more conscious way of living.",
      108,
      y + 41,
      {
        width: 400,
        lineBreak: false,
      }
    );

  return true;
}

// =====================================================
// PAYMENT CONFIRMATION
// =====================================================

function drawPaymentNote(doc, y) {
  if (y + 27 > PAGE.contentBottom) return;

  line(doc, 48, y, 547, y, C.line);

  doc
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .fillColor(C.paid)
    .text("PAYMENT SUCCESSFULLY RECEIVED", 48, y + 11, {
      characterSpacing: 0.55,
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(C.muted)
    .text("This invoice confirms payment for the order above.", 547 - 260, y + 11, {
      width: 260,
      align: "right",
      lineBreak: false,
    });
}

// =====================================================
// FOOTER
// =====================================================

function drawFooter(doc, pageNumber, totalPages) {
  const y = PAGE.footerLine;

  line(doc, 48, y, 547, y, C.line);

  doc
    .font("Times-Bold")
    .fontSize(11)
    .fillColor(C.forest)
    .text(BRAND.name, 48, y + 11, {
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(C.muted)
    .text(BRAND.tagline, 130, y + 14, {
      characterSpacing: 0.55,
      lineBreak: false,
    });

  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(C.muted)
    .text(`${pageNumber} / ${totalPages}`, 480, y + 14, {
      width: 67,
      align: "right",
      lineBreak: false,
    });
}

// =====================================================
// GET INVOICE PDF
// GET /api/invoices/:orderId/pdf
// =====================================================

router.get("/:orderId/pdf", requireAuth, async (req, res) => {
  try {
    const { orderId } = req.params;
    const clerkUserId = req.auth?.userId;

    // Validate order ID.
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!clerkUserId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Verify ownership.
    const order = await Order.findOne({
      _id: orderId,
      clerkUserId,
    }).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentStatus !== "paid") {
      return res.status(403).json({
        success: false,
        message: "Invoice is available only for paid orders.",
      });
    }

    if (!Array.isArray(order.items) || order.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order does not contain any items.",
      });
    }

    const invoiceNumber = order.invoiceNumber;
    const invoiceDate = order.invoiceIssuedAt;

    if (!invoiceNumber || !invoiceDate) {
      return res.status(409).json({
        success: false,
        message: "Invoice has not been issued yet.",
      });
    }

    if (Number.isNaN(new Date(invoiceDate).getTime())) {
      return res.status(409).json({
        success: false,
        message: "Invalid invoice issue date.",
      });
    }

    const currencyCode = order.currency || "INR";

    const safeNumber = String(invoiceNumber).replace(
      /[^a-zA-Z0-9_-]/g,
      "-"
    );

    const filename = `EcoSage-Invoice-${safeNumber}.pdf`;

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    res.setHeader(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate"
    );

    res.setHeader("X-Content-Type-Options", "nosniff");

    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 35,
        bottom: 40,
        left: 48,
        right: 48,
      },
      autoFirstPage: true,
      bufferPages: true,
      info: {
        Title: `EcoSage Invoice ${invoiceNumber}`,
        Author: BRAND.name,
        Subject: "Customer order invoice",
        Creator: BRAND.name,
      },
    });

    doc.pipe(res);

    // Page one.
    let y = drawHeader(doc, invoiceNumber);

    y = drawParties(doc, order, y);

    y = drawMetadata(
      doc,
      order,
      invoiceNumber,
      invoiceDate,
      y
    );

    y = drawTableHeader(doc, y);

    // Product rows.
    for (let i = 0; i < order.items.length; i++) {
      const item = order.items[i];
      const details = getItem(item);

      const requiredHeight =
        Math.max(
          28,
          getTextHeight(doc, details.name, 245, 9) + 11
        ) + 8;

      if (y + requiredHeight > PAGE.contentBottom) {
        y = addItemsPage(doc, invoiceNumber);
      }

      y = drawItemRow(doc, item, y, currencyCode, i);
    }

    // Financial summary.
    y = drawTotals(
      doc,
      order,
      y,
      invoiceNumber,
      currencyCode
    );

    // Payment note and brand closing.
    drawPaymentNote(doc, y + 2);

    const closingY = y + 35;

    if (!drawBrandClosing(doc, closingY)) {
      // If the page is full, move the closing section to a
      // separate continuation page instead of overflowing.
      doc.addPage({
        size: "A4",
        margins: {
          top: 35,
          bottom: 40,
          left: 48,
          right: 48,
        },
      });

      drawHeader(doc, invoiceNumber, true);
      drawBrandClosing(doc, 145);
    }

    // Footer after all pages have been created.
    const pageRange = doc.bufferedPageRange();
    const totalPages = pageRange.count;

    for (let i = 0; i < totalPages; i++) {
      doc.switchToPage(pageRange.start + i);
      drawFooter(doc, i + 1, totalPages);
    }

    doc.end();
  } catch (error) {
    console.error("Invoice generation error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate invoice. Please try again.",
      });
    }

    res.destroy(error);
  }
});

module.exports = router;
