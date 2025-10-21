class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.memory = [];
        this.history = [];
        this.previousValue = null;
        this.justComputed = false;
        this.memoryJustUsed = false;
         this.operationComputed = false;
        this.clear();
    }

    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.previousValue = null;
        this.justComputed = false;
        this.memoryJustUsed = false;
        this.operationComputed = false;
    }

    delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '-') this.currentOperand = '';
    }

    appendNumber(number) {
        if (this.justComputed) {
            this.clear();
            this.justComputed = false;
        } else if (this.memoryJustUsed) {
            this.clear();
            this.memoryJustUsed = false;
        } else if (this.operationComputed) {
            this.clear();
            this.operationComputed = false;
        }
        
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '' && number === '.') {
            this.currentOperand = '0.';
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') {
            this.currentOperand = 0;
        }

        if (this.justComputed) {
            this.justComputed = false;
        } else if (this.previousValue != null && this.currentOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        if (!isNaN(parseFloat(this.currentOperand))) {
            this.previousValue = parseFloat(this.currentOperand);
        }

        this.previousOperand = this.currentOperand.toString();
        this.currentOperand = '';
        this.justComputed = false;
        this.memoryJustUsed = false;
        this.operationComputed = false;
    }

    compute() {
        const prev = (this.previousValue != null) 
            ? this.previousValue 
            : (this.previousOperand !== '' ? parseFloat(this.previousOperand) : 0);
        
        const current = parseFloat(this.currentOperand === '' ? 0 : this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;
        
        let computation = current;

        if (this.operation) {
            switch (this.operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '−':
                    computation = prev - current;
                    break;
                case '×':
                    computation = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        this.currentOperand = 'Cannot divide by zero';
                        this.operation = undefined;
                        this.previousValue = null;
                        this.justComputed = true;
                        return;
                    }
                    computation = prev / current;
                    break;
            }

            this.previousOperand = `${this.getDisplayNumber(prev)} ${this.operation} ${this.getDisplayNumber(current)} = `;
        } else {
            computation = current;
            this.previousOperand = `${this.getDisplayNumber(current)} = `;
        }

        // Add to history
        this.history.push({
            expression: this.previousOperand,
            result: computation
        });
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousValue = null;
        this.updateHistoryDisplay();
        this.justComputed = true;
    }

    updateButtonStates() {
        const disabled = ((this.currentOperand === 'Cannot divide by zero') || (this.currentOperand === 'Invalid input'));

        const buttonsToDisable = [
            'divide-btn',
            'multiply-btn',
            'subtract-btn',
            'add-btn',
            'reciprocal-btn',
            'square-btn',
            'sqrt-btn',
            'percent-btn',
            'equal-btn',
            'sign-btn',
            'period-btn',
            'mc-btn',
            'mr-btn',
            'mv-btn'
        ];

        const specialButtonsToDisable = [
            'mplus-btn',
            'mminus-btn',
            'ms-btn'
        ];

        buttonsToDisable.forEach(id => {
            const btn = document.getElementById(id);
            if (!btn) return;

            if (disabled) {
                btn.disabled = true;
                if (btn.classList.contains('active')) btn.classList.remove('active')
                btn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                btn.disabled = false;
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        });

        specialButtonsToDisable.forEach(id => {
            const btn = document.getElementById(id);
            if (!btn) return;

            if (disabled) {
                btn.disabled = true;
                btn.classList.remove('active');
                btn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                btn.disabled = false;
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
                btn.classList.add('active');
            }
        });
    }

    // Scientific functions
    percentage() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
        this.operationComputed = true;
    }

    reciprocal() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current) || current === 0) {
            this.currentOperand = 'Cannot divide by zero';
            return;
        }
        this.currentOperand = (1 / current).toString();
        this.operationComputed = true;
    }

    square() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        this.currentOperand = Math.pow(current, 2).toString();
        this.operationComputed = true;
    }

    squareRoot() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current) || current < 0) {
            this.currentOperand = 'Invalid input';
            return;
        }
        this.currentOperand = Math.sqrt(current).toString();
        this.operationComputed = true;
    }

    toggleSign() {
        if (this.currentOperand === '' || this.currentOperand === '0') return;
        this.currentOperand = this.currentOperand.toString().startsWith('-') 
            ? this.currentOperand.slice(1) 
            : '-' + this.currentOperand;
    }

    // Memory functions
    memoryClear(index = null) {
        if (index === null) this.memory = [];
        else this.memory.splice(index, 1);
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updateMemoryDisplay();
    }

    popupMemoryClear(index = null) {
        if (index === null) this.memory = [];
        else this.memory.splice(index, 1);
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updatePopupMemoryDisplay();
    }

    memoryRecall(index = null) {
        if (this.memory.length === 0) return;

        const value = (index != null) ? this.memory[index] : this.memory[this.memory.length - 1];

        this.currentOperand = value.toString();

        if (!this.operation) {
            this.previousOperand = '';
            this.justComputed = false;
        }

        this.justComputed = false;
        this.memoryJustUsed = true;
    }

    memoryAdd(index = null) {
        const current = parseFloat(this.currentOperand) || 0;
        if (this.memory.length === 0) this.memory.push(current);
        else if (index != null) this.memory[index] += current;
        else this.memory[this.memory.length - 1] += current;
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updateMemoryDisplay();
    }

    popupMemoryAdd(index = null) {
        const current = parseFloat(this.currentOperand) || 0;
        if (this.memory.length === 0) this.memory.push(current);
        else if (index != null) this.memory[index] += current;
        else this.memory[this.memory.length - 1] += current;
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updatePopupMemoryDisplay();
    }

    memorySubtract(index = null) {
        const current = parseFloat(this.currentOperand) || 0;
        if (this.memory.length === 0) this.memory.push(-current);
        else if (index != null) this.memory[index] -= current;
        else this.memory[this.memory.length - 1] -= current;
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updateMemoryDisplay();
    }

    popupMemorySubtract(index = null) {
        const current = parseFloat(this.currentOperand) || 0;
        if (this.memory.length === 0) this.memory.push(-current);
        else if (index != null) this.memory[index] -= current;
        else this.memory[this.memory.length - 1] -= current;
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updatePopupMemoryDisplay();
    }

    memoryStore() {
        const current = parseFloat(this.currentOperand) || 0;
        this.memory.push(current);
        this.memoryJustUsed = true;
        this.updateMemoryButtons();
        this.updateMemoryDisplay();
    }

    updateMemoryButtons() {
        const memoryButtonsNeedMemory = ['mc-btn', 'mr-btn', 'mv-btn'];
        const memoryButtonsActive = ['mplus-btn', 'mminus-btn', 'ms-btn'];

        memoryButtonsNeedMemory.forEach(id => {
            const btn = document.getElementById(id);
            if (this.memory.length === 0) {
                btn.classList.remove('active');
            } else {
                btn.classList.add('active');
            }
        });

        memoryButtonsActive.forEach(id => {
            const btn = document.getElementById(id);
            btn.classList.add('active');
        });
    }

    updateMemoryDisplay() {
        const memoryContent = document.getElementById('memory-content');
        if (this.memory.length === 0) {
            memoryContent.innerHTML = '<p class="text-gray-900 text-sm">There\'s nothing saved in memory.</p>';
        } else {
            const memoryHTML = this.memory.slice(-this.memory.length).reverse().map((item, index) => {
                const actualIndex = this.memory.length - 1 - index;
                return `
                    <div class="group relative p-3 bg-white rounded border hover:bg-gray-50 transition flex justify-between items-center">
                        <div class="text-lg font-medium text-gray-800">${this.getDisplayNumber(item)}</div>
                        <div class="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button 
                                class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="clearMemoryItem(${actualIndex})"
                            >
                                MC
                            </button>
                            <button class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="addMemoryItem(${actualIndex})">M+</button>
                            <button class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="subtractMemoryItem(${actualIndex})">M−</button>
                        </div>
                    </div>
                `;
            }).join('');

            memoryContent.innerHTML = `
                <div class="flex flex-col gap-2 overflow-y-auto max-h-[80vh] pr-1">
                    ${memoryHTML}
                </div>
            `;
        }
    }

    updatePopupMemoryDisplay() {
        const popupMemoryContent = document.getElementById('popup-memory');
        if (this.memory.length === 0) {
            popupMemoryContent.innerHTML = '<p class="text-gray-900 text-sm">There\'s nothing saved in memory.</p>';
        } else {
            const memoryHTML = this.memory.slice(-this.memory.length).reverse().map((item, index) => {
                const actualIndex = this.memory.length - 1 - index;
                return `
                    <div class="group relative p-3 bg-white rounded border hover:bg-gray-50 transition flex justify-between items-center">
                        <div class="text-lg font-medium text-gray-800">${this.getDisplayNumber(item)}</div>
                        <div class="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button 
                                class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="clearPopupMemoryItem(${actualIndex})"
                            >
                                MC
                            </button>
                            <button class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="addPopupMemoryItem(${actualIndex})">M+</button>
                            <button class="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 hover:bg-gray-200" 
                                onclick="subtractPopupMemoryItem(${actualIndex})">M−</button>
                        </div>
                    </div>
                `;
            }).join('');

            popupMemoryContent.innerHTML = `
                <div class="flex flex-col gap-2 overflow-y-auto max-h-[55vh] pr-1">
                    ${memoryHTML}
                </div>
            `;
        }
    }

    // History
    updateHistoryDisplay() {
        const historyContent = document.getElementById('history-content');

        if (this.history.length === 0) {
            historyContent.innerHTML = '<p class="text-gray-900 text-sm">There\'s no history yet.</p>';
        } else {
            const historyHTML = this.history.slice(-this.history.length).reverse().map(item => `
                <div class="mb-2 p-2 text-end bg-white rounded border cursor-pointer hover:bg-gray-50"
                    onclick="useHistoryResult('${item.result}', '${item.expression}')">
                    <div class="text-sm text-gray-600">${item.expression}</div>
                    <div class="text-lg font-medium text-gray-800">
                        ${this.getDisplayNumber(item.result)}
                    </div>
                </div>
            `).join('');

            historyContent.innerHTML = `
                <div class="flex-grow overflow-y-auto max-h-[80vh] pr-1">
                    ${historyHTML}
                </div>
                <div class="mt-2 ml-auto">
                    <button 
                        onclick="clearHistory()"
                        class="px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
        }
    }

    clearHistory() {
        this.history.splice(0, this.history.length);
        this.updateHistoryDisplay();
    }

    // Formatter
    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay(expression) {
        if (this.currentOperand === 'Cannot divide by zero' || this.currentOperand === 'Invalid input') {
            this.currentOperandTextElement.innerText = this.currentOperand;
            this.updateButtonStates();
            return;
        }
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand) || '0';

        if (expression) {
            this.previousOperand = expression;
            if (this.justComputed || this.operation != null) {
                this.previousOperandTextElement.innerText = `${expression}`;
            } else {
                this.previousOperandTextElement.innerText = this.history.at(-1)?.expression || '';
            }
        } else {
            if (this.operation != null) {
                this.previousOperandTextElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
            } else if (this.justComputed) {
                this.previousOperandTextElement.innerText = this.history.at(-1)?.expression || '';
            } else {
                this.previousOperandTextElement.innerText = '';
            }
        }
        this.updateButtonStates();
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Button event handlers
function appendNumber(number) {
    calculator.appendNumber(number);
    calculator.updateDisplay();
}

function chooseOperation(operation) {
    calculator.chooseOperation(operation);
    calculator.updateDisplay();
}

function compute() {
    calculator.compute();
    calculator.updateDisplay();
}

function clearAll() {
    calculator.clear();
    calculator.updateDisplay();
}

function clearEntry() {
    calculator.currentOperand = '';
    calculator.updateDisplay();
}

function deleteLast() {
    calculator.delete();
    calculator.updateDisplay();
}

function toggleSign() {
    calculator.toggleSign();
    calculator.updateDisplay();
}

// Scientific functions
function percentage() {
    calculator.percentage();
    calculator.updateDisplay();
}

function reciprocal() {
    calculator.reciprocal();
    calculator.updateDisplay();
}

function square() {
    calculator.square();
    calculator.updateDisplay();
}

function squareRoot() {
    calculator.squareRoot();
    calculator.updateDisplay();
}

// Memory functions
function memoryClear() {
    calculator.memoryClear();
}

function memoryRecall() {
    calculator.memoryRecall();
    calculator.updateDisplay();
}

function memoryAdd() {
    calculator.memoryAdd();
}

function memorySubtract() {
    calculator.memorySubtract();
}

function memoryStore() {
    calculator.memoryStore();
}

function clearMemoryItem(index) {
    calculator.memoryClear(index);
}

function clearPopupMemoryItem(index) {
    calculator.popupMemoryClear(index);
}

function addMemoryItem(index) {
    calculator.memoryAdd(index);
}

function addPopupMemoryItem(index) {
    calculator.popupMemoryAdd(index);
}

function subtractMemoryItem(index) {
    calculator.memorySubtract(index);
}

function subtractPopupMemoryItem(index) {
    calculator.popupMemorySubtract(index);
}

// History functions
function showHistory() {
    document.getElementById('history-content').classList.remove('hidden');
    document.getElementById('memory-content').classList.add('hidden');
    
    // Update tab styles
    document.querySelector('button[onclick="showHistory()"]').classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
    document.querySelector('button[onclick="showHistory()"]').classList.remove('text-gray-500');
    document.querySelector('button[onclick="showMemory()"]').classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
    document.querySelector('button[onclick="showMemory()"]').classList.add('text-gray-500');
}

function clearHistory() {
    calculator.clearHistory();
    calculator.updateHistoryDisplay();
}

function showMemory() {
    document.getElementById('memory-content').classList.remove('hidden');
    document.getElementById('history-content').classList.add('hidden');
    
    // Update tab styles
    document.querySelector('button[onclick="showMemory()"]').classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
    document.querySelector('button[onclick="showMemory()"]').classList.remove('text-gray-500');
    document.querySelector('button[onclick="showHistory()"]').classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
    document.querySelector('button[onclick="showHistory()"]').classList.add('text-gray-500');
    
    // Update memory display
    updateMemoryDisplay();
}

function updateMemoryDisplay() {
    calculator.updateMemoryDisplay();
}

function useHistoryResult(result, expression) {
    calculator.currentOperand = result;
    calculator.operation = undefined;
    calculator.justComputed = true;
    calculator.updateDisplay(expression);
}

function openPopupMemory() {
    const mvBtn = document.getElementById('mv-btn');
    
    if (mvBtn.classList.contains('active')) {
        const modal = document.getElementById('modal');
        modal.classList.remove('hidden');
        updatePopupMemoryDisplay();
    }
}

function closePopupMemory() {
    const modal = document.getElementById('modal');
    modal.classList.add('hidden');
}

function updatePopupMemoryDisplay() {
    calculator.updatePopupMemoryDisplay();
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    // Numbers and decimal point
    if (event.key >= '0' && event.key <= '9' || event.key === '.') {
        appendNumber(event.key);
    }
    
    // Operations
    switch(event.key) {
        case '+':
            chooseOperation('+');
            break;
        case '-':
            chooseOperation('−');
            break;
        case '*':
            chooseOperation('×');
            break;
        case '/':
            event.preventDefault(); // Prevent browser search
            chooseOperation('÷');
            break;
        case 'Enter':
        case '=':
            compute();
            break;
        case 'Escape':
            clearAll();
            break;
        case 'Backspace':
            deleteLast();
            break;
        case 'Delete':
            clearEntry();
            break;
        case '%':
            percentage();
            break;
        case 'r':
        case 'R':
            if (event.ctrlKey) {
                reciprocal();
            }
            break;
        case 's':
        case 'S':
            if (event.ctrlKey) {
                square();
            }
            break;
        case 'q':
        case 'Q':
            if (event.ctrlKey) {
                squareRoot();
            }
            break;
    }
    
    // Prevent default behavior for calculator keys
    if ('0123456789.+-*/=EnterEscapeBackspaceDelete%'.includes(event.key)) {
        event.preventDefault();
    }
});
