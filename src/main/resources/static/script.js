// ============ API BASE URL ============
const API_BASE = '/api/calc';

// ============ SHARED UTILITIES ============
const CalcUtils = {
  getLastNumber(expr) {
    if (!expr) return 0;
    const parts = expr.split(/[\+\−\×\÷]/);
    const last = parts[parts.length - 1].trim();
    return parseFloat(last) || 0;
  },

  replaceLastNumber(expr, newNum) {
    if (!expr) return String(newNum);
    const parts = expr.split(/[\+\−\×\÷]/);
    const last = parts.pop();
    const operator = expr.slice(0, -last.length).match(/[\+\−\×\÷]$/)?.[0] || '';
    return expr.slice(0, -last.length) + String(newNum);
  },

  isOperator(char) {
    return ['+', '−', '×', '÷'].includes(char);
  },

  endsWithOperator(expr) {
    return expr && this.isOperator(expr.slice(-1));
  }
};

function showLoading() {
    const overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'rgba(0,0,0,0.3)';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.zIndex = '9999';
    // Inject spinner style if not present
    if (!document.getElementById('spinner-style')) {
        const style = document.createElement('style');
        style.id = 'spinner-style';
        style.textContent = '@keyframes spin{to{transform:rotate(360deg)}} .spinner{border:4px solid rgba(255,255,255,0.3);border-top:4px solid #fff;border-radius:50%;width:40px;height:40px;animation:spin 1s linear infinite;}';
        document.head.appendChild(style);
    }
    overlay.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(overlay);
}
function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.remove();
}
// ============ CALCULATOR CLASS (shared base) ============
class Calculator {
  constructor(displayId, containerId) {
    this.display = document.getElementById(displayId);
    this.container = document.getElementById(containerId);
    this.input = '';
    this.justCalculated = false;
  }

  updateDisplay() {
    this.display.value = this.input || '0';
    this.display.classList.remove('error');
    if (this.input === 'Error') this.display.classList.add('error');
  }
}

// ============ BASIC CALCULATOR ============
class BasicCalculator extends Calculator {
  constructor() {
    super('basic-display', 'basic-container');
    this.memory = 0;
    this.bindEvents();
  }

  bindEvents() {
    this.container.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        let value = btn.innerText.trim();
        if (btn.id === 'basic-backspace' || btn.querySelector('.fa-delete-left') || btn.querySelector('i')) {
          value = '⌫';
        }
        if (btn.id === 'basic-sign') value = '±';
        this.handleButton(value);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (this.container.style.display === 'none') return;
      this.handleKey(e);
    });
  }

  handleKey(e) {
    const key = e.key;
    if (key === 'Enter') { this.handleButton('='); e.preventDefault(); return; }
    if (key === 'Backspace') { this.handleButton('⌫'); e.preventDefault(); return; }
    const map = { 
      '*': '×', '/': '÷', '-': '−', '+': '+', '.': '.', 
      '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
      '(': '(', ')': ')', '%': '%', 'e': 'E', 'E': 'E'
    };
    if (key in map) { this.handleButton(map[key]); e.preventDefault(); }
  }

  handleButton(value) {
    if (value === 'C') {
      this.input = '';
      this.justCalculated = false;
      this.updateDisplay();
      return;
    }

    if (value === '⌫') {
      if (this.justCalculated) { this.input = ''; this.justCalculated = false; }
      else if (this.input === 'Error') this.input = '';
      else this.input = this.input.slice(0, -1);
      this.updateDisplay();
      return;
    }

    if (value === 'M+') {
      this.memory += parseFloat(this.input) || 0;
      this.justCalculated = true;
      return;
    }
    if (value === 'M-') {
      this.memory -= parseFloat(this.input) || 0;
      this.justCalculated = true;
      return;
    }
    if (value === 'MR') {
      this.input = String(this.memory);
      this.updateDisplay();
      return;
    }
    if (value === 'MS') {
      this.memory = parseFloat(this.input) || 0;
      this.justCalculated = true;
      return;
    }
    if (value === 'MC') {
      this.memory = 0;
      return;
    }

    if (value === '±' || value === '+/-') {
      if (this.input === 'Error' || this.justCalculated) { this.input = ''; this.justCalculated = false; }
      if (!this.input) return;
      const lastNum = CalcUtils.getLastNumber(this.input);
      if (lastNum === 0) return;
      this.input = CalcUtils.replaceLastNumber(this.input, -lastNum);
      this.updateDisplay();
      return;
    }

    if (value === '%') {
      if (this.input === 'Error' || this.justCalculated) { this.input = ''; this.justCalculated = false; }
      if (!this.input) return;
      const lastNum = CalcUtils.getLastNumber(this.input);
      this.input = CalcUtils.replaceLastNumber(this.input, lastNum / 100);
      this.updateDisplay();
      return;
    }

    if (value === 'E') {
      if (this.input === 'Error' || this.justCalculated) { this.input = ''; this.justCalculated = false; }
      if (!this.input || CalcUtils.endsWithOperator(this.input)) {
        this.input += '1e';
      } else {
        this.input += 'e';
      }
      this.updateDisplay();
      return;
    }

    if (value === '.') {
      if (this.input === 'Error') { this.input = '0.'; this.justCalculated = false; this.updateDisplay(); return; }
      if (this.justCalculated) { this.input = '0.'; this.justCalculated = false; this.updateDisplay(); return; }
      const lastNum = CalcUtils.getLastNumber(this.input);
      if (String(lastNum).includes('.')) return;
      if (!this.input || CalcUtils.endsWithOperator(this.input)) {
        this.input += '0.';
        this.updateDisplay();
        return;
      }
      this.input += '.';
      this.updateDisplay();
      return;
    }

    if (value === '=') {
      if (this.input === 'Error') { this.input = ''; this.updateDisplay(); return; }
      this.evaluateExpression(this.input);
      return;
    }

    if (CalcUtils.isOperator(value)) {
      if (this.input === 'Error') { this.input = ''; this.justCalculated = false; }
      if (this.justCalculated) { this.justCalculated = false; }
      if (!this.input) this.input = '0';
      if (CalcUtils.endsWithOperator(this.input)) {
        this.input = this.input.slice(0, -1);
      }
      this.input += value;
      this.updateDisplay();
      return;
    }

    if (value === '(' || value === ')') {
      if (this.input === 'Error' || this.justCalculated) { this.input = ''; this.justCalculated = false; }
      this.input += value;
      this.updateDisplay();
      return;
    }

    // Default: digit keys
    if (this.input === 'Error') { this.input = ''; this.justCalculated = false; }
    if (this.justCalculated) { this.input = ''; this.justCalculated = false; }
    this.input += value;
    this.updateDisplay();
  }

  evaluateExpression(expr) {
    showLoading();
    // Convert UI symbols to JS operators for server processing
    let processed = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    fetch(`${API_BASE}/basic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expression: processed })
    })
    .then(res => {
      if (!res.ok) throw new Error('Backend error');
      return res.json();
    })
    .then(result => {
      hideLoading();
      this.input = String(result);
      this.justCalculated = true;
      this.updateDisplay();
    })
    .catch(() => {
      hideLoading();
      this.input = 'Error';
      this.updateDisplay();
    });
  }
}

// ============ SCIENTIFIC CALCULATOR ============
class ScientificCalculator extends Calculator {
    constructor() {
        super('sci-display', 'scientific-container');
        this.input = '';
        this.lastAns = '0';
        this.isRad = false; // default is Deg
        this.isInv = false; // default is Normal
        this.hasError = false;
        this.justCalculated = false;
        this.bindEvents();
    }

    bindEvents() {
        // Toggle Deg mode
        const degBtn = this.container.querySelector('#sci-deg');
        const radBtn = this.container.querySelector('#sci-rad');
        const modeInd = this.container.querySelector('#sci-mode-indicator');

        degBtn.addEventListener('click', () => {
            this.isRad = false;
            degBtn.classList.add('active');
            radBtn.classList.remove('active');
            if (modeInd) modeInd.textContent = 'DEG';
        });

        radBtn.addEventListener('click', () => {
            this.isRad = true;
            radBtn.classList.add('active');
            degBtn.classList.remove('active');
            if (modeInd) modeInd.textContent = 'RAD';
        });

        // Toggle Inv mode
        const invBtn = this.container.querySelector('#sci-inv');
        invBtn.addEventListener('click', () => {
            this.isInv = !this.isInv;
            invBtn.classList.toggle('active', this.isInv);
            this.updateButtonLabels();
        });

        // Backspace button
        const backspaceBtn = this.container.querySelector('#sci-backspace');
        backspaceBtn.addEventListener('click', () => {
            if (this.justCalculated) {
                this.input = '';
                this.justCalculated = false;
            } else if (this.input === 'Error') {
                this.input = '';
                this.hasError = false;
            } else {
                const funcs = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', 'exp(', 'asin(', 'acos(', 'atan(', 'nthRoot(', 'e^(', '10^(', '√('];
                let removed = false;
                for (let func of funcs) {
                    if (this.input.endsWith(func)) {
                        this.input = this.input.slice(0, -func.length);
                        removed = true;
                        break;
                    }
                }
                if (!removed) this.input = this.input.slice(0, -1);
            }
            this.updateDisplay();
        });

        // Clear button AC
        const acBtn = this.container.querySelector('#sci-ac');
        acBtn.addEventListener('click', () => {
            this.input = '';
            this.hasError = false;
            this.justCalculated = false;
            this.updateDisplay();
            this.updateExpressionDisplay('');
        });

        // Ans button
        const ansBtn = this.container.querySelector('#sci-ans');
        ansBtn.addEventListener('click', () => {
            if (this.justCalculated) {
                this.input = '';
                this.justCalculated = false;
            }
            this.input += 'Ans';
            this.updateDisplay();
        });

        // Equal button
        const eqBtn = this.container.querySelector('#sci-equal');
        eqBtn.addEventListener('click', () => {
            if (this.input === 'Error' || !this.input) return;
            this.evaluateExpression(this.input);
        });

        // All other buttons inside .sci-buttons
        this.container.querySelectorAll('.sci-buttons button').forEach(btn => {
            // Skip the special manual buttons we bound above
            if (btn.id === 'sci-deg' || btn.id === 'sci-rad' || btn.id === 'sci-inv' || btn.id === 'sci-ac' || btn.id === 'sci-ans' || btn.id === 'sci-equal' || btn.id === 'sci-backspace') {
                return;
            }

            btn.addEventListener('click', () => {
                const val = btn.getAttribute('data-val');
                const invVal = btn.getAttribute('data-inv');
                
                // Determine actual value to append
                let appendVal = val;
                if (this.isInv && invVal) {
                    appendVal = invVal;
                }

                if (this.justCalculated) {
                    // If operator pressed, continue calculation on the result
                    if (CalcUtils.isOperator(appendVal) || appendVal === '^' || appendVal === '^2') {
                        this.justCalculated = false;
                    } else {
                        this.input = '';
                        this.justCalculated = false;
                    }
                }

                if (this.hasError) {
                    this.input = '';
                    this.hasError = false;
                }

                this.handleAppend(appendVal);
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (this.container.style.display === 'none') return;
            this.handleKey(e);
        });
    }

    updateButtonLabels() {
        const toggleMap = {
            'sci-sin': { normal: 'sin', inv: 'sin⁻¹' },
            'sci-ln': { normal: 'ln', inv: 'e\u1d6a' },
            'sci-cos': { normal: 'cos', inv: 'cos⁻¹' },
            'sci-log': { normal: 'log', inv: '10\u1d6a' },
            'sci-tan': { normal: 'tan', inv: 'tan⁻¹' },
            'sci-sqrt': { normal: '\u221a', inv: 'x\u00b2' },
            'sci-power': { normal: 'x\u02e0', inv: '\u02e0\u221ax' }
        };

        for (let [id, labels] of Object.entries(toggleMap)) {
            const btn = this.container.querySelector(`#${id}`);
            if (btn) {
                btn.textContent = this.isInv ? labels.inv : labels.normal;
            }
        }
    }

    handleAppend(value) {
        if (value === '!') {
            this.input += '!';
        } else if (value === 'E') {
            this.input += 'e';
        } else if (value === '.') {
            const lastNum = CalcUtils.getLastNumber(this.input);
            if (String(lastNum).includes('.')) return;
            if (!this.input || CalcUtils.endsWithOperator(this.input) || this.input.endsWith('(')) {
                this.input += '0.';
            } else {
                this.input += '.';
            }
        } else if (CalcUtils.isOperator(value)) {
            if (!this.input) this.input = '0';
            if (CalcUtils.endsWithOperator(this.input)) {
                this.input = this.input.slice(0, -1);
            }
            this.input += value;
        } else {
            this.input += value;
        }
        this.updateDisplay();
    }

    handleKey(e) {
        const key = e.key;
        if (key === 'Enter') {
            if (this.input && this.input !== 'Error') {
                this.evaluateExpression(this.input);
            }
            e.preventDefault();
            return;
        }
        if (key === 'Backspace') {
            if (this.justCalculated) {
                this.input = '';
                this.justCalculated = false;
            } else if (this.input === 'Error') {
                this.input = '';
                this.hasError = false;
            } else {
                // Delete multi-character functions correctly if applicable
                const funcs = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', 'exp(', 'asin(', 'acos(', 'atan(', 'nthRoot('];
                let removed = false;
                for (let func of funcs) {
                    if (this.input.endsWith(func)) {
                        this.input = this.input.slice(0, -func.length);
                        removed = true;
                        break;
                    }
                }
                if (!removed) {
                    this.input = this.input.slice(0, -1);
                }
            }
            this.updateDisplay();
            e.preventDefault();
            return;
        }

        const map = {
            '*': '×', '/': '÷', '-': '−', '+': '+', '.': '.',
            '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
            '(': '(', ')': ')', '%': '%'
        };
        if (key in map) {
            if (this.justCalculated) {
                if (['+', '-', '*', '/'].includes(key)) {
                    this.justCalculated = false;
                } else {
                    this.input = '';
                    this.justCalculated = false;
                }
            }
            this.handleAppend(map[key]);
            e.preventDefault();
        }
    }

    evaluateExpression(expr) {
        // Convert UI display symbols → mathjs-compatible syntax
        let processed = expr
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-')
            .replace(/√\(/g, 'sqrt(')
            .replace(/π/g, 'pi')
            .replace(/e/g, 'e');

        // Auto-close any unclosed parentheses
        const openCount = (processed.match(/\(/g) || []).length;
        const closeCount = (processed.match(/\)/g) || []).length;
        for (let i = 0; i < openCount - closeCount; i++) processed += ')';

        // Prepare scope
        const scope = {
            ln: (x) => math.log(x),
            log: (x) => math.log10(x),
            Ans: parseFloat(this.lastAns) || 0
        };

        if (!this.isRad) {
            // Degree mode trig
            scope.sin = (x) => math.sin(x * Math.PI / 180);
            scope.cos = (x) => math.cos(x * Math.PI / 180);
            scope.tan = (x) => math.tan(x * Math.PI / 180);
            scope.asin = (x) => math.asin(x) * 180 / Math.PI;
            scope.acos = (x) => math.acos(x) * 180 / Math.PI;
            scope.atan = (x) => math.atan(x) * 180 / Math.PI;
        }

        try {
            const result = math.evaluate(processed, scope);
            const num = typeof result === 'number' ? result : Number(result);
            if (!isFinite(num) || isNaN(num)) throw new Error('Invalid result');

            // Format result: limit decimal places to avoid float noise
            const formatted = parseFloat(num.toPrecision(12)).toString();
            
            // Update history and result display
            this.updateExpressionDisplay(expr + ' =');
            this.input = formatted;
            this.lastAns = formatted;
            this.justCalculated = true;
            this.hasError = false;
            this.updateDisplay();
        } catch (e) {
            this.input = 'Error';
            this.hasError = true;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        this.display.value = this.input || '0';
        this.display.classList.remove('error');
        if (this.input === 'Error') {
            this.display.classList.add('error');
        }
    }

    updateExpressionDisplay(exprText = '') {
        const exprElem = this.container.querySelector('#sci-expression');
        if (exprElem) {
            exprElem.textContent = exprText;
        }
    }
}

// ============ AGE CALCULATOR ============
class AgeCalculator {
  constructor() {
    this.container = document.getElementById('age-container');
    
    // Select elements
    this.birthDay = document.getElementById('age-birth-day');
    this.birthMonth = document.getElementById('age-birth-month');
    this.birthYear = document.getElementById('age-birth-year');
    
    this.currentDay = document.getElementById('age-current-day');
    this.currentMonth = document.getElementById('age-current-month');
    this.currentYear = document.getElementById('age-current-year');
    
    // Outputs
    this.resultYears = document.getElementById('age-years');
    this.resultMonths = document.getElementById('age-months');
    this.resultDays = document.getElementById('age-days');
    
    this.resultNextBday = document.getElementById('age-next-bday-info');
    this.resultBirthWeekday = document.getElementById('age-birth-weekday');
    
    this.resultTotalDays = document.getElementById('age-total-days');
    this.resultTotalWeeks = document.getElementById('age-total-weeks');
    this.resultTotalHours = document.getElementById('age-total-hours');
    this.resultTotalMinutes = document.getElementById('age-total-minutes');
    this.resultTotalSeconds = document.getElementById('age-total-seconds');
    this.resultTotalHeartbeats = document.getElementById('age-total-heartbeats');
    
    this.errorBox = document.getElementById('age-error-box');
    this.resetBtn = document.getElementById('age-reset-btn');
    this.todayBtn = document.getElementById('age-today-btn');
    
    this.initializeDropdowns();
    this.setDefaults();
    this.bindEvents();
    this.calculate();
  }
  
  initializeDropdowns() {
    // Populate Years (1900 to current year + 5)
    const thisYear = new Date().getFullYear();
    this.birthYear.innerHTML = '';
    this.currentYear.innerHTML = '';
    for (let y = thisYear + 5; y >= 1900; y--) {
      const optB = document.createElement('option');
      optB.value = y;
      optB.textContent = y;
      this.birthYear.appendChild(optB);
      
      const optC = document.createElement('option');
      optC.value = y;
      optC.textContent = y;
      this.currentYear.appendChild(optC);
    }
  }
  
  adjustDays(daySelect, monthSelect, yearSelect) {
    const selectedDay = parseInt(daySelect.value) || 1;
    const month = parseInt(monthSelect.value) || 1;
    const year = parseInt(yearSelect.value) || 2000;
    
    const daysInMonth = new Date(year, month, 0).getDate();
    
    daySelect.innerHTML = '';
    for (let d = 1; d <= daysInMonth; d++) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      daySelect.appendChild(opt);
    }
    
    if (selectedDay <= daysInMonth) {
      daySelect.value = selectedDay;
    } else {
      daySelect.value = daysInMonth;
    }
  }
  
  setDefaults() {
    // Set Birth date default: 2000-01-01
    this.birthYear.value = 2000;
    this.birthMonth.value = 1;
    this.adjustDays(this.birthDay, this.birthMonth, this.birthYear);
    this.birthDay.value = 1;
    
    // Set Current date default: today
    const today = new Date();
    this.currentYear.value = today.getFullYear();
    this.currentMonth.value = today.getMonth() + 1; // 0-indexed
    this.adjustDays(this.currentDay, this.currentMonth, this.currentYear);
    this.currentDay.value = today.getDate();
  }
  
  bindEvents() {
    // Adjust days and calculate automatically when Month or Year changes
    this.birthMonth.addEventListener('change', () => {
      this.adjustDays(this.birthDay, this.birthMonth, this.birthYear);
      this.calculate();
    });
    this.birthYear.addEventListener('change', () => {
      this.adjustDays(this.birthDay, this.birthMonth, this.birthYear);
      this.calculate();
    });
    this.birthDay.addEventListener('change', () => this.calculate());
    
    this.currentMonth.addEventListener('change', () => {
      this.adjustDays(this.currentDay, this.currentMonth, this.currentYear);
      this.calculate();
    });
    this.currentYear.addEventListener('change', () => {
      this.adjustDays(this.currentDay, this.currentMonth, this.currentYear);
      this.calculate();
    });
    this.currentDay.addEventListener('change', () => this.calculate());
    
    // Quick actions
    this.resetBtn.addEventListener('click', () => {
      this.setDefaults();
      this.calculate();
    });
    this.todayBtn.addEventListener('click', () => {
      const today = new Date();
      this.currentYear.value = today.getFullYear();
      this.currentMonth.value = today.getMonth() + 1;
      this.adjustDays(this.currentDay, this.currentMonth, this.currentYear);
      this.currentDay.value = today.getDate();
      this.calculate();
    });
  }
  
  animateValue(element, start, end, duration) {
    if (!element) return;
    if (isNaN(end) || end < 0) {
      element.textContent = end;
      return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const val = Math.floor(progress * (end - start) + start);
      if (element.id === 'age-total-days' || element.id === 'age-total-weeks' || 
          element.id === 'age-total-hours' || element.id === 'age-total-minutes' || 
          element.id === 'age-total-seconds' || element.id === 'age-total-heartbeats') {
        element.textContent = val.toLocaleString();
      } else {
        element.textContent = val;
      }
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }
  
  calculate() {
    this.clearError();
    
    const bYear = parseInt(this.birthYear.value);
    const bMonth = parseInt(this.birthMonth.value);
    const bDay = parseInt(this.birthDay.value);
    
    const cYear = parseInt(this.currentYear.value);
    const cMonth = parseInt(this.currentMonth.value);
    const cDay = parseInt(this.currentDay.value);
    
    // Check if birth date is valid and is before current date
    const birthDate = new Date(bYear, bMonth - 1, bDay);
    const currentDate = new Date(cYear, cMonth - 1, cDay);
    
    if (birthDate > currentDate) {
      this.showError('Birth date must be before or equal to the current date.');
      this.resetResultDisplays();
      return;
    }
    
    // Format dates for API query YYYY-MM-DD
    const bStr = `${bYear}-${String(bMonth).padStart(2, '0')}-${String(bDay).padStart(2, '0')}`;
    const cStr = `${cYear}-${String(cMonth).padStart(2, '0')}-${String(cDay).padStart(2, '0')}`;
    
    showLoading();
    fetch(`${API_BASE}/age?birth=${bStr}&current=${cStr}`)
      .then(res => {
        if (!res.ok) throw new Error('Backend error');
        return res.json();
      })
      .then(data => {
        hideLoading();
        this.displayResults(data, birthDate, currentDate, bDay, bMonth, bYear, cDay, cMonth, cYear);
      })
      .catch(() => {
        hideLoading();
        this.showError('Error processing age calculation. Please check date inputs.');
        this.resetResultDisplays();
      });
  }
  
  displayResults(data, birthDate, currentDate, bDay, bMonth, bYear, cDay, cMonth, cYear) {
    // 1. Primary age numbers count-up animation
    const oldYears = parseInt(this.resultYears.textContent) || 0;
    const oldMonths = parseInt(this.resultMonths.textContent) || 0;
    const oldDays = parseInt(this.resultDays.textContent) || 0;
    
    this.animateValue(this.resultYears, oldYears, data.years, 400);
    this.animateValue(this.resultMonths, oldMonths, data.months, 400);
    this.animateValue(this.resultDays, oldDays, data.days, 400);
    
    // 2. Birthday countdown
    let targetYear = cYear;
    if (cMonth > bMonth || (cMonth === bMonth && cDay >= bDay)) {
      targetYear = cYear + 1;
    }
    const nextBday = new Date(targetYear, bMonth - 1, bDay);
    
    // Calculate difference
    const diffMs = nextBday - currentDate;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    let remMonths = bMonth - cMonth;
    let remDays = bDay - cDay;
    if (remDays < 0) {
      // Days in previous month of birthDate
      const prevMonthLastDate = new Date(targetYear, bMonth - 1, 0).getDate();
      remDays += prevMonthLastDate;
      remMonths -= 1;
    }
    if (remMonths < 0) {
      remMonths += 12;
    }
    
    const bdayWeekdayStr = nextBday.toLocaleDateString('en-US', { weekday: 'long' });
    if (cMonth === bMonth && cDay === bDay) {
      this.resultNextBday.innerHTML = `<span style="font-weight: 700; color: #ffeb3b;"><i class="fa-solid fa-cake-candles"></i> Happy Birthday! 🎂 Today is the day!</span>`;
    } else {
      let timeStr = '';
      if (remMonths > 0) timeStr += `${remMonths} month${remMonths > 1 ? 's' : ''}`;
      if (remDays > 0) {
        if (timeStr) timeStr += ', ';
        timeStr += `${remDays} day${remDays > 1 ? 's' : ''}`;
      }
      this.resultNextBday.innerHTML = `<span style="font-weight: 700;">${bdayWeekdayStr}</span> (in ${timeStr} / ${diffDays} days)`;
    }
    
    // 3. Weekday Born
    const birthWeekdayStr = birthDate.toLocaleDateString('en-US', { weekday: 'long' });
    this.resultBirthWeekday.textContent = `Born on a ${birthWeekdayStr}`;
    
    // 4. Lifetime statistics
    const oldTotDays = parseInt(this.resultTotalDays.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalDays, oldTotDays, data.totalDays, 500);
    
    const totalWeeks = Math.floor(data.totalDays / 7);
    const oldTotWeeks = parseInt(this.resultTotalWeeks.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalWeeks, oldTotWeeks, totalWeeks, 500);
    
    const totalHours = data.totalDays * 24;
    const oldTotHours = parseInt(this.resultTotalHours.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalHours, oldTotHours, totalHours, 500);
    
    const totalMinutes = totalHours * 60;
    const oldTotMinutes = parseInt(this.resultTotalMinutes.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalMinutes, oldTotMinutes, totalMinutes, 500);
    
    const totalSeconds = totalMinutes * 60;
    const oldTotSecs = parseInt(this.resultTotalSeconds.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalSeconds, oldTotSecs, totalSeconds, 500);
    
    // Approx heartbeats: assuming average resting rate of 80 bpm
    const heartbeats = totalMinutes * 80;
    const oldHeartbeats = parseInt(this.resultTotalHeartbeats.textContent.replace(/,/g, '')) || 0;
    this.animateValue(this.resultTotalHeartbeats, oldHeartbeats, heartbeats, 500);
  }
  

  
  resetResultDisplays() {
    this.resultYears.textContent = '-';
    this.resultMonths.textContent = '-';
    this.resultDays.textContent = '-';
    this.resultNextBday.textContent = '-';
    this.resultBirthWeekday.textContent = '-';
    this.resultTotalDays.textContent = '-';
    this.resultTotalWeeks.textContent = '-';
    this.resultTotalHours.textContent = '-';
    this.resultTotalMinutes.textContent = '-';
    this.resultTotalSeconds.textContent = '-';
    this.resultTotalHeartbeats.textContent = '-';
  }
  
  showError(msg) {
    this.errorBox.style.display = 'block';
    this.errorBox.textContent = msg;
  }
  
  clearError() {
    this.errorBox.style.display = 'none';
    this.errorBox.textContent = '';
  }
}

// ============ MAIN CONTROLLER (load templates) ============
document.addEventListener('DOMContentLoaded', () => {
  const templates = {
    basic: `
      <div class="basic-calculator">
        <div class="basic-display">
          <div class="display-top">
            <span class="display-gear"><i class="fa-solid fa-gear"></i></span>
            <input type="text" id="basic-display" readonly value="0" />
          </div>
          <div class="display-bottom">
            <span class="display-badge">Layout</span>
            <span class="display-indicators">● ● ○</span>
          </div>
        </div>
        <div class="basic-buttons">
          <button>M+</button>
          <button>M-</button>
          <button>MR</button>
          <button>MS</button>
          <button>MC</button>

          <button id="basic-sign">+/-</button>
          <button>(</button>
          <button>)</button>
          <button>%</button>
          <button>C</button>

          <button>7</button>
          <button>8</button>
          <button>9</button>
          <button class="operator">÷</button>
          <button id="basic-backspace"><i class="fa-solid fa-delete-left"></i></button>

          <button>4</button>
          <button>5</button>
          <button>6</button>
          <button class="operator">×</button>
          <button class="equal">=</button>

          <button>1</button>
          <button>2</button>
          <button>3</button>
          <button class="operator">−</button>

          <button>E</button>
          <button>0</button>
          <button>.</button>
          <button class="operator">+</button>
        </div>
      </div>
    `,
    scientific: `
      <div class="scientific-calculator">
        <div class="sci-display">
          <div class="sci-expression-row">
            <span class="sci-history-icon"><i class="fa-regular fa-clock"></i></span>
            <div id="sci-expression" class="sci-expression"></div>
          </div>
          <div class="sci-display-bottom">
            <div id="sci-mode-indicator" class="sci-mode-indicator">DEG</div>
            <input type="text" id="sci-display" value="0" readonly />
          </div>
        </div>
        <div class="sci-buttons">
          <!-- Row 1 -->
          <button class="sci-btn mode-toggle active" id="sci-deg">Deg</button>
          <button class="sci-btn mode-toggle" id="sci-rad">Rad</button>
          <button class="sci-btn sci-func" data-val="!">x!</button>
          <button class="sci-btn" data-val="(">(</button>
          <button class="sci-btn" data-val=")">)</button>
          <button class="sci-btn backspace-btn" id="sci-backspace">⌫</button>
          <button class="sci-btn action-btn" id="sci-ac">AC</button>

          <!-- Row 2 -->
          <button class="sci-btn toggle-inv" id="sci-inv">Inv</button>
          <button class="sci-btn sci-func" id="sci-sin" data-val="sin(" data-inv="asin(">sin</button>
          <button class="sci-btn sci-func" id="sci-ln" data-val="ln(" data-inv="e^(">ln</button>
          <button class="sci-btn num-btn" data-val="7">7</button>
          <button class="sci-btn num-btn" data-val="8">8</button>
          <button class="sci-btn num-btn" data-val="9">9</button>
          <button class="sci-btn op-btn" data-val="÷">÷</button>

          <!-- Row 3 -->
          <button class="sci-btn sci-func" data-val="π">π</button>
          <button class="sci-btn sci-func" id="sci-cos" data-val="cos(" data-inv="acos(">cos</button>
          <button class="sci-btn sci-func" id="sci-log" data-val="log(" data-inv="10^(">log</button>
          <button class="sci-btn num-btn" data-val="4">4</button>
          <button class="sci-btn num-btn" data-val="5">5</button>
          <button class="sci-btn num-btn" data-val="6">6</button>
          <button class="sci-btn op-btn" data-val="×">×</button>

          <!-- Row 4 -->
          <button class="sci-btn sci-func" data-val="e">e</button>
          <button class="sci-btn sci-func" id="sci-tan" data-val="tan(" data-inv="atan(">tan</button>
          <button class="sci-btn sci-func" id="sci-sqrt" data-val="√(" data-inv="^2">√</button>
          <button class="sci-btn num-btn" data-val="1">1</button>
          <button class="sci-btn num-btn" data-val="2">2</button>
          <button class="sci-btn num-btn" data-val="3">3</button>
          <button class="sci-btn op-btn" data-val="−">−</button>

          <!-- Row 5 -->
          <button class="sci-btn" id="sci-ans">Ans</button>
          <button class="sci-btn" data-val="E">EXP</button>
          <button class="sci-btn sci-func" id="sci-power" data-val="^" data-inv="nthRoot(">xʸ</button>
          <button class="sci-btn num-btn" data-val="0">0</button>
          <button class="sci-btn num-btn" data-val=".">.</button>
          <button class="sci-btn equal-btn" id="sci-equal">=</button>
          <button class="sci-btn op-btn" data-val="+">+</button>
        </div>
      </div>
    `,
    age: `
      <div class="age-calculator split-card">
        <!-- Input Panel (Off-White/Cream) -->
        <div class="age-input-panel">
          <div class="age-header">
            <span class="age-header-icon"><i class="fa-solid fa-hourglass-half"></i></span>
            <h2>Age Calculator</h2>
            <p class="age-subtitle">Real-time age analysis</p>
          </div>
          
          <div class="age-inputs">
            <div class="input-group-label">Birth Date</div>
            <div class="date-dropdowns">
              <select id="age-birth-day" aria-label="Birth Day"></select>
              <select id="age-birth-month" aria-label="Birth Month">
                <option value="1">Jan</option>
                <option value="2">Feb</option>
                <option value="3">Mar</option>
                <option value="4">Apr</option>
                <option value="5">May</option>
                <option value="6">Jun</option>
                <option value="7">Jul</option>
                <option value="8">Aug</option>
                <option value="9">Sep</option>
                <option value="10">Oct</option>
                <option value="11">Nov</option>
                <option value="12">Dec</option>
              </select>
              <select id="age-birth-year" aria-label="Birth Year"></select>
            </div>
            
            <div class="input-group-label">Current Date</div>
            <div class="date-dropdowns">
              <select id="age-current-day" aria-label="Current Day"></select>
              <select id="age-current-month" aria-label="Current Month">
                <option value="1">Jan</option>
                <option value="2">Feb</option>
                <option value="3">Mar</option>
                <option value="4">Apr</option>
                <option value="5">May</option>
                <option value="6">Jun</option>
                <option value="7">Jul</option>
                <option value="8">Aug</option>
                <option value="9">Sep</option>
                <option value="10">Oct</option>
                <option value="11">Nov</option>
                <option value="12">Dec</option>
              </select>
              <select id="age-current-year" aria-label="Current Year"></select>
            </div>
          </div>
          
          <div id="age-error-box" class="age-error-box" style="display:none;"></div>
          
          <div class="age-quick-actions">
            <button id="age-reset-btn" class="action-link"><i class="fa-solid fa-rotate-left"></i> Reset Defaults</button>
            <button id="age-today-btn" class="action-link"><i class="fa-solid fa-calendar-day"></i> Set Current to Today</button>
          </div>
        </div>
        
        <!-- Output Panel (Cherry Red) -->
        <div class="age-output-panel">
          <div class="primary-result-container">
            <h3 class="panel-section-title">Your Current Age</h3>
            <div class="primary-result-grid">
              <div class="primary-result-card">
                <span class="value" id="age-years">0</span>
                <span class="label">Years</span>
              </div>
              <div class="primary-result-card">
                <span class="value" id="age-months">0</span>
                <span class="label">Months</span>
              </div>
              <div class="primary-result-card">
                <span class="value" id="age-days">0</span>
                <span class="label">Days</span>
              </div>
            </div>
          </div>
          
          <div class="details-result-container">
            <!-- Next Birthday -->
            <div class="detail-card full-width bday-countdown-card">
              <div class="detail-icon"><i class="fa-solid fa-cake-candles"></i></div>
              <div class="detail-info">
                <span class="detail-label">Next Birthday</span>
                <span class="detail-value" id="age-next-bday-info">Loading...</span>
              </div>
            </div>
            

            
            <!-- Weekday born -->
            <div class="detail-card full-width">
              <div class="detail-icon"><i class="fa-solid fa-calendar-days"></i></div>
              <div class="detail-info">
                <span class="detail-label">Day of Birth</span>
                <span class="detail-value" id="age-birth-weekday">Loading...</span>
              </div>
            </div>
            
            <!-- Lifetime Stats Accordion or Grid -->
            <div class="lifetime-stats-section">
              <h4 class="section-subtitle">Lifetime Statistics</h4>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-val" id="age-total-days">0</span>
                  <span class="stat-lbl">Days Alive</span>
                </div>
                <div class="stat-item">
                  <span class="stat-val" id="age-total-weeks">0</span>
                  <span class="stat-lbl">Weeks Alive</span>
                </div>
                <div class="stat-item">
                  <span class="stat-val" id="age-total-hours">0</span>
                  <span class="stat-lbl">Hours Alive</span>
                </div>
                <div class="stat-item">
                  <span class="stat-val" id="age-total-minutes">0</span>
                  <span class="stat-lbl">Minutes Alive</span>
                </div>
                <div class="stat-item">
                  <span class="stat-val" id="age-total-seconds">0</span>
                  <span class="stat-lbl">Seconds Alive</span>
                </div>
                <div class="stat-item">
                  <span class="stat-val" id="age-total-heartbeats">0</span>
                  <span class="stat-lbl">Heartbeats</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  };

  const containers = {
    basic: document.getElementById('basic-container'),
    scientific: document.getElementById('scientific-container'),
    age: document.getElementById('age-container')
  };

  containers.basic.innerHTML = templates.basic;
  containers.scientific.innerHTML = templates.scientific;
  containers.age.innerHTML = templates.age;

  new BasicCalculator();
  new ScientificCalculator();
  new AgeCalculator();

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      const mode = this.dataset.mode;
      Object.keys(containers).forEach(key => {
        containers[key].style.display = (key === mode) ? 'block' : 'none';
      });
      // Update body background theme class
      document.body.className = 'theme-' + mode;
    });
  });

  containers.basic.style.display = 'block';
  document.body.className = 'theme-basic';
});
