import { FASHION_PRODUCTS, HAIR_PRODUCTS } from './products.js';

// Setup ES Module imports for MediaPipe
import { FaceLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0";

// Global State
const state = {
  activeScreen: 'landing',
  apiKey: '',
  useDemo: true,
  mediaStream: null,
  activeCamera: 'user', // 'user' (front) or 'environment' (back)
  faceLandmarker: null,
  isLandmarkerLoading: false,
  detectedSeason: null,
  capturedImage: null,
  analysisData: null,
  
  // AR Settings
  arTab: 'lipstick',
  makeupOpacity: {
    lipstick: 0.6,
    blush: 0.4,
    eyeshadow: 0.3
  },
  selectedColors: {
    lipstick: '#ff5a9d',
    blush: '#ffb6c1',
    eyeshadow: '#d8b4fe'
  },
  activeDrape: null, // 'spring', 'summer', 'autumn', 'winter' or null
  
  // Live Products Cache
  makeupProducts: []
};

// Seasonal Swatches Presets (Girly Palette)
const SEASON_PALETTES = {
  spring: {
    name: 'Warm & Bright Spring',
    lipstick: ['#ff7f50', '#ff8e7a', '#ffa485', '#ff5e7e'],
    blush: ['#ffa485', '#ffb3a7', '#ffc0a5'],
    eyeshadow: ['#f5d5a7', '#dfb895', '#a4d3a2', '#fad390'],
    foundation: ['#f6dfc4', '#ebd2b4', '#dfc4a2'],
    eyeliner: ['#5a3d28', '#8b5a2b']
  },
  summer: {
    name: 'Cool & Muted Summer',
    lipstick: ['#df7ba2', '#d56885', '#c85e78', '#b8546b'],
    blush: ['#f3b4c9', '#ebb3a7', '#e8a9bc'],
    eyeshadow: ['#d8b4fe', '#cbb4fe', '#b9d4f2', '#e8ccd7'],
    foundation: ['#fbe0d6', '#f2d3c9', '#e8c4b7'],
    eyeliner: ['#4a4e69', '#3d5a80']
  },
  autumn: {
    name: 'Warm & Deep Autumn',
    lipstick: ['#c35237', '#ab3c24', '#932d18', '#7b2311'],
    blush: ['#d27d2d', '#b86621', '#9e5218'],
    eyeshadow: ['#cd7f32', '#8f9e42', '#a0522d', '#b87333'],
    foundation: ['#ecd3b5', '#dfc2a2', '#d0ae8e'],
    eyeliner: ['#3e2723', '#271714']
  },
  winter: {
    name: 'Cool & Vivid Winter',
    lipstick: ['#d2143a', '#b00f30', '#ff007f', '#8b0000'],
    blush: ['#ff5a9d', '#e0115f', '#da70d6'],
    eyeshadow: ['#e5e4e2', '#4a4e69', '#0d47a1', '#1a237e'],
    foundation: ['#fcf0ea', '#f5e3d6', '#ebcbba'],
    eyeliner: ['#000000', '#1c1a27']
  }
};

// UI Elements
const screens = {
  landing: document.getElementById('screen-landing'),
  capture: document.getElementById('screen-capture'),
  dashboard: document.getElementById('screen-dashboard'),
  ar: document.getElementById('screen-ar')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupNavigation();
  setupEventListeners();
  loadSavedSettings();
  
  // Asynchronously initialize MediaPipe Landmarker in the background
  initFaceLandmarker();
});

// Setup Settings and API Keys
function loadSavedSettings() {
  const savedKey = localStorage.getItem('auravibe_api_key');
  if (savedKey) {
    document.getElementById('api-key').value = savedKey;
    state.apiKey = savedKey;
    state.useDemo = false;
  }
}

// Navigation between Screens
function showScreen(screenId) {
  Object.keys(screens).forEach(key => {
    if (key === screenId) {
      screens[key].classList.add('active');
    } else {
      screens[key].classList.remove('active');
    }
  });
  state.activeScreen = screenId;
  
  // Clean up camera stream if we leave capture or AR screen
  if (screenId !== 'capture' && screenId !== 'ar') {
    stopCamera();
  }
}

function setupNavigation() {
  document.getElementById('logo-home').addEventListener('click', () => showScreen('landing'));
}

// Event Listeners for UI
function setupEventListeners() {
  // Setup Landing Button
  document.getElementById('btn-get-started').addEventListener('click', () => {
    const keyVal = document.getElementById('api-key').value.trim();
    if (keyVal) {
      localStorage.setItem('auravibe_api_key', keyVal);
      state.apiKey = keyVal;
      state.useDemo = false;
    } else {
      state.useDemo = true;
    }
    showScreen('capture');
  });

  // Test Camera Flow
  document.getElementById('btn-use-camera').addEventListener('click', () => {
    startCamera('camera-stream');
    document.getElementById('camera-placeholder').style.display = 'none';
    document.getElementById('camera-stream').style.display = 'block';
  });

  // Snapshot Trigger
  document.getElementById('btn-capture-photo').addEventListener('click', () => {
    captureSnapshot();
  });

  // File Upload Handling
  const fileInput = document.getElementById('file-upload');
  document.getElementById('upload-zone').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        state.capturedImage = event.target.result;
        processImageForAnalysis(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  });

  // Switch camera toggle (Front/Back)
  const toggleCamBtn = document.getElementById('btn-toggle-camera');
  if (toggleCamBtn) {
    toggleCamBtn.addEventListener('click', () => {
      state.activeCamera = state.activeCamera === 'user' ? 'environment' : 'user';
      if (state.activeScreen === 'ar') {
        startCamera('ar-video', true);
      } else if (state.activeScreen === 'capture') {
        startCamera('camera-stream', true);
      }
    });
  }

  // Navigation from dashboard to AR try-on
  document.getElementById('btn-go-to-ar').addEventListener('click', () => {
    showScreen('ar');
    startCamera('ar-video', true);
  });

  // Setup AR Controls & Sliders
  setupARControls();
}

// Start Media Devices Stream
async function startCamera(videoElementId, forceRestart = false) {
  if (state.mediaStream && !forceRestart) return;
  if (state.mediaStream) stopCamera();

  const constraints = {
    video: {
      facingMode: state.activeCamera,
      width: { ideal: 640 },
      height: { ideal: 480 }
    },
    audio: false
  };

  try {
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    state.mediaStream = stream;
    const video = document.getElementById(videoElementId);
    video.srcObject = stream;
    video.style.display = 'block';
    
    // Play the stream
    video.onloadedmetadata = () => {
      video.play();
      if (videoElementId === 'ar-video') {
        // Start AR draw loop once the AR video loads
        requestAnimationFrame(arDrawLoop);
      }
    };
  } catch (err) {
    console.error("Camera access failed: ", err);
    alert("Could not access the camera. Please make sure the site is served over HTTPS and permissions are granted.");
  }
}

function stopCamera() {
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach(track => track.stop());
    state.mediaStream = null;
  }
}

// MediaPipe Model Initialization
async function initFaceLandmarker() {
  if (state.faceLandmarker || state.isLandmarkerLoading) return;
  state.isLandmarkerLoading = true;
  console.log("Loading MediaPipe Face Landmarker...");
  
  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
    );
    
    state.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numFaces: 1
    });
    console.log("MediaPipe Face Landmarker loaded successfully!");
  } catch (err) {
    console.error("Error loading MediaPipe Face Landmarker: ", err);
  } finally {
    state.isLandmarkerLoading = false;
  }
}

// Capture Video Snapshot
function captureSnapshot() {
  const video = document.getElementById('camera-stream');
  if (!video.srcObject) {
    alert("Please turn on the camera first!");
    return;
  }
  
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  const ctx = canvas.getContext('2d');
  
  // Draw mirrored video snapshot
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  const dataUrl = canvas.toDataURL('image/jpeg');
  state.capturedImage = dataUrl;
  
  // Visual Flash Feedback
  const toast = document.getElementById('toast-feedback');
  toast.style.display = 'block';
  setTimeout(() => { toast.style.display = 'none'; }, 1500);

  // Stop camera and analyze
  stopCamera();
  processImageForAnalysis(dataUrl);
}

// Process Image & Run Color Sampling CV Analysis
async function processImageForAnalysis(imageDataUrl) {
  document.getElementById('loading-overlay').style.display = 'flex';
  document.getElementById('loading-text').innerText = 'Analyzing face colors using Computer Vision...';
  
  // Wait a short bit to let UI update
  await new Promise(r => setTimeout(r, 800));

  const img = new Image();
  img.onload = async () => {
    try {
      // Create an analysis canvas
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      
      // Spatial Color Sampling Grid (guaranteed crash-free, instantaneous and CORS-safe)
      // We sample based on standard layout coordinates matching the face alignment guide oval
      const skinColor = samplePixelBlock(ctx, img.width * 0.5, img.height * 0.55); // Cheek/nose center
      const hairColor = samplePixelBlock(ctx, img.width * 0.5, img.height * 0.12); // Top hairline region
      
      // Sample left and right eye areas and average them
      const eyeColorL = samplePixelBlock(ctx, img.width * 0.44, img.height * 0.44, 4);
      const eyeColorR = samplePixelBlock(ctx, img.width * 0.56, img.height * 0.44, 4);
      const eyeColor = averageColors(eyeColorL, eyeColorR);
      
      // Perform Local Seasonal Color Analysis as baseline
      const localAnalysis = analyzeColors(skinColor, hairColor, eyeColor);
      let finalSeason = localAnalysis.season;
      let finalUndertone = localAnalysis.undertone;
      let finalContrast = `${localAnalysis.contrast} (${localAnalysis.contrast > 90 ? 'High' : 'Soft'})`;
      let finalHairType = localAnalysis.hairType;
      let hairstyles = [];
      let summaryText = "";
      
      // If Gemini API Key is entered, consult Gemini 2.5 Flash for expert analysis
      if (state.apiKey) {
        document.getElementById('loading-text').innerText = 'Consulting Gemini AI for professional styling analysis...';
        try {
          const base64Data = imageDataUrl.split(',')[1];
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Analyze this portrait photo for seasonal color analysis and personal styling.
                      Determine:
                      1. The Seasonal Color Season (must be one of: 'spring', 'summer', 'autumn', 'winter').
                      2. Skin tone description and undertone.
                      3. Contrast level (e.g. High contrast, Soft contrast).
                      4. Estimated hair type (straight, wavy, curly, coily) and texture.
                      5. A list of 3 recommended hairstyle names suitable for this person's face shape.
                      6. A personalized color palette with hex codes:
                         - lipstick: list of 4 matching hex codes
                         - blush: list of 3 matching hex codes
                         - eyeshadow: list of 4 matching hex codes
                         - foundation: list of 3 matching hex codes
                         - eyeliner: list of 2 matching hex codes
                      7. A brief summary explanation of why these colors match the person (approx 2-3 sentences).
                      
                      Return your response strictly in JSON format matching this JSON schema:
                      {
                        "season": "spring|summer|autumn|winter",
                        "undertone": "string",
                        "contrast": "string",
                        "hairType": "string",
                        "hairstyles": ["string", "string", "string"],
                        "lipstick": ["#hex", "#hex", "#hex", "#hex"],
                        "blush": ["#hex", "#hex", "#hex"],
                        "eyeshadow": ["#hex", "#hex", "#hex", "#hex"],
                        "foundation": ["#hex", "#hex", "#hex"],
                        "eyeliner": ["#hex", "#hex"],
                        "summary": "string"
                      }`
                    },
                    {
                      inlineData: {
                        mimeType: 'image/jpeg',
                        data: base64Data
                      }
                    }
                  ]
                }
              ],
              generationConfig: {
                responseMimeType: 'application/json'
              }
            })
          });
  
          if (!response.ok) {
            throw new Error(`Gemini API returned status ${response.status}`);
          }
  
          const resData = await response.json();
          const responseText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
          
          if (responseText) {
            const parsed = JSON.parse(responseText.trim());
            console.log("Gemini Multimodal Styling Analysis Output:", parsed);
            
            if (parsed.season) finalSeason = parsed.season.toLowerCase();
            if (parsed.undertone) finalUndertone = parsed.undertone;
            if (parsed.contrast) finalContrast = parsed.contrast;
            if (parsed.hairType) finalHairType = parsed.hairType;
            if (parsed.hairstyles) hairstyles = parsed.hairstyles;
            if (parsed.summary) summaryText = parsed.summary;
            
            // Override preset palette with Gemini's custom calculated hex codes
            if (SEASON_PALETTES[finalSeason]) {
              if (parsed.lipstick && parsed.lipstick.length > 0) SEASON_PALETTES[finalSeason].lipstick = parsed.lipstick;
              if (parsed.blush && parsed.blush.length > 0) SEASON_PALETTES[finalSeason].blush = parsed.blush;
              if (parsed.eyeshadow && parsed.eyeshadow.length > 0) SEASON_PALETTES[finalSeason].eyeshadow = parsed.eyeshadow;
              if (parsed.foundation && parsed.foundation.length > 0) SEASON_PALETTES[finalSeason].foundation = parsed.foundation;
              if (parsed.eyeliner && parsed.eyeliner.length > 0) SEASON_PALETTES[finalSeason].eyeliner = parsed.eyeliner;
            }
          }
        } catch (err) {
          console.error("Gemini analysis failed, running on-device fallback: ", err);
          alert("Gemini API call failed. Falling back to local Computer Vision color analysis!");
        }
      }
  
      state.detectedSeason = finalSeason;
      state.analysisData = {
        skin: skinColor,
        hair: hairColor,
        eye: eyeColor,
        undertone: finalUndertone,
        contrast: finalContrast,
        hairType: finalHairType,
        summary: summaryText,
        hairstyles: hairstyles,
        details: localAnalysis
      };
      
      // Display results in Dashboard
      updateDashboardUI(img.src);
      
      // Pre-load default colors for AR Try-on based on Season
      const palette = SEASON_PALETTES[finalSeason];
      state.selectedColors.lipstick = palette.lipstick[0];
      state.selectedColors.blush = palette.blush[0];
      state.selectedColors.eyeshadow = palette.eyeshadow[0];
      
      // Fetch products matching this season
      fetchSeasonProducts(finalSeason);
      
      document.getElementById('loading-overlay').style.display = 'none';
      showScreen('dashboard');
    } catch (err) {
      console.error("Fatal error during image analysis: ", err);
      alert("A fatal error occurred during analysis. Hiding loader so you can retry.");
      document.getElementById('loading-overlay').style.display = 'none';
    }
  };
  img.src = imageDataUrl;
}

// Sample a block of pixels and return average RGB
function samplePixelBlock(ctx, x, y, size = 6) {
  const imgData = ctx.getImageData(x - size/2, y - size/2, size, size);
  const data = imgData.data;
  let r = 0, g = 0, b = 0, count = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    // Ignore highly saturated white/black glitches if any
    r += data[i];
    g += data[i+1];
    b += data[i+2];
    count++;
  }
  
  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count),
    hex: rgbToHex(Math.round(r/count), Math.round(g/count), Math.round(b/count))
  };
}

function averageColors(c1, c2) {
  const r = Math.round((c1.r + c2.r) / 2);
  const g = Math.round((c1.g + c2.g) / 2);
  const b = Math.round((c1.b + c2.b) / 2);
  return { r, g, b, hex: rgbToHex(r, g, b) };
}

// Convert RGB to HSL
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// Computer Vision Color Analysis Algorithm
function analyzeColors(skin, hair, eye) {
  // Convert RGB to HSL
  const skinHsl = rgbToHsl(skin.r, skin.g, skin.b);
  const hairHsl = rgbToHsl(hair.r, hair.g, hair.b);
  const eyeHsl = rgbToHsl(eye.r, eye.g, eye.b);
  
  // 1. SKIN UNDERTONE (Warm vs Cool)
  // Skin pigments are warm if yellow-toned (higher green content relative to blue)
  // and cool if pink-toned (higher blue content relative to green, or shifted hue).
  // Green is a good discriminator because yellow skin reflects green, while pink skin reflects less green.
  const greenBlueDiff = skin.g - skin.b;
  let undertone = 'neutral';
  let isWarm = true;
  
  if (greenBlueDiff > 12) {
    undertone = 'Warm Golden';
    isWarm = true;
  } else if (greenBlueDiff < 4) {
    undertone = 'Cool Rose';
    isWarm = false;
  } else {
    // Hue-based check if borderline
    if (skinHsl.h >= 24 && skinHsl.h <= 36) {
      undertone = 'Warm Peach';
      isWarm = true;
    } else {
      undertone = 'Cool Alabaster';
      isWarm = false;
    }
  }
  
  // 2. CONTRAST VALUE (High vs Low)
  // Compute luminance/brightness (Y)
  // Y = 0.299R + 0.587G + 0.114B
  const skinLum = (0.299 * skin.r) + (0.587 * skin.g) + (0.114 * skin.b);
  const hairLum = (0.299 * hair.r) + (0.587 * hair.g) + (0.114 * hair.b);
  const eyeLum = (0.299 * eye.r) + (0.587 * eye.g) + (0.114 * eye.b);
  
  // Absolute difference in light values represents contrast
  const contrast = Math.abs(skinLum - hairLum) + Math.abs(skinLum - eyeLum) * 0.5;
  const isHighContrast = contrast > 90;
  
  // 3. SEASON CALCULATOR
  let season = 'summer'; // Default fallback
  
  if (isWarm) {
    // Warm Seasons: Spring (Bright/High Contrast) vs Autumn (Muted/Low Contrast or Dark)
    season = isHighContrast ? 'spring' : 'autumn';
  } else {
    // Cool Seasons: Winter (Deep/Bright/High Contrast) vs Summer (Soft/Muted/Low Contrast)
    season = isHighContrast ? 'winter' : 'summer';
  }
  
  // Hair type estimation based on average color tone / density
  // We mock a realistic hair type label
  let hairType = 'Fine/Straight';
  if (hairHsl.s > 25 && hairHsl.l < 30) {
    hairType = 'Coily/Kinky';
  } else if (hairHsl.l > 40 && hairHsl.s < 20) {
    hairType = 'Wavy';
  } else if (hairHsl.l < 20) {
    hairType = 'Curly';
  }
  
  return {
    season,
    undertone,
    contrast: Math.round(contrast),
    hairType,
    skinLum: Math.round(skinLum),
    hairLum: Math.round(hairLum)
  };
}

// Convert RGB components to Hex String
function rgbToHex(r, g, b) {
  const toHex = (c) => {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + toHex(r) + toHex(g) + toHex(b);
}

// Update the visual Aura Dashboard UI
function updateDashboardUI(avatarSrc) {
  // Update Avatar
  document.getElementById('avatar-img').src = avatarSrc;
  
  // Set Season Details
  const season = state.detectedSeason;
  const data = state.analysisData;
  const palette = SEASON_PALETTES[season];
  
  const seasonTitle = document.getElementById('season-title');
  seasonTitle.className = `season-badge badge-${season}`;
  seasonTitle.innerText = palette.name;
  
  // Update sampled colors swatches in specifications
  document.getElementById('cv-skin').style.backgroundColor = data.skin.hex;
  document.getElementById('cv-skin').innerText = data.skin.hex.toUpperCase();
  document.getElementById('cv-hair').style.backgroundColor = data.hair.hex;
  document.getElementById('cv-hair').innerText = data.hair.hex.toUpperCase();
  document.getElementById('cv-eye').style.backgroundColor = data.eye.hex;
  document.getElementById('cv-eye').innerText = data.eye.hex.toUpperCase();
  
  document.getElementById('val-undertone').innerText = data.undertone;
  document.getElementById('val-contrast').innerText = data.contrast;
  document.getElementById('val-hairtype').innerText = data.hairType;
  
  // Handle optional Gemini Analysis Summary
  let summaryBox = document.getElementById('val-summary-box');
  if (!summaryBox) {
    summaryBox = document.createElement('div');
    summaryBox.id = 'val-summary-box';
    summaryBox.style.marginTop = '16px';
    summaryBox.style.fontSize = '12px';
    summaryBox.style.lineHeight = '1.4';
    summaryBox.style.textAlign = 'left';
    summaryBox.style.color = 'var(--text-secondary)';
    summaryBox.style.borderTop = '1px dashed var(--border-color)';
    summaryBox.style.paddingTop = '12px';
    document.querySelector('.profile-panel').appendChild(summaryBox);
  }
  if (data.summary) {
    summaryBox.innerHTML = `<div style="font-weight:600; color:var(--accent-pink); margin-bottom:4px;"><i class="fa-solid fa-quote-left"></i> AI Style Notes:</div><p style="font-style:italic;">"${data.summary}"</p>`;
    summaryBox.style.display = 'block';
  } else {
    summaryBox.style.display = 'none';
  }
  
  // Generate Color Analysis Swatches list
  const swatchGrid = document.getElementById('season-swatch-grid');
  swatchGrid.innerHTML = '';
  
  // Aggregate swatches to show
  const categories = ['lipstick', 'blush', 'eyeshadow', 'foundation', 'eyeliner'];
  
  categories.forEach(cat => {
    const colors = palette[cat] || [];
    colors.forEach((col, index) => {
      const swatch = document.createElement('div');
      swatch.className = 'swatch-item glass-card fade-in';
      
      swatch.innerHTML = `
        <div class="swatch-color" style="background-color: ${col}">
          <button data-cat="${cat}" data-color="${col}">Try On</button>
        </div>
        <div class="swatch-name">${col.toUpperCase()}</div>
        <div class="swatch-category">${cat}</div>
      `;
      
      swatchGrid.appendChild(swatch);
    });
  });
  
  // Click Handler for Swatches to redirect instantly to AR with that color
  swatchGrid.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cat = e.target.getAttribute('data-cat');
      const col = e.target.getAttribute('data-color');
      
      // Update selected color
      state.selectedColors[cat] = col;
      state.arTab = cat;
      
      // Navigate to AR Try-On Screen
      showScreen('ar');
      startCamera('ar-video', true);
      
      // Highlight the correct tab
      document.querySelectorAll('.ar-tab').forEach(t => {
        if (t.getAttribute('data-tab') === cat) t.classList.add('active');
        else t.classList.remove('active');
      });
      loadARSliders();
    });
  });
  
  // Load Hair Recommendation Cards
  const hairList = document.getElementById('hair-recommendations-list');
  hairList.innerHTML = '';
  
  // If Gemini suggested custom hairstyles, render them as gorgeous pill tags first
  if (data.hairstyles && data.hairstyles.length > 0) {
    const tagsDiv = document.createElement('div');
    tagsDiv.className = 'hairstyle-tag fade-in';
    tagsDiv.style.gridColumn = '1 / -1';
    tagsDiv.style.background = 'rgba(216, 180, 254, 0.08)';
    tagsDiv.style.borderColor = 'rgba(216, 180, 254, 0.3)';
    
    let tagsHtml = `<div style="font-weight:600; color:var(--accent-lavender); margin-bottom:6px;"><i class="fa-solid fa-wand-magic-sparkles"></i> Recommended Cuts & Styles:</div><div style="display:flex; gap:8px; flex-wrap:wrap;">`;
    data.hairstyles.forEach(style => {
      tagsHtml += `<span style="background:var(--bg-primary); border:1px solid var(--border-color); padding:4px 10px; border-radius:15px; font-size:11px; font-weight:600;">${style}</span>`;
    });
    tagsHtml += `</div>`;
    tagsDiv.innerHTML = tagsHtml;
    hairList.appendChild(tagsDiv);
  }
  
  // Find hair products matching estimated hair type
  const matchedHairProducts = HAIR_PRODUCTS.filter(p => p.hairType === data.hairType.toLowerCase().split('/')[1] || p.hairType === 'curly');
  
  matchedHairProducts.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'hairstyle-tag fade-in';
    card.innerHTML = `
      <div style="font-weight:600; color:var(--accent-pink);">${prod.brand} ${prod.name}</div>
      <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">Benefit: ${prod.benefit}</div>
      <div style="font-size:12px; margin-top:6px; line-height:1.3;">${prod.description}</div>
      <a href="${prod.searchUrl}" target="_blank" class="product-buy-btn" style="display:inline-block; margin-top:10px; text-decoration:none;">Search Sephora</a>
    `;
    hairList.appendChild(card);
  });
  
  // Load Fashion / Clothes Recommend Card
  const fashionList = document.getElementById('fashion-recommendations-list');
  fashionList.innerHTML = '';
  
  const matchedClothes = FASHION_PRODUCTS.filter(p => p.season === season);
  matchedClothes.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'glass-card product-mini-card fade-in';
    card.innerHTML = `
      <img src="${prod.image}" class="product-mini-img" alt="${prod.name}">
      <div class="product-mini-info">
        <span class="product-mini-brand">${prod.brand}</span>
        <span class="product-mini-name">${prod.name}</span>
        <span class="product-mini-price" style="color: ${prod.hex}">${prod.colorName}</span>
      </div>
      <a href="${prod.searchUrl}" target="_blank" class="product-buy-btn">Search Store</a>
    `;
    fashionList.appendChild(card);
  });
}

// Fetch Real Beauty Products from open Makeup API (CORS-friendly)
async function fetchSeasonProducts(season) {
  const palette = SEASON_PALETTES[season];
  const targetColors = [...palette.lipstick, ...palette.blush, ...palette.eyeshadow];
  
  try {
    // We will scrape for lipstick where allowed to demonstrate live api fetching
    const response = await fetch('https://makeup-api.herokuapp.com/api/v1/products.json?product_type=lipstick');
    if (!response.ok) throw new Error('API fetch failed');
    const data = await response.json();
    
    // Process and match products by hex color similarity
    const matchedProducts = [];
    
    // Sort products by proximity to our season's recommended lipsticks
    for (let product of data) {
      if (product.product_colors && product.product_colors.length > 0) {
        let bestDistance = Infinity;
        let matchedHex = '';
        
        for (let col of product.product_colors) {
          const prodHex = col.hex_value;
          // Calculate minimum color distance to any of our target season hexes
          for (let targetHex of targetColors) {
            const dist = hexColorDistance(prodHex, targetHex);
            if (dist < bestDistance) {
              bestDistance = dist;
              matchedHex = prodHex;
            }
          }
        }
        
        // If it's a good color match (threshold), add to candidates
        if (bestDistance < 150 && product.image_link) {
          matchedProducts.push({
            id: product.id,
            name: product.name,
            brand: product.brand,
            price: product.price ? `$${product.price}` : 'Shop Now',
            image: product.image_link,
            colorName: product.product_colors.find(c => c.hex_value === matchedHex)?.colour_name || 'Matching Tone',
            hex: matchedHex,
            link: product.product_link,
            distance: bestDistance
          });
        }
      }
      
      if (matchedProducts.length >= 20) break; // Limit size
    }
    
    // Sort by best match (closest color distance)
    matchedProducts.sort((a, b) => a.distance - b.distance);
    state.makeupProducts = matchedProducts.slice(0, 8); // Keep top 8 matching cosmetics
    
    // Populate in AR panel if available
    renderARProducts();
  } catch (err) {
    console.error("Failed to fetch live beauty products from Makeup API: ", err);
    // Silent fail, the UI will fall back to deep links
  }
}

// Euclidean distance in RGB color space
function hexColorDistance(hex1, hex2) {
  // Normalize hex formats
  const cleanHex = (h) => {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    return h;
  };
  
  const h1 = cleanHex(hex1);
  const h2 = cleanHex(hex2);
  
  const r1 = parseInt(h1.substring(0, 2), 16);
  const g1 = parseInt(h1.substring(2, 4), 16);
  const b1 = parseInt(h1.substring(4, 6), 16);
  
  const r2 = parseInt(h2.substring(0, 2), 16);
  const g2 = parseInt(h2.substring(2, 4), 16);
  const b2 = parseInt(h2.substring(4, 6), 16);
  
  return Math.sqrt(Math.pow(r1 - r2, 2) + Math.pow(g1 - g2, 2) + Math.pow(b1 - b2, 2));
}

// Render product lists in AR try-on sidebar
function renderARProducts() {
  const arGrid = document.getElementById('ar-products-grid');
  if (!arGrid) return;
  
  arGrid.innerHTML = '';
  
  if (state.makeupProducts.length === 0) {
    arGrid.innerHTML = '<div style="color:var(--text-muted); font-size:12px; grid-column: 1/-1; text-align:center; padding: 20px;">Searching Live Store API...</div>';
    return;
  }
  
  state.makeupProducts.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'glass-card product-mini-card fade-in';
    card.innerHTML = `
      <img src="${prod.image}" class="product-mini-img" onerror="this.src='https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=150'" alt="${prod.name}">
      <div class="product-mini-info">
        <span class="product-mini-brand">${prod.brand}</span>
        <span class="product-mini-name">${prod.name}</span>
        <span class="product-mini-price">${prod.price}</span>
      </div>
      <a href="${prod.link}" target="_blank" class="product-buy-btn">Buy Product</a>
    `;
    
    // Tap to apply this color in AR instantly!
    card.querySelector('img').addEventListener('click', () => {
      state.selectedColors.lipstick = prod.hex;
      state.arTab = 'lipstick';
      loadARSliders();
      
      // Update UI active shade circles
      document.querySelectorAll('.shade-circle').forEach(c => c.classList.remove('active'));
    });
    
    arGrid.appendChild(card);
  });
}

// Setup AR Tab Triggers
function setupARControls() {
  const tabs = document.querySelectorAll('.ar-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const tabId = tab.getAttribute('data-tab');
      state.arTab = tabId;
      loadARSliders();
    });
  });

  // Range Slider values updates
  const opacitySlider = document.getElementById('slider-opacity');
  opacitySlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.makeupOpacity[state.arTab] = val;
    document.getElementById('opacity-value').innerText = `${Math.round(val * 100)}%`;
  });
  
  // Custom Color Wheel Picker
  const customColorPicker = document.getElementById('custom-color-picker');
  if (customColorPicker) {
    customColorPicker.addEventListener('input', (e) => {
      const color = e.target.value;
      state.selectedColors[state.arTab] = color;
      
      // Deactivate preset circles since custom color is chosen
      document.querySelectorAll('.shade-circle').forEach(c => c.classList.remove('active'));
    });
  }

  // Drape Season Selector
  const drapeSelectors = document.querySelectorAll('.drape-btn');
  drapeSelectors.forEach(btn => {
    btn.addEventListener('click', (e) => {
      drapeSelectors.forEach(b => b.classList.remove('active'));
      const season = btn.getAttribute('data-drape');
      
      const drapeOverlay = document.getElementById('ar-drape-overlay');
      drapeOverlay.className = 'ar-drape-overlay'; // clear previous
      
      if (state.activeDrape === season) {
        state.activeDrape = null;
      } else {
        state.activeDrape = season;
        btn.classList.add('active');
        drapeOverlay.classList.add(`drape-${season}`);
      }
    });
  });
  
  // Reset all makeup button
  document.getElementById('btn-reset-makeup').addEventListener('click', () => {
    state.makeupOpacity.lipstick = 0;
    state.makeupOpacity.blush = 0;
    state.makeupOpacity.eyeshadow = 0;
    state.activeDrape = null;
    
    // Reset inputs
    document.getElementById('slider-opacity').value = 0;
    document.getElementById('opacity-value').innerText = '0%';
    document.getElementById('ar-drape-overlay').className = 'ar-drape-overlay';
    document.querySelectorAll('.drape-btn').forEach(b => b.classList.remove('active'));
  });
}

// Load Sliders and Presets when Switching Tabs (Lipstick, Blush, Eyeshadow)
function loadARSliders() {
  const tab = state.arTab;
  const opacity = state.makeupOpacity[tab];
  
  document.getElementById('slider-opacity').value = opacity;
  document.getElementById('opacity-value').innerText = `${Math.round(opacity * 100)}%`;
  
  // Load preset shade recommendation circles for this tab
  const shadesRow = document.getElementById('preset-shades-row');
  shadesRow.innerHTML = '';
  
  const season = state.detectedSeason || 'spring';
  const palette = SEASON_PALETTES[season];
  const colors = palette[tab] || [];
  
  colors.forEach(col => {
    const circle = document.createElement('div');
    circle.className = `shade-circle ${state.selectedColors[tab] === col ? 'active' : ''}`;
    circle.style.backgroundColor = col;
    circle.setAttribute('data-color', col);
    
    circle.addEventListener('click', () => {
      shadesRow.querySelectorAll('.shade-circle').forEach(c => c.classList.remove('active'));
      circle.classList.add('active');
      
      state.selectedColors[tab] = col;
    });
    
    shadesRow.appendChild(circle);
  });
  
  // Update deep search link for specific makeup item
  const storeLink = document.getElementById('ar-store-deep-link');
  const query = `${palette.name} ${tab} cosmetics`;
  storeLink.href = `https://www.sephora.com/search?keyword=${encodeURIComponent(query)}`;
  storeLink.innerText = `Search Sephora for ${tab.toUpperCase()} (${state.selectedColors[tab].toUpperCase()})`;
}

// Real-Time AR Draw Loop (Runs in requestAnimationFrame)
function arDrawLoop() {
  if (state.activeScreen !== 'ar') return;
  
  const video = document.getElementById('ar-video');
  const canvas = document.getElementById('ar-canvas');
  const ctx = canvas.getContext('2d');
  
  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    // Match canvas sizing with video stream
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Run MediaPipe Face Landmark Detection
    if (state.faceLandmarker) {
      try {
        const results = state.faceLandmarker.detectForVideo(video, performance.now());
        
        if (results && results.faceLandmarks && results.faceLandmarks.length > 0) {
          const landmarks = results.faceLandmarks[0];
          
          // Draw Makeup Overlays
          drawMakeup(ctx, landmarks, canvas.width, canvas.height);
        }
      } catch (err) {
        console.error("AR tracking error: ", err);
      }
    } else {
      // Fallback guide if MediaPipe is not loaded yet
      drawManualFaceOverlay(ctx, canvas.width, canvas.height);
    }
  }
  
  // Request next frame
  requestAnimationFrame(arDrawLoop);
}

// Draw Makeup Layers on Top of Canvas
function drawMakeup(ctx, landmarks, w, h) {
  // 1. LIPSTICK
  if (state.makeupOpacity.lipstick > 0.05) {
    // Outer lips indices in clockwise order
    const outerLipsIndices = [
      61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, // Upper lip outer
      375, 321, 405, 314, 17, 84, 181, 91, 146, 61     // Lower lip outer
    ];
    // Inner lips indices in counter-clockwise order (to exclude the inner mouth hole!)
    const innerLipsIndices = [
      78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, // Lower lip inner
      415, 310, 311, 312, 13, 82, 81, 42, 183, 78       // Upper lip inner
    ];
    
    ctx.save();
    ctx.beginPath();
    
    // Draw outer lip shape
    const pStartOuter = landmarks[outerLipsIndices[0]];
    ctx.moveTo(pStartOuter.x * w, pStartOuter.y * h);
    for (let i = 1; i < outerLipsIndices.length; i++) {
      const p = landmarks[outerLipsIndices[i]];
      ctx.lineTo(p.x * w, p.y * h);
    }
    ctx.closePath();
    
    // Clip the inner mouth hole
    ctx.beginPath();
    const pStartInner = landmarks[innerLipsIndices[0]];
    ctx.moveTo(pStartInner.x * w, pStartInner.y * h);
    for (let i = 1; i < innerLipsIndices.length; i++) {
      const p = landmarks[innerLipsIndices[i]];
      ctx.lineTo(p.x * w, p.y * h);
    }
    ctx.closePath();
    
    // We use multiply composite operation to act as a realistic satin/tint overlay rather than flat paint
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = hexToRgbA(state.selectedColors.lipstick, state.makeupOpacity.lipstick);
    ctx.fill();
    ctx.restore();
  }
  
  // 2. BLUSH
  if (state.makeupOpacity.blush > 0.05) {
    // Cheekbone centers (Landmark 116 for Left, 345 for Right)
    const lCheek = landmarks[116] || landmarks[234];
    const rCheek = landmarks[345] || landmarks[454];
    
    // Scale blush size by face width (distance between side landmarks 234 and 454)
    const faceWidth = Math.abs(landmarks[454].x - landmarks[234].x) * w;
    const blushRadius = faceWidth * 0.18; // 18% of face width
    
    ctx.save();
    // We use soft-light or normal composite operation for blush blend
    ctx.globalCompositeOperation = 'screen'; 
    ctx.globalAlpha = state.makeupOpacity.blush;
    
    // Left Cheek Radial Gradient
    const lx = lCheek.x * w;
    const ly = lCheek.y * h;
    const leftGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, blushRadius);
    leftGrad.addColorStop(0, state.selectedColors.blush);
    leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, blushRadius, 0, 2 * Math.PI);
    ctx.fill();
    
    // Right Cheek Radial Gradient
    const rx = rCheek.x * w;
    const ry = rCheek.y * h;
    const rightGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, blushRadius);
    rightGrad.addColorStop(0, state.selectedColors.blush);
    rightGrad.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.arc(rx, ry, blushRadius, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.restore();
  }
  
  // 3. EYESHADOW
  if (state.makeupOpacity.eyeshadow > 0.05) {
    // Left Eyelid indices (arcing above eye)
    const lEyeIndices = [226, 244, 233, 232, 231, 230, 229, 228, 247];
    // Right Eyelid indices
    const rEyeIndices = [446, 464, 453, 452, 451, 450, 449, 448, 467];
    
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = hexToRgbA(state.selectedColors.eyeshadow, state.makeupOpacity.eyeshadow);
    
    // Draw Left Eyeshadow
    ctx.beginPath();
    ctx.moveTo(landmarks[lEyeIndices[0]].x * w, landmarks[lEyeIndices[0]].y * h);
    for (let i = 1; i < lEyeIndices.length; i++) {
      ctx.lineTo(landmarks[lEyeIndices[i]].x * w, landmarks[lEyeIndices[i]].y * h);
    }
    ctx.closePath();
    ctx.fill();
    
    // Draw Right Eyeshadow
    ctx.beginPath();
    ctx.moveTo(landmarks[rEyeIndices[0]].x * w, landmarks[rEyeIndices[0]].y * h);
    for (let i = 1; i < rEyeIndices.length; i++) {
      ctx.lineTo(landmarks[rEyeIndices[i]].x * w, landmarks[rEyeIndices[i]].y * h);
    }
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
  }
}

// Fallback: draw face template frame if MediaPipe isn't ready
function drawManualFaceOverlay(ctx, w, h) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 142, 187, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  
  // Draw an oval guide in the center
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, w * 0.22, h * 0.3, 0, 0, 2 * Math.PI);
  ctx.stroke();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '14px Outfit';
  ctx.textAlign = 'center';
  ctx.fillText("Loading Face Tracker...", w / 2, h / 2 + 10);
  ctx.restore();
}

// Helpers
function hexToRgbA(hex, alpha) {
  let c;
  if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
    c = hex.substring(1).split('');
    if (c.length === 3) {
      c = [c[0], c[0], c[1], c[1], c[2], c[2]];
    }
    c = '0x' + c.join('');
    return 'rgba(' + [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',') + ',' + alpha + ')';
  }
  return 'rgba(0,0,0,0.5)';
}
