const mainDisplay = document.getElementById('main-display');
const secondaryDisplay = document.getElementById('secondary-display');
const onBtn = document.getElementById('onBtn');
const offBtn = document.getElementById('offBtn');

let expression = '';
let isOn = false;
let isEvaluated = false;

function turnOn() {
    isOn = true;
    onBtn.classList.remove('inactive');
    offBtn.classList.add('inactive');
    mainDisplay.value = '0';
    mainDisplay.readOnly = false;
    secondaryDisplay.textContent = '';
    expression = '';
    isEvaluated = false;
}

function turnOff() {
    isOn = false;
    offBtn.classList.remove('inactive');
    onBtn.classList.add('inactive');
    mainDisplay.value = '';
    mainDisplay.readOnly = true;
    secondaryDisplay.textContent = '';
    expression = '';
    isEvaluated = false;
}

function updateDisplay() {
    if (!isOn) return;

    // Sync expression with input if they differ
    if (mainDisplay.value !== (expression || '0') && !isEvaluated) {
        expression = mainDisplay.value;
    }

    if (expression && !isEvaluated) {
        calculateLive();
    } else if (!isEvaluated) {
        secondaryDisplay.textContent = '';
    }
}

mainDisplay.addEventListener('input', () => {
    if (!isOn) return;
    
    // Allow only valid calculator characters: 0-9, ., +, -, *, /, (, ) and space
    let sanitized = mainDisplay.value.replace(/[^-0-9+*/.() ]/g, '');
    if (mainDisplay.value !== sanitized) {
        mainDisplay.value = sanitized;
    }
    
    expression = mainDisplay.value;
    isEvaluated = false;
    updateDisplay();
});

mainDisplay.addEventListener('keydown', (e) => {
    if (!isOn) return;
    
    // Handle calculation triggers
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
        return;
    }

    // Allow functional/control keys
    if (e.key.length > 1 || e.ctrlKey || e.altKey || e.metaKey) {
        return;
    }

    // Restrict to calculator characters
    const allowedChars = /[0-9.+-/*() ]/;
    if (!allowedChars.test(e.key)) {
        e.preventDefault();
    }
});

function insertAtCursor(text) {
    if (!isOn) return;

    const start = mainDisplay.selectionStart;
    const end = mainDisplay.selectionEnd;
    const val = mainDisplay.value;

    if (isEvaluated) {
        expression = text;
        isEvaluated = false;
        mainDisplay.value = expression;
        mainDisplay.selectionStart = mainDisplay.selectionEnd = text.length;
    } else {
        let currentVal = expression || (val === '0' ? '' : val);
        expression = currentVal.substring(0, start) + text + currentVal.substring(end);
        mainDisplay.value = expression;
        mainDisplay.selectionStart = mainDisplay.selectionEnd = start + text.length;
    }
    updateDisplay();
    mainDisplay.focus();
}

function calculateLive() {
    try {
        // Prepare expression for eval: handle trailing operators
        let evalExpr = expression.trim();

        // If it ends with an operator, evaluate the part before it
        if (/[+*/-]$/.test(evalExpr)) {
            evalExpr = evalExpr.slice(0, -1).trim();
        }

        if (evalExpr) {
            // Use a safer eval approach for a calculator
            let result = eval(evalExpr);
            if (result === Infinity || result === -Infinity) {
                secondaryDisplay.textContent = 'Error';
            } else {
                secondaryDisplay.textContent = Math.round(result * 100000000) / 100000000;
            }
        } else {
            secondaryDisplay.textContent = '';
        }
    } catch (e) {
        secondaryDisplay.textContent = '';
    }
}

function appendNumber(num) {
    insertAtCursor(num);
}

function appendOperator(op) {
    insertAtCursor(op);
}

function calculate() {
    if (!isOn || !expression || isEvaluated) return;

    try {
        let result = eval(expression);
        if (result === Infinity || result === -Infinity) {
            secondaryDisplay.textContent = expression + ' =';
            mainDisplay.textContent = 'Error';
            expression = '';
        } else {
            let finalResult = Math.round(result * 100000000) / 100000000;
            secondaryDisplay.textContent = expression + ' =';
            expression = finalResult.toString();
            mainDisplay.value = expression;

            // Trigger animation
            mainDisplay.classList.remove('animate');
            void mainDisplay.offsetWidth; // Trigger reflow
            mainDisplay.classList.add('animate');
        }
        isEvaluated = true;
    } catch (e) {
        mainDisplay.value = 'Error';
        secondaryDisplay.textContent = '';
        expression = '';
    }
}

function clearDisplay() {
    if (!isOn) return;
    expression = '';
    mainDisplay.value = '0';
    isEvaluated = false;
    updateDisplay();
    secondaryDisplay.textContent = '';
}

function deleteLast() {
    if (!isOn || isEvaluated) return;

    const start = mainDisplay.selectionStart;
    const end = mainDisplay.selectionEnd;

    if (start !== end) {
        // Delete selection
        expression = expression.substring(0, start) + expression.substring(end);
        mainDisplay.value = expression || '0';
        mainDisplay.selectionStart = mainDisplay.selectionEnd = start;
    } else if (start > 0) {
        // Delete character before cursor
        expression = expression.substring(0, start - 1) + expression.substring(start);
        mainDisplay.value = expression || '0';
        mainDisplay.selectionStart = mainDisplay.selectionEnd = start - 1;
    }
    updateDisplay();
}

// Initialize with calculator off
turnOff();
