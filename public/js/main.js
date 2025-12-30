const buttons = document.querySelectorAll('.number-btn');
const iframe = document.getElementById('numberFrame');
const statusElement = document.getElementById('status');
let selectedNumber = null;
let iframeReady = false;
const IFRAME_ORIGIN = window.location.origin; // Use same origin for security

// Function to send number to iframe via postMessage
function sendNumberToIframe(number) {
    iframe.contentWindow.postMessage({
        type: 'numberSelected',
        number: number
    }, IFRAME_ORIGIN);
    console.log(`Sent number ${number} to iframe`);
}

// Listen for handshake message from iframe
window.addEventListener('message', (event) => {
    // Verify origin for security
    if (event.origin !== IFRAME_ORIGIN) return;

    if (event.data && event.data.type === 'iFrameReady') {
        iframeReady = true;
        console.log('iFrame handshake complete - ready to receive messages');
        
        // Send acknowledgment back to iframe
        iframe.contentWindow.postMessage({
            type: 'handshakeAcknowledged'
        }, IFRAME_ORIGIN);
    }
});

// Wait for iframe to load
iframe.addEventListener('load', () => {
    console.log('iFrame loaded, waiting for handshake...');
    // The iframe will send a ready message when it's fully initialized
});

buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove selected class from all buttons
        buttons.forEach(btn => btn.classList.remove('selected'));
        
        // Add selected class to clicked button
        button.classList.add('selected');
        
        // Get the selected number
        selectedNumber = parseInt(button.getAttribute('data-number'));
        
        // Update status
        statusElement.textContent = `Selected: ${selectedNumber}`;
        
        // Only send message if iframe is ready (handshake complete)
        if (iframeReady) {
            sendNumberToIframe(selectedNumber);
        } else {
            console.warn('iFrame not ready yet. Please wait...');
            statusElement.textContent = `Selected: ${selectedNumber} (Waiting for iframe...)`;
            
            // Retry after a short delay
            setTimeout(() => {
                if (iframeReady && selectedNumber) {
                    sendNumberToIframe(selectedNumber);
                    statusElement.textContent = `Selected: ${selectedNumber}`;
                }
            }, 500);
        }
    });
});

