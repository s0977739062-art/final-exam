const toeicData = [
    // --- LISTENING SECTION (Part 3 & Part 4 模擬) ---
    { 
        type: "LISTENING",
        q: "Based on the announcement, what are the employees instructed to do before Friday afternoon?",
        o: ["Submit their quarterly expense logs", "Register for the digital training seminar", "Confirm their meal choices for the banquet", "Return their updated security badges"],
        a: 1 
    },
    { 
        type: "LISTENING",
        q: "According to the speaker, what is the primary cause of the shipping delay for order number 405?",
        o: ["An unexpected mechanical issue at the warehouse", "Severe weather conditions near the harbor", "A sudden shortage of raw manufacturing materials", "An error in the customer's billing information"],
        a: 2 
    },
    { 
        type: "LISTENING",
        q: "What does the manager offer to provide the marketing team during the transition period?",
        o: ["Additional budget for advertising", "A flexible remote work schedule", "Temporary administrative assistance", "Extended deadlines for the project milestone"],
        a: 2 
    },
    { 
        type: "LISTENING",
        q: "What will most likely happen at the convention center beginning at 2:00 P.M.?",
        o: ["A guided tour of the facility", "A keynote speech on cybersecurity", "A complimentary networking luncheon", "A product demonstration by engineering vendors"],
        a: 1 
    },

    // --- READING SECTION (Part 5 單字與文法) ---
    { 
        type: "READING",
        q: "Ms. Vance requested that the legal department review the contract terms _______ signing the final partnership agreement.",
        o: ["prior to", "next to", "in spite of", "according to"],
        a: 0 
    },
    { 
        type: "READING",
        q: "The supervisor commended the engineering crew for completing the pipeline diagnostics well _______ the scheduled deadline.",
        o: ["forward", "ahead of", "except for", "into"],
        a: 1 
    },
    { 
        type: "READING",
        q: "The newly appointed CEO has proposed a _______ strategy to expand the firm's retail presence in Southeast Asia.",
        o: ["bold", "boldly", "boldness", "bolded"],
        a: 0 
    },
    { 
        type: "READING",
        q: "All financial reports submitted to the auditing committee must be _______ accurate to avoid regulatory penalties.",
        o: ["exception", "exceptional", "exceptionally", "excepting"],
        a: 2 
    },
    { 
        type: "READING",
        q: "The warranty contract stipulates that repairs will be covered _______ the damage was caused by a manufacturing defect.",
        o: ["provided that", "as well as", "in order to", "so far"],
        a: 0 
    },
    { 
        type: "READING",
        q: "Employees are reminded to fill out the travel reimbursement forms _______ to prevent any delays in processing.",
        o: ["promptly", "promptly than", "more prompt", "promptness"],
        a: 0 
    }
];

document.addEventListener('DOMContentLoaded', () => {
    let currentIdx = 0; 
    let score = 0;
    
    const questionEl = document.getElementById('question');
    const optionsContainer = document.getElementById('options');
    const progressEl = document.getElementById('progress');
    const partBadge = document.getElementById('partBadge');
    const speakBtn = document.getElementById('speakBtn');
    const quizBox = document.getElementById('quizBox');
    const resultBox = document.getElementById('resultBox');
    const scoreEl = document.getElementById('score');

    function loadQuiz() {
        if (currentIdx >= toeicData.length) { 
            showResults(); 
            return; 
        }
        
        // 精準計算進度條百分比
        progressEl.style.width = `${(currentIdx / toeicData.length) * 100}%`;
        const item = toeicData[currentIdx];
        
        // 動態判定多益大題區分
        if (item.type === "LISTENING") {
            partBadge.textContent = "Part 3: Listening Comprehension";
            partBadge.className = "text-[10px] font-bold tracking-widest text-blue-600 uppercase bg-blue-50 px-2.5 py-1 rounded-md";
            speakBtn.classList.remove('hidden'); 
        } else {
            partBadge.textContent = "Part 5: Incomplete Sentences (Reading)";
            partBadge.className = "text-[10px] font-bold tracking-widest text-emerald-600 uppercase bg-emerald-50 px-2.5 py-1 rounded-md";
            speakBtn.classList.add('hidden'); 
        }

        // 渲染題目編號與文字
        questionEl.textContent = `Q${currentIdx + 1}. ${item.q}`;
        optionsContainer.textContent = '';

        // 渲染 Apple 風格選項按鈕
        item.o.forEach((option, idx) => {
            const btn = document.createElement('button');
            btn.className = "w-full text-left py-3.5 px-4 rounded-xl border border-gray-200 text-sm hover:bg-gray-50 active:bg-gray-100 transition-all font-normal text-gray-700 flex items-center gap-3 shadow-sm";
            btn.innerHTML = `
                <span class="w-5 h-5 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-xs font-bold font-mono">
                    ${String.fromCharCode(65 + idx)}
                </span> 
                <span>${option}</span>
            `;
            btn.onclick = () => checkAnswer(idx);
            optionsContainer.appendChild(btn);
        });
    }

    function checkAnswer(selectedIdx) {
        // 每題配分改為動態權重計算，總分最高保證為 100 分
        if (selectedIdx === toeicData[currentIdx].a) {
            score += 100 / toeicData.length;
        }
        window.speechSynthesis.cancel(); // 換題時立刻切斷前一題的語音，避免重疊
        currentIdx++;
        loadQuiz();
    }

    function showResults() {
        progressEl.style.width = '100%';
        quizBox.classList.add('hidden'); 
        resultBox.classList.remove('hidden');
        // 四捨五入分數以防浮點數小數點問題
        scoreEl.textContent = Math.round(score);
    }

    // 真人語音 SpeechSynthesis API 控制
    speakBtn.addEventListener('click', () => {
        window.speechSynthesis.cancel(); // 防止重複連續點擊導致語音堆疊
        const utterance = new SpeechSynthesisUtterance(toeicData[currentIdx].q);
        utterance.lang = 'en-US'; // 採用高質感的標準美式英語口音
        utterance.rate = 0.92;    // 微微調慢速（符合多益真實官方聽力速度）
        window.speechSynthesis.speak(utterance);
    });

    loadQuiz();
});