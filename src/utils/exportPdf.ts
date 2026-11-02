import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToPdf = async (elementId: string, filename = 'كروكي-مساحي.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  try {
    // Render high-res canvas at scale 2.5 for crisp lines and text
    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    
    // Standard A4 portrait size: 210mm x 297mm
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // 5mm margin on all sides for neat engineering frame
    const margin = 5;
    const printWidth = pdfWidth - margin * 2;
    const printHeight = pdfHeight - margin * 2;

    pdf.addImage(imgData, 'JPEG', margin, margin, printWidth, printHeight);
    pdf.save(filename);
  } catch (error) {
    console.error('Failed to export PDF:', error);
  }
};

export const exportToPng = async (elementId: string, filename = 'كروكي-مساحي.png') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error('Failed to export PNG:', error);
  }
};
