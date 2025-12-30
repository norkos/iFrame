const numberContainer = document.getElementById('numberContainer');
const PARENT_ORIGIN = window.location.origin; // Use same origin for security

// Send handshake message to parent when iframe is ready
function sendHandshake() {
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({
            type: 'iFrameReady'
        }, PARENT_ORIGIN);
        console.log('Handshake sent to parent window');
    }
}

// Listen for messages from parent window
window.addEventListener('message', (event) => {
    // Verify origin for security
    if (event.origin !== PARENT_ORIGIN) return;

    if (event.data && event.data.type === 'handshakeAcknowledged') {
        console.log('Handshake acknowledged by parent');
    }

    if (event.data && event.data.type === 'numberSelected') {
        const number = event.data.number;
        console.log('Received number:', number);
        
        // Render the number as an image (using large styled text)
        renderNumber(number);
    }
});

// Send handshake when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sendHandshake);
} else {
    // DOM is already ready
    sendHandshake();
}

function renderNumber(number) {
    // Create a visual representation of the number
    // Using SVG for better image-like rendering
    const svg = `
        <svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#f0f0f0;stop-opacity:1" />
                </linearGradient>
            </defs>
            <rect width="300" height="300" rx="20" fill="url(#grad)" stroke="#fff" stroke-width="4"/>
            <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="180" font-weight="bold" 
                  fill="#f5576c" text-anchor="middle" dominant-baseline="central" 
                  style="text-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                ${number}
            </text>
        </svg>
    `;
    
    numberContainer.innerHTML = `
        <div class="number-image" style="display: flex; align-items: center; justify-content: center;">
            ${svg}
        </div>
        <div class="number-label">Number ${number} displayed</div>
    `;
}

// Log when iframe script is loaded
console.log('iFrame script loaded');

