import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Generates a PDF from a DOM element (the CV preview).
 * @param {HTMLElement} element - The DOM element to capture
 * @param {string} filename - Output filename
 * @returns {Promise<Blob>} The PDF blob
 */
export const generatePDF = async (element, filename = 'mon-cv-intelligent.pdf') => {
  if (!element) throw new Error('Element not found');

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: element.scrollWidth,
    height: element.scrollHeight,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
  const width = imgWidth * ratio;
  const height = imgHeight * ratio;

  const x = (pdfWidth - width) / 2;
  const y = 0;

  pdf.addImage(imgData, 'PNG', x, y, width, height);
  pdf.save(filename);

  return pdf.output('blob');
};

/**
 * Downloads a CV as PDF by rendering its template.
 * @param {HTMLElement} cvRef - Reference to the CV template DOM element
 * @param {object} cvData - CV data to generate the filename
 */
export const downloadCVAsPDF = async (cvRef, cvData) => {
  const firstName = cvData?.personalInfo?.firstName || 'Mon';
  const lastName = cvData?.personalInfo?.lastName || 'CV';
  const filename = `CV-${firstName}-${lastName}.pdf`;

  try {
    await generatePDF(cvRef, filename);
    return { success: true };
  } catch (error) {
    console.error('Erreur de génération PDF:', error);
    return { success: false, error: error.message };
  }
};
