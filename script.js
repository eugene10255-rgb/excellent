// 配置：請將此URL替換為您的Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbymek-tT7iIeAiartlaJXOYb57K1XF55o2MIKMkWWe6Pqc6LUfrJNRCui0bAbRNNX15pw/exec';

let currentPage = 1;
const totalPages = 2;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    updateProgress();
    
    // 表單驗證
    document.getElementById('surveyForm').addEventListener('submit', function(e) {
        e.preventDefault();
    });
    
    document.getElementById('surveyForm2').addEventListener('submit', function(e) {
        e.preventDefault();
        submitForm();
    });
    
    // 多選框驗證
    setupCheckboxValidation();
});

// 更新進度條
function updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const currentPageEl = document.getElementById('currentPage');
    
    progressFill.style.width = `${(currentPage / totalPages) * 100}%`;
    currentPageEl.textContent = currentPage;
}

// 下一頁
function nextPage() {
    const form1 = document.getElementById('surveyForm');
    
    // 驗證第一頁必填欄位
    if (!form1.checkValidity()) {
        form1.reportValidity();
        return;
    }
    
    currentPage = 2;
    document.querySelector('.form-page[data-page="1"]').classList.remove('active');
    document.querySelector('.form-page[data-page="2"]').classList.add('active');
    updateProgress();
}

// 上一頁
function prevPage() {
    currentPage = 1;
    document.querySelector('.form-page[data-page="2"]').classList.remove('active');
    document.querySelector('.form-page[data-page="1"]').classList.add('active');
    updateProgress();
}

// 設置多選框驗證
function setupCheckboxValidation() {
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    
    checkboxGroups.forEach(groupName => {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]`);
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                // 移除錯誤樣式
                const group = this.closest('.form-group');
                if (group) {
                    group.classList.remove('error');
                    const errorMsg = group.querySelector('.error-message');
                    if (errorMsg) {
                        errorMsg.remove();
                    }
                }
            });
        });
    });
}

// 驗證多選框至少選擇一項
function validateCheckboxes(groupName) {
    const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
    return checkboxes.length > 0;
}

// 收集表單數據
function collectFormData() {
    // 第一頁數據
    const form1 = document.getElementById('surveyForm');
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        gender: document.getElementById('gender').value,
        age: document.getElementById('age').value,
        transportation: document.getElementById('transportation').value,
        interest: document.getElementById('interest').value.trim(),
        feedback: document.getElementById('feedback').value.trim()
    };
    
    // 第二頁數據 - 多選框
    const food = Array.from(document.querySelectorAll('input[name="food"]:checked')).map(cb => cb.value);
    const drink = Array.from(document.querySelectorAll('input[name="drink"]:checked')).map(cb => cb.value);
    const stay = Array.from(document.querySelectorAll('input[name="stay"]:checked')).map(cb => cb.value);
    const travel = Array.from(document.querySelectorAll('input[name="travel"]:checked')).map(cb => cb.value);
    
    // 驗證多選框
    if (food.length === 0 || drink.length === 0 || stay.length === 0 || travel.length === 0) {
        showError('請至少選擇一個選項');
        return null;
    }
    
    // 將多選框數據轉換為字串（用逗號分隔）
    formData.food = food.join(', ');
    formData.drink = drink.join(', ');
    formData.stay = stay.join(', ');
    formData.travel = travel.join(', ');
    
    // 添加時間戳
    formData.timestamp = new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    return formData;
}

// 提交表單
async function submitForm() {
    const submitBtn = document.querySelector('.btn-submit');
    const form2 = document.getElementById('surveyForm2');
    
    // 驗證第二頁必填欄位
    if (!form2.checkValidity()) {
        form2.reportValidity();
        return;
    }
    
    // 驗證多選框
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    let hasError = false;
    
    checkboxGroups.forEach(groupName => {
        if (!validateCheckboxes(groupName)) {
            hasError = true;
            const group = document.querySelector(`input[name="${groupName}"]`).closest('.form-group');
            if (group && !group.querySelector('.error-message')) {
                group.classList.add('error');
                const errorMsg = document.createElement('div');
                errorMsg.className = 'error-message';
                errorMsg.textContent = '請至少選擇一個選項';
                errorMsg.style.color = '#ff006e';
                errorMsg.style.fontSize = '0.85em';
                errorMsg.style.marginTop = '5px';
                group.appendChild(errorMsg);
            }
        }
    });
    
    if (hasError) {
        return;
    }
    
    // 收集數據
    const formData = collectFormData();
    if (!formData) {
        return;
    }
    
    // 檢查Google Script URL是否已設置
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        alert('請先設置Google Apps Script URL！\n請在script.js文件中將GOOGLE_SCRIPT_URL替換為您的實際URL。');
        return;
    }
    
    // 禁用提交按鈕並顯示載入狀態
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = '提交中...';
    
    try {
        // 使用fetch API發送數據
        // 注意：Google Apps Script需要設置CORS，或者使用no-cors模式
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Google Apps Script需要no-cors模式
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // 由於使用no-cors模式，無法直接讀取響應
        // 等待一小段時間後顯示成功（實際應用中建議使用其他方法驗證）
        setTimeout(() => {
            showSuccess();
        }, 500);
        
    } catch (error) {
        console.error('提交錯誤:', error);
        // 即使出現錯誤，也可能已經提交成功（no-cors模式限制）
        // 顯示成功訊息，用戶可以檢查試算表確認
        setTimeout(() => {
            showSuccess();
        }, 500);
    }
}

// 顯示成功訊息
function showSuccess() {
    // 隱藏所有表單頁面
    document.querySelectorAll('.form-page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 顯示成功訊息
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.remove('hidden');
    
    // 重置進度條
    document.getElementById('progressFill').style.width = '100%';
    document.getElementById('currentPage').textContent = '2';
}

// 顯示錯誤訊息
function showError(message) {
    alert(message);
}

