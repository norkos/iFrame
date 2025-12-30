# SVG Injection Risk Demonstration - Security Issue #7

## The Vulnerability

In `js/iframe.js`, the `renderNumber()` function constructs SVG using template literals with user input:

```javascript
function renderNumber(number) {
    const svg = `
        <svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
            ...
            <text x="50%" y="50%" ...>
                ${number}  <!-- User input directly inserted! -->
            </text>
        </svg>
    `;
    
    numberContainer.innerHTML = `...${svg}...`;
}
```

**The Problem**: The `${number}` is directly inserted into the SVG template without proper escaping:
- If number contains special characters, it might break SVG structure
- Could potentially inject SVG elements
- While less dangerous than HTML injection, it's still a risk

## The Exploit

When SVG is constructed from template literals with user input, special characters can cause issues:

```javascript
// Potentially problematic payloads:
- "><script>alert('XSS')</script><text x="
- "</text><circle cx="0" cy="0" r="100"/><text>"
- "&lt;script&gt;alert('XSS')&lt;/script&gt;"
```

These payloads can:
1. Break the SVG structure
2. Potentially inject SVG elements (though limited by SVG namespace)
3. Cause rendering errors
4. Lead to unexpected visual output

## How to Test

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open browser console** on any page with the iframe

3. **Send payloads with special characters**:
   ```javascript
   // In browser console
   const iframe = document.querySelector('iframe');
   
   // Try to break SVG structure
   iframe.contentWindow.postMessage({
       type: 'numberSelected',
       number: '"><circle cx="0" cy="0" r="100"/><text x="'
   }, window.location.origin);
   ```

4. **Result**: The SVG may break or render incorrectly, demonstrating the vulnerability

**Note**: SVG injection is less dangerous than HTML injection because SVG has its own namespace, but it's still a security concern.

## Why This Works

The SVG template uses template literals with direct insertion:

1. User input is directly inserted into the SVG string
2. No escaping or sanitization is performed
3. Special characters can break the SVG structure
4. While SVG namespace limits script execution, it can still cause issues

## The Fix

Use `createElementNS` and `textContent` for safe SVG construction:

```javascript
function renderNumber(number) {
    // Validate input first
    if (typeof number !== 'number' || isNaN(number) || !isFinite(number)) {
        console.error('Invalid number');
        return;
    }
    
    // Clear container
    numberContainer.innerHTML = '';
    
    // Create container div
    const imageDiv = document.createElement('div');
    imageDiv.className = 'number-image';
    imageDiv.style.cssText = 'display: flex; align-items: center; justify-content: center;';
    
    // Create SVG safely
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '300');
    svg.setAttribute('height', '300');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    // Create defs and gradient safely
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'grad');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '100%');
    
    // Create stops
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('style', 'stop-color:#ffffff;stop-opacity:1');
    
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('style', 'stop-color:#f0f0f0;stop-opacity:1');
    
    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.appendChild(defs);
    
    // Create rect
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', '300');
    rect.setAttribute('height', '300');
    rect.setAttribute('rx', '20');
    rect.setAttribute('fill', 'url(#grad)');
    rect.setAttribute('stroke', '#fff');
    rect.setAttribute('stroke-width', '4');
    svg.appendChild(rect);
    
    // Create text element safely - textContent automatically escapes!
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', '50%');
    text.setAttribute('y', '50%');
    text.setAttribute('font-family', 'Arial, sans-serif');
    text.setAttribute('font-size', '180');
    text.setAttribute('font-weight', 'bold');
    text.setAttribute('fill', '#f5576c');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('style', 'text-shadow: 0 5px 15px rgba(0,0,0,0.2);');
    text.textContent = number; // textContent automatically escapes!
    svg.appendChild(text);
    
    imageDiv.appendChild(svg);
    
    // Create label safely
    const labelDiv = document.createElement('div');
    labelDiv.className = 'number-label';
    labelDiv.textContent = `Number ${number} displayed`; // textContent escapes!
    
    numberContainer.appendChild(imageDiv);
    numberContainer.appendChild(labelDiv);
}
```

**Key Points**:
- Use `createElementNS` for SVG elements (not `createElement`)
- Use `textContent` instead of `innerHTML` - it automatically escapes
- Always validate input before using it
- Avoid template literals with user input for SVG/HTML construction
- Consider using a library for SVG manipulation if needed

