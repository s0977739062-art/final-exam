document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const statusArea = document.getElementById('statusArea');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const resultArea = document.getElementById('resultArea');
    const newSize = document.getElementById('newSize');
    const savePercent = document.getElementById('savePercent');
    const downloadBtn = document.getElementById('downloadBtn');

    let compressedPdfBytes = null; let originalFileName = '';

    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drop-zone--over'); });
    ['dragleave', 'drop'].forEach(t => dropZone.addEventListener(t, () => dropZone.classList.remove('drop-zone--over')));
    dropZone.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFile(e.target.files[0]); });

    function formatBytes(b) {
        if (b === 0) return '0 Bytes'; const k = 1024; const sizes = ['Bytes', 'KB', 'MB']; const i = Math.floor(Math.log(b) / Math.log(k));
        return parseFloat((b / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async function handleFile(file) {
        if (file.type !== 'application/pdf') { alert('請上傳 PDF 檔案。'); return; }
        originalFileName = file.name; fileName.textContent = file.name; fileSize.textContent = formatBytes(file.size);
        statusArea.classList.remove('hidden'); progressContainer.classList.remove('hidden'); resultArea.classList.add('hidden');
        progressBar.style.width = '30%';

        try {
            const arrayBuffer = await file.arrayBuffer(); progressBar.style.width = '60%';
            const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer); progressBar.style.width = '80%';
            compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true, addDefaultPage: false });
            progressBar.style.width = '100%';

            const oldSize = file.size; const finalSize = compressedPdfBytes.length;
            let saved = oldSize > finalSize ? oldSize - finalSize : 0;
            let percent = oldSize > finalSize ? Math.round((saved / oldSize) * 100) : 0;

            setTimeout(() => {
                progressContainer.classList.add('hidden'); resultArea.classList.remove('hidden');
                newSize.textContent = formatBytes(finalSize); savePercent.textContent = `${percent}%`;
            }, 400);
        } catch (error) {
            alert('PDF 處理失敗，檔案可能受到加密保護。'); progressContainer.classList.add('hidden');
        }
    }

    downloadBtn.addEventListener('click', () => {
        if (!compressedPdfBytes) return;
        const blob = new Blob([compressedPdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
        const nameWithoutExt = originalFileName.substring(0, originalFileName.lastIndexOf('.'));
        link.download = `${nameWithoutExt}_optimized.pdf`; link.click();
    });
});