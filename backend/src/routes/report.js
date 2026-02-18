const express = require('express');
const { generatePDF } = require('../services/pdfGenerator');

const router = express.Router();

// GET /api/report/:id - Get full scan report
router.get('/:id', (req, res) => {
  const scanStore = req.app.get('scanStore');
  const scan = scanStore.get(req.params.id);

  if (!scan) {
    return res.status(404).json({ error: 'Report not found' });
  }

  if (scan.status !== 'completed') {
    return res.status(400).json({
      error: 'Scan not completed yet',
      status: scan.status,
      progress: scan.progress,
    });
  }

  res.json(scan.result);
});

// GET /api/report/:id/pdf - Download PDF report
router.get('/:id/pdf', async (req, res) => {
  const scanStore = req.app.get('scanStore');
  const scan = scanStore.get(req.params.id);

  if (!scan) {
    return res.status(404).json({ error: 'Report not found' });
  }

  if (scan.status !== 'completed') {
    return res.status(400).json({
      error: 'Scan not completed yet',
      status: scan.status,
    });
  }

  try {
    const pdfBuffer = await generatePDF(scan.result);

    const filename = `accessibility-report-${new Date().toISOString().split('T')[0]}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF report' });
  }
});

module.exports = router;
