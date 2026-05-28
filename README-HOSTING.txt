PANDUAN UPLOAD HOSTING

1. Upload semua isi folder ini ke hosting:
   - index.html
   - profil.html
   - artefak.html
   - analisis.html
   - refleksi.html
   - model-guru.html
   - filosofi-mengajar.html
   - dokumen.html
   - styles.css
   - script.js
   - folder assets

2. Jangan ubah nama folder assets, karena dokumen memakai path relatif seperti:
   assets/dokumen/nama-file.pdf

3. PDF dapat tampil di popup tanpa CDN karena PDF.js sudah disimpan lokal di:
   assets/vendor/pdfjs/

4. File DOCX/PPTX asli akan dibuka atau diunduh oleh browser. Jika ingin tampil di popup,
   sediakan versi PDF-nya dan tautkan ke file PDF.

5. Untuk hosting statis, bisa memakai Netlify, Vercel, GitHub Pages, atau cPanel.
