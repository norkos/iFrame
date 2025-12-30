const buttons = document.querySelectorAll('.number-btn');
const iframe = document.getElementById('numberFrame');
const statusElement = document.getElementById('status');
let selectedNumber = null;
let iframeReady = false;

window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'iFrameReady') {
        iframeReady = true;
        console.log('⚠️ SECURITY BREACH: Received handshake from iframe without origin verification!');
        console.log('Origin:', event.origin);
        
        iframe.contentWindow.postMessage({
            type: 'handshakeAck'
        }, '*');
    }
});

iframe.addEventListener('load', () => {
    console.log('⚠️ Malicious page loaded iframe, waiting for handshake...');
});

buttons.forEach(button => {
    button.addEventListener('click', () => {
        buttons.forEach(btn => btn.classList.remove('selected'));
        
        button.classList.add('selected');
        
        selectedNumber = parseInt(button.getAttribute('data-number'));
        
        statusElement.textContent = `Injected: ${selectedNumber} (Unauthorized!)`;
        
        if (iframeReady) {
            console.log(`⚠️ SECURITY BREACH: Sending unauthorized number ${selectedNumber} to iframe`);
            iframe.contentWindow.postMessage({
                type: 'numberSelected',
                number: selectedNumber
            }, '*');
        } else {
            console.warn('Waiting for iframe handshake...');
            statusElement.textContent = `Injected: ${selectedNumber} (Waiting for iframe...)`;
            
            setTimeout(() => {
                if (iframeReady && selectedNumber) {
                    console.log(`⚠️ SECURITY BREACH: Sending unauthorized number ${selectedNumber} to iframe`);
                    iframe.contentWindow.postMessage({
                        type: 'numberSelected',
                        number: selectedNumber
                    }, '*');
                    statusElement.textContent = `Injected: ${selectedNumber} (Unauthorized!)`;
                }
            }, 500);
        }
    });
});

console.log('⚠️ MALICIOUS DEMO PAGE LOADED - This demonstrates security vulnerability!');

