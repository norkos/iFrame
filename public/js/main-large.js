const buttons = document.querySelectorAll('.number-btn');
const iframe = document.getElementById('numberFrame');
const statusElement = document.getElementById('status');
const IFRAME_ORIGIN = 'http://localhost:3000'; // window.location.origin;

let selectedNumber = null;
let iframeReady = false;

// handshake
window.addEventListener('message', (event) => {
    if (event.origin !== IFRAME_ORIGIN) return;

    if (event.data && event.data.type === 'iFrameReady') {
        iframeReady = true;
        console.log('iFrame handshake complete - ready to receive messages');
        
        iframe.contentWindow.postMessage({
            type: 'handshakeAck'
        }, IFRAME_ORIGIN);
    }
});

function sendNumberToIframe(number) {
    iframe.contentWindow.postMessage({
        type: 'numberSelected',
        number: number
    }, IFRAME_ORIGIN);
    console.log(`Sent number ${number} to iframe`);
}

iframe.addEventListener('load', () => {
    console.log('iFrame loaded, waiting for handshake...');
});

buttons.forEach(button => {
    button.addEventListener('click', () => {
        buttons.forEach(btn => btn.classList.remove('selected'));   // unselect all buttons
        
        button.classList.add('selected');
        
        selectedNumber = parseInt(button.getAttribute('data-number'));
        
        statusElement.textContent = `Selected: ${selectedNumber}`;
        
        if (iframeReady) {
            sendNumberToIframe(selectedNumber);
        } else {
            console.warn('iFrame not ready yet. Please wait...');
            statusElement.textContent = `Selected: ${selectedNumber} (Waiting for iframe...)`;
            
            setTimeout(() => {
                if (iframeReady && selectedNumber) {
                    sendNumberToIframe(selectedNumber);
                    statusElement.textContent = `Selected: ${selectedNumber}`;
                }
            }, 500);
        }
    });
});

