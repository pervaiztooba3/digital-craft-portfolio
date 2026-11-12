// ==========================================
// VIRTUAL TRY-ON CANVAS CONTROLLER
// ==========================================

let canvas, ctx;
let bgImage = new Image();
let garmentImage = new Image();

let bgLoaded = false;
let garmentLoaded = false;

// Garment state parameters
let garmentX = 100;
let garmentY = 120;
let garmentWidth = 200;
let garmentHeight = 240;
let garmentScale = 1.0;
let garmentRotation = 0; // in degrees

// Interactive dragging state
let isDragging = false;
let startX, startY;
let activeProductId = 1; // Default selected product

// Fallback products list (used if the API or database is unavailable)
const fallbackProducts = [
    { id: 1, name: 'Classic Denim Jacket', category: 'Jacket', image_url: '/images/garments/jacket.svg', price: 49.99, thumb_url: '/images/garments/jacket.svg' },
    { id: 2, name: 'Casual Slim Fit Shirt', category: 'Shirt', image_url: '/images/garments/shirt.svg', price: 29.99, thumb_url: '/images/garments/shirt.svg' },
    { id: 3, name: 'Summer Floral Dress', category: 'Dress', image_url: '/images/garments/dress.svg', price: 39.99, thumb_url: '/images/garments/dress.svg' },
    { id: 4, name: 'Black Slim Jeans', category: 'Pants', image_url: '/images/garments/jeans.svg', price: 34.99, thumb_url: '/images/garments/jeans.svg' }
];

function garmentUrlForCategory(category) {
    const cat = String(category || '').toLowerCase();
    if (cat.includes('dress')) return '/images/garments/dress.svg';
    if (cat.includes('pant') || cat.includes('jean')) return '/images/garments/jeans.svg';
    if (cat.includes('shirt')) return '/images/garments/shirt.svg';
    return '/images/garments/jacket.svg';
}

document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    loadProducts();
    setupImageUpload();
});

function initCanvas() {
    canvas = document.getElementById('tryon-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    // Load Default Model
    bgImage.src = '/images/models/model1.svg';
    bgImage.onload = () => {
        bgLoaded = true;
        drawCanvas();
    };
    bgImage.onerror = () => {
        bgLoaded = false;
        drawCanvas();
    };

    // Load Default Garment
    garmentImage.src = fallbackProducts[0].image_url;
    garmentImage.onload = () => {
        garmentLoaded = true;
        resetGarmentPosition();
    };

    // Event Listeners for dragging the garment on canvas
    canvas.addEventListener('mousedown', startDrag);
    canvas.addEventListener('mousemove', dragGarment);
    canvas.addEventListener('mouseup', endDrag);
    canvas.addEventListener('mouseleave', endDrag);

    // Touch support for mobiles
    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }
    });
    canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }
    });
    canvas.addEventListener('touchend', () => {
        const mouseEvent = new MouseEvent('mouseup', {});
        canvas.dispatchEvent(mouseEvent);
    });
}

// Draw the model and the interactive garment overlay
function drawCanvas() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Model Image (Fit to canvas)
    if (bgLoaded) {
        // Draw centered and covered
        const scale = Math.max(canvas.width / bgImage.width, canvas.height / bgImage.height);
        const x = (canvas.width / 2) - (bgImage.width / 2) * scale;
        const y = (canvas.height / 2) - (bgImage.height / 2) * scale;
        ctx.drawImage(bgImage, x, y, bgImage.width * scale, bgImage.height * scale);
    } else {
        // Fallback color
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px sans-serif';
        ctx.fillText('Loading Model Photo...', 120, 250);
    }

    // 2. Draw Garment Layer
    if (garmentLoaded) {
        ctx.save();
        
        // Translate to the center of the garment for rotation
        const centerX = garmentX + (garmentWidth * garmentScale) / 2;
        const centerY = garmentY + (garmentHeight * garmentScale) / 2;
        
        ctx.translate(centerX, centerY);
        ctx.rotate((garmentRotation * Math.PI) / 180);
        
        // Draw relative to translated origin
        ctx.drawImage(
            garmentImage, 
            -(garmentWidth * garmentScale) / 2, 
            -(garmentHeight * garmentScale) / 2, 
            garmentWidth * garmentScale, 
            garmentHeight * garmentScale
        );
        
        // Draw interactive border indicators when dragging/customizing
        if (isDragging) {
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)';
            ctx.lineWidth = 2;
            ctx.strokeRect(
                -(garmentWidth * garmentScale) / 2 - 2, 
                -(garmentHeight * garmentScale) / 2 - 2, 
                garmentWidth * garmentScale + 4, 
                garmentHeight * garmentScale + 4
            );
        }
        
        ctx.restore();
    }
}

// Drag & Drop logic inside Canvas
function startDrag(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // Check if mouse is within the garment's bounding box
    const gWidth = garmentWidth * garmentScale;
    const gHeight = garmentHeight * garmentScale;

    if (mouseX >= garmentX && mouseX <= garmentX + gWidth &&
        mouseY >= garmentY && mouseY <= garmentY + gHeight) {
        isDragging = true;
        startX = mouseX - garmentX;
        startY = mouseY - garmentY;
        drawCanvas();
    }
}

function dragGarment(e) {
    if (!isDragging) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    garmentX = mouseX - startX;
    garmentY = mouseY - startY;

    drawCanvas();
}

function endDrag() {
    if (isDragging) {
        isDragging = false;
        drawCanvas();
    }
}

// Control buttons functions
function transformGarment(action, value1, value2) {
    if (action === 'move') {
        garmentX += value1;
        garmentY += value2;
    } else if (action === 'scale') {
        garmentScale *= value1;
        // Limit scale range
        if (garmentScale < 0.3) garmentScale = 0.3;
        if (garmentScale > 3.0) garmentScale = 3.0;
    } else if (action === 'rotate') {
        garmentRotation += value1;
    }
    drawCanvas();
}

function resetGarmentPosition() {
    garmentScale = 1.0;
    garmentRotation = 0;
    garmentX = (canvas.width - garmentWidth) / 2;
    garmentY = (canvas.height - garmentHeight) / 2;
    drawCanvas();
}

// Select Preloaded Model
function selectPreloadedModel(element, url) {
    // Update styling
    document.querySelectorAll('.model-option').forEach(el => el.classList.remove('selected'));
    element.classList.add('selected');

    // Update Status Label
    const index = Array.from(element.parentNode.children).indexOf(element) + 1;
    document.getElementById('canvas-status-tag').textContent = `Active Model: Model ${index}`;

    // Load new background
    bgLoaded = false;
    drawCanvas();

    bgImage.src = url;
    bgImage.onload = () => {
        bgLoaded = true;
        drawCanvas();
    };
}

// Setup User Photo Upload
function setupImageUpload() {
    const fileInput = document.getElementById('file-input');
    if (!fileInput) return;

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            document.querySelectorAll('.model-option').forEach(el => el.classList.remove('selected'));
            document.getElementById('canvas-status-tag').textContent = 'Active Model: Custom Upload';

            bgLoaded = false;
            drawCanvas();

            bgImage.src = event.target.result;
            bgImage.onload = () => {
                bgLoaded = true;
                drawCanvas();
            };
        };
        reader.readAsDataURL(file);
    });
}

// Load Products dynamically from Backend API
async function loadProducts() {
    const listContainer = document.getElementById('products-list-container');
    if (!listContainer) return;

    try {
        const response = await fetch('/api/products');
        const data = await response.json();

        if (data.success && data.products && data.products.length > 0) {
            renderProducts(data.products);
        } else {
            renderProducts(fallbackProducts);
        }
    } catch (error) {
        console.warn('Could not load products from API, loading fallback mockup products.', error);
        renderProducts(fallbackProducts);
    }
}

function renderProducts(products) {
    const listContainer = document.getElementById('products-list-container');
    listContainer.innerHTML = '';

    products.forEach((product, idx) => {
        const tryonUrl = product.image_url || garmentUrlForCategory(product.category);
        const thumbUrl = product.thumb_url || tryonUrl;
        const price = Number(product.price || 0).toFixed(2);

        const card = document.createElement('div');
        card.className = `garment-card ${idx === 0 ? 'selected' : ''}`;
        card.setAttribute('data-id', product.id);
        card.onclick = () => selectGarment(card, product.name, product.category, tryonUrl, product.id);

        card.innerHTML = `
            <div class="garment-thumb">
                <img src="${thumbUrl}" alt="${product.name}" onerror="this.src='${garmentUrlForCategory(product.category)}'">
            </div>
            <div class="garment-info">
                <span class="garment-name">${product.name}</span>
                <span class="garment-price">$${price}</span>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

function selectGarment(element, name, category, url, id) {
    document.querySelectorAll('.garment-card').forEach(el => el.classList.remove('selected'));
    element.classList.add('selected');
    activeProductId = id || 1;

    // Load new garment overlay
    garmentLoaded = false;
    drawCanvas();

    garmentImage.src = url;
    garmentImage.onload = () => {
        garmentLoaded = true;
        resetGarmentPosition();
    };
    
    garmentImage.onerror = () => {
        const fallbackUrl = garmentUrlForCategory(category);
        if (garmentImage.src.indexOf(fallbackUrl) === -1) {
            garmentImage.src = fallbackUrl;
        }
    };
}

// Simulate AI Fitting/Laser Scan
function simulateAIFit() {
    const overlay = document.getElementById('ai-overlay');
    if (!overlay) return;

    overlay.style.display = 'flex';

    setTimeout(() => {
        overlay.style.display = 'none';
        
        // Auto position nicely over body
        garmentScale = 1.15;
        garmentX = (canvas.width - garmentWidth * garmentScale) / 2;
        garmentY = canvas.height * 0.28; // standard torso level
        
        drawCanvas();
        showToast('AI Virtual Try-On completed successfully!');
    }, 2500);
}

// Download final image
function downloadResult() {
    if (!canvas) return;
    
    // Temporarily disable interactive borders if any
    isDragging = false;
    drawCanvas();

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'fashion_tryon_result.png';
    link.href = dataUrl;
    link.click();
}

// Save Session Logs to database
async function saveSessionToDb() {
    try {
        const response = await fetch('/api/auth/status');
        const sessionData = await response.json();

        if (!sessionData.loggedIn) {
            showToast('Please Login first to log your sessions!', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
            return;
        }

        const userImage = bgImage.src.substring(0, 100) + '...'; // truncate for demo storage log
        const resultImage = canvas.toDataURL('image/jpeg', 0.5); // base64 representation

        const saveResponse = await fetch('/api/tryon', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId: activeProductId,
                userImage: userImage,
                resultImage: resultImage
            })
        });

        const saveData = await saveResponse.json();

        if (saveData.success) {
            showToast('Try-on session saved to your history!');
        } else {
            showToast(saveData.error || 'Failed to save session.', 'error');
        }
    } catch (error) {
        console.error('Save session error:', error);
        showToast('Network error, could not save session.', 'error');
    }
}

// Custom Toast Alerts
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-message');

    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.className = 'floating-alert glass-panel';

    if (type === 'success') {
        toast.classList.add('form-alert-success');
    } else {
        toast.classList.add('form-alert-error');
    }

    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}
