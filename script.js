// ================================================================
//  MèmeGen — Créateur de mèmes en ligne
//  Développé par Jordan Foguet
//  © 2025 Jordan Foguet — Tous droits réservés
// ================================================================

//  Éléments DOM //
const canvas          = document.getElementById('memeCanvas');
const ctx             = canvas.getContext('2d');
const placeholder     = document.getElementById('placeholder');
const imageUpload     = document.getElementById('imageUpload');
const topText         = document.getElementById('topText');
const bottomText      = document.getElementById('bottomText');
const fontSize        = document.getElementById('fontSize');
const fontSizeVal     = document.getElementById('fontSizeValue');
const textColor       = document.getElementById('textColor');
const strokeColor     = document.getElementById('strokeColor');
const textColorHex    = document.getElementById('textColorHex');
const strokeColorHex  = document.getElementById('strokeColorHex');
const btnDownload     = document.getElementById('btnDownload');
const btnSave         = document.getElementById('btnSave');
const btnShare        = document.getElementById('btnShare');
const btnSample       = document.getElementById('btnSample');
const galleryGrid     = document.getElementById('galleryGrid');
const galleryCount    = document.getElementById('galleryCount');
const btnClear        = document.getElementById('btnClearGallery');
const shareModal      = document.getElementById('shareModal');
const closeModal      = document.getElementById('closeModal');
const shareNative     = document.getElementById('shareNative');
const shareTwitter    = document.getElementById('shareTwitter');
const shareFacebook   = document.getElementById('shareFacebook');
const shareWhatsapp   = document.getElementById('shareWhatsapp');

//  État //
let currentImage = null;

// ── Dessin du mème //
function drawMeme() {
  if (!currentImage) return;

  canvas.width  = currentImage.width;
  canvas.height = currentImage.height;
  ctx.drawImage(currentImage, 0, 0);

  const size   = parseInt(fontSize.value);
  const color  = textColor.value;
  const stroke = strokeColor.value;
  const margin = size * 0.3;

  ctx.font         = `900 ${size}px Impact, Arial Black, sans-serif`;
  ctx.fillStyle    = color;
  ctx.strokeStyle  = stroke;
  ctx.lineWidth    = size / 10;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin     = 'round';

  const cx = canvas.width / 2;

  if (topText.value.trim()) {
    const text = topText.value.toUpperCase();
    ctx.strokeText(text, cx, margin);
    ctx.fillText(text, cx, margin);
  }

  if (bottomText.value.trim()) {
    ctx.textBaseline = 'bottom';
    const text = bottomText.value.toUpperCase();
    ctx.strokeText(text, cx, canvas.height - margin);
    ctx.fillText(text, cx, canvas.height - margin);
  }
}

//  Chargement d'image //
function loadImage(src) {
  const img = new Image();
  img.onload = () => {
    currentImage = img;
    canvas.style.display = 'block';
    placeholder.style.display = 'none';
    btnDownload.disabled = false;
    btnSave.disabled = false;
    btnShare.disabled = false;
    drawMeme();
  };
  img.src = src;
}

imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => loadImage(ev.target.result);
  reader.readAsDataURL(file);
});

btnSample.addEventListener('click', () => {
  const offscreen = document.createElement('canvas');
  offscreen.width  = 800;
  offscreen.height = 600;
  const oc = offscreen.getContext('2d');
  const grad = oc.createLinearGradient(0, 0, 800, 600);
  grad.addColorStop(0, '#1a1a2e');
  grad.addColorStop(0.5, '#16213e');
  grad.addColorStop(1, '#0f3460');
  oc.fillStyle = grad;
  oc.fillRect(0, 0, 800, 600);
  // Grid pattern
  oc.strokeStyle = 'rgba(124,111,255,0.1)';
  oc.lineWidth = 1;
  for (let x = 0; x < 800; x += 40) { oc.beginPath(); oc.moveTo(x, 0); oc.lineTo(x, 600); oc.stroke(); }
  for (let y = 0; y < 600; y += 40) { oc.beginPath(); oc.moveTo(0, y); oc.lineTo(800, y); oc.stroke(); }
  oc.fillStyle = 'rgba(124,111,255,0.15)';
  oc.beginPath(); oc.arc(400, 300, 120, 0, Math.PI * 2); oc.fill();
  oc.fillStyle = '#7c6fff';
  oc.font = 'bold 56px Impact';
  oc.textAlign = 'center';
  oc.textBaseline = 'middle';
  oc.fillText('SAMPLE IMAGE', 400, 300);
  loadImage(offscreen.toDataURL());
});

//  Mise à jour en temps réel //
[topText, bottomText, textColor, strokeColor, fontSize].forEach(el => {
  el.addEventListener('input', drawMeme);
});

fontSize.addEventListener('input', () => {
  fontSizeVal.textContent = fontSize.value;
});

textColor.addEventListener('input', () => {
  textColorHex.textContent = textColor.value;
});

strokeColor.addEventListener('input', () => {
  strokeColorHex.textContent = strokeColor.value;
});

//  Téléchargement //
btnDownload.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `meme-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

//  Partage //
btnShare.addEventListener('click', () => {
  const url = encodeURIComponent('https://memegen.app');
  const text = encodeURIComponent('Regarde ce mème que j\'ai créé ! ');
  shareTwitter.href  = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
  shareFacebook.href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  shareWhatsapp.href = `https://wa.me/?text=${text}%20${url}`;
  shareModal.hidden = false;
});

shareNative.addEventListener('click', async () => {
  if (!navigator.share) {
    alert('Le partage natif n\'est pas supporté sur ce navigateur.');
    return;
  }
  try {
    const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
    const file = new File([blob], 'meme.png', { type: 'image/png' });
    await navigator.share({ files: [file], title: 'Mon mème', text: 'Créé avec MèmeGen' });
  } catch (e) {
    if (e.name !== 'AbortError') alert('Erreur lors du partage.');
  }
});

closeModal.addEventListener('click', () => { shareModal.hidden = true; });
shareModal.addEventListener('click', (e) => { if (e.target === shareModal) shareModal.hidden = true; });

//  Galerie (localStorage) //
const STORAGE_KEY = 'meme_gallery';

function getGallery() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveGallery(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderGallery() {
  const items = getGallery();
  galleryCount.textContent = items.length;
  galleryGrid.innerHTML = '';

  if (items.length === 0) {
    galleryGrid.innerHTML = '<p class="gallery-empty">Aucun mème sauvegardé pour l\'instant.</p>';
    return;
  }

  items.forEach((dataUrl, index) => {
    const div = document.createElement('div');
    div.className = 'gallery-item';

    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = `Mème ${index + 1}`;
    img.title = 'Cliquer pour télécharger';
    img.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `meme-${index + 1}.png`;
      link.href = dataUrl;
      link.click();
    });

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = '✕';
    del.title = 'Supprimer';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      const updated = getGallery().filter((_, i) => i !== index);
      saveGallery(updated);
      renderGallery();
    });

    div.appendChild(img);
    div.appendChild(del);
    galleryGrid.appendChild(div);
  });
}

btnSave.addEventListener('click', () => {
  const items = getGallery();
  items.unshift(canvas.toDataURL('image/png'));
  saveGallery(items);
  renderGallery();
  const orig = btnSave.textContent;
  btnSave.textContent = '✅ Sauvegardé !';
  btnSave.style.color = 'var(--success)';
  setTimeout(() => {
    btnSave.textContent = orig;
    btnSave.style.color = '';
  }, 1500);
});

btnClear.addEventListener('click', () => {
  if (confirm('Vider toute la galerie ?')) {
    saveGallery([]);
    renderGallery();
  }
});

//  Init //
renderGallery();
