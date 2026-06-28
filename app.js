/* ============================================
   CV Analyzer — Offline Analysis Engine
   ============================================ */

// ---- State ----
const state = {
    cvText: '',
    cvTextLower: '',
    fileName: '',
    fileSize: 0,
    pageCount: 0,
    currentStep: 1,
    customCriteria: [],
    analysisResult: null,
};

// ---- Role Templates ----
const ROLE_TEMPLATES = {
    frontend: {
        skills: 'JavaScript, TypeScript, React, HTML, CSS, Git, REST APIs, Responsive Design',
        experience: 3, education: 'bachelors', languages: '', certifications: '',
        'soft-skills': 'Communication, Problem Solving, Teamwork',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
    backend: {
        skills: 'Python, Java, Node.js, SQL, REST APIs, Docker, Git, Microservices',
        experience: 3, education: 'bachelors', languages: '', certifications: '',
        'soft-skills': 'Analytical Thinking, Problem Solving',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
    fullstack: {
        skills: 'JavaScript, TypeScript, React, Node.js, Python, SQL, Docker, Git, REST APIs, CI/CD',
        experience: 4, education: 'bachelors', languages: '', certifications: '',
        'soft-skills': 'Communication, Problem Solving, Leadership',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
    'data-scientist': {
        skills: 'Python, R, SQL, TensorFlow, PyTorch, Pandas, NumPy, Machine Learning, Statistics, Data Visualization',
        experience: 3, education: 'masters', languages: '', certifications: '',
        'soft-skills': 'Analytical Thinking, Communication, Critical Thinking',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
    devops: {
        skills: 'AWS, Docker, Kubernetes, Terraform, CI/CD, Linux, Python, Bash, Jenkins, Ansible',
        experience: 3, education: 'bachelors', languages: '',
        certifications: 'AWS Solutions Architect, Kubernetes Administrator',
        'soft-skills': 'Problem Solving, Collaboration',
        toggles: ['skills', 'experience', 'education', 'certifications', 'soft-skills'],
    },
    'project-manager': {
        skills: 'Agile, Scrum, Jira, Confluence, Risk Management, Budgeting, Stakeholder Management',
        experience: 5, education: 'bachelors', languages: '',
        certifications: 'PMP, Scrum Master',
        'soft-skills': 'Leadership, Communication, Negotiation, Time Management',
        toggles: ['skills', 'experience', 'education', 'certifications', 'soft-skills'],
    },
    'ux-designer': {
        skills: 'Figma, Sketch, Adobe XD, User Research, Wireframing, Prototyping, Usability Testing, Design Systems',
        experience: 3, education: 'bachelors', languages: '', certifications: '',
        'soft-skills': 'Empathy, Communication, Creativity, Collaboration',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
    'mobile-dev': {
        skills: 'React Native, Swift, Kotlin, Flutter, REST APIs, Git, Firebase, App Store Deployment',
        experience: 3, education: 'bachelors', languages: '', certifications: '',
        'soft-skills': 'Problem Solving, Attention to Detail, Teamwork',
        toggles: ['skills', 'experience', 'education', 'soft-skills'],
    },
};

// ---- Skill aliases / synonyms for smarter matching ----
const SKILL_ALIASES = {
    'javascript': ['js', 'ecmascript', 'es6', 'es2015', 'es2020', 'vanilla js'],
    'typescript': ['ts'],
    'react': ['reactjs', 'react.js', 'react js'],
    'node.js': ['nodejs', 'node js', 'node'],
    'vue': ['vuejs', 'vue.js', 'vue js'],
    'angular': ['angularjs', 'angular.js', 'angular js'],
    'python': ['py', 'python3'],
    'c#': ['csharp', 'c sharp', 'c-sharp'],
    'c++': ['cpp', 'cplusplus'],
    'html': ['html5'],
    'css': ['css3', 'cascading style sheets'],
    'sql': ['mysql', 'postgresql', 'postgres', 'mssql', 'sql server', 'sqlite', 'tsql', 't-sql'],
    'aws': ['amazon web services', 'amazon aws'],
    'gcp': ['google cloud', 'google cloud platform'],
    'azure': ['microsoft azure'],
    'docker': ['containerization', 'containers'],
    'kubernetes': ['k8s'],
    'ci/cd': ['cicd', 'ci cd', 'continuous integration', 'continuous delivery', 'continuous deployment'],
    'rest apis': ['restful', 'rest api', 'restful api', 'restful apis'],
    'git': ['github', 'gitlab', 'bitbucket', 'version control'],
    'machine learning': ['ml', 'deep learning', 'dl'],
    'artificial intelligence': ['ai'],
    'tensorflow': ['tf'],
    'responsive design': ['responsive', 'mobile-first', 'mobile first'],
    'agile': ['agile methodology', 'agile methodologies'],
    'scrum': ['scrum master', 'scrum framework'],
    'jira': ['atlassian jira'],
    'figma': [],
    'sketch': [],
    'adobe xd': ['xd'],
    'react native': ['react-native'],
    'flutter': ['dart'],
    'swift': ['swiftui'],
    'kotlin': ['android'],
    'communication': ['communicate', 'communicator', 'interpersonal'],
    'leadership': ['lead', 'leader', 'leading', 'team lead', 'tech lead'],
    'problem solving': ['problem-solving', 'troubleshooting', 'analytical'],
    'teamwork': ['team work', 'team player', 'collaboration', 'collaborative'],
    'time management': ['time-management', 'organized', 'organization'],
};

// ---- Education level hierarchy ----
const EDUCATION_LEVELS = {
    'any': { rank: 0, keywords: [] },
    'high-school': { rank: 1, keywords: ['high school', 'secondary school', 'diploma', 'ged', 'secondary education'] },
    'bachelors': { rank: 2, keywords: ['bachelor', 'bachelors', "bachelor's", 'b.s.', 'b.a.', 'bs ', 'ba ', 'bsc', 'b.sc', 'b.eng', 'beng', 'undergraduate', 'undergrad'] },
    'masters': { rank: 3, keywords: ['master', 'masters', "master's", 'm.s.', 'm.a.', 'ms ', 'ma ', 'msc', 'm.sc', 'mba', 'm.b.a', 'meng', 'm.eng', 'graduate degree', 'postgraduate'] },
    'phd': { rank: 4, keywords: ['phd', 'ph.d', 'doctorate', 'doctoral', 'dr.', 'doctor of philosophy'] },
};

// ---- DOM References ----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const dom = {
    dropZone: $('#drop-zone'),
    fileInput: $('#file-input'),
    fileInfo: $('#file-info'),
    fileName: $('#file-name'),
    fileDetails: $('#file-details'),
    textPreview: $('#text-preview-content'),
    btnRemoveFile: $('#btn-remove-file'),
    btnToCriteria: $('#btn-to-criteria'),
    btnBackUpload: $('#btn-back-upload'),
    btnAnalyze: $('#btn-analyze'),
    btnBackCriteria: $('#btn-back-criteria'),
    btnExport: $('#btn-export'),
    btnNewAnalysis: $('#btn-new-analysis'),
    btnAddCustom: $('#btn-add-custom'),
    inputCustomCriteria: $('#input-custom-criteria'),
    roleTemplate: $('#role-template'),
    panelUpload: $('#panel-upload'),
    panelCriteria: $('#panel-criteria'),
    panelResults: $('#panel-results'),
    resultsLoading: $('#results-loading'),
    resultsContent: $('#results-content'),
    categoryResults: $('#category-results'),
    detailedFindings: $('#detailed-findings'),
    summarySection: $('#summary-section'),
    gaugeFill: $('#gauge-fill'),
    scoreValue: $('#score-value'),
    scoreLabel: $('#score-label'),
    customCriteriaList: $('#custom-criteria-list'),
    toast: $('#toast'),
    toastMessage: $('#toast-message'),
};

// ---- PDF.js Configuration ----
if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// ---- Initialization ----
function init() {
    setupDropZone();
    setupNavigation();
    setupCriteria();
    setupResults();

    // Initialize criteria card states
    $$('.toggle-checkbox').forEach((cb) => {
        const card = cb.closest('.criteria-card');
        card.classList.toggle('active', cb.checked);
    });
}

// ---- Toast ----
function showToast(message, type = '') {
    dom.toastMessage.textContent = message;
    dom.toast.className = 'toast show' + (type ? ' ' + type : '');
    clearTimeout(showToast._timeout);
    showToast._timeout = setTimeout(() => {
        dom.toast.classList.remove('show');
    }, 3500);
}

// ---- Drop Zone ----
function setupDropZone() {
    const dz = dom.dropZone;
    dz.addEventListener('click', () => dom.fileInput.click());
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag-over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
    dz.addEventListener('drop', (e) => {
        e.preventDefault(); dz.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    dom.fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) handleFile(e.target.files[0]);
    });
    dom.btnRemoveFile.addEventListener('click', (e) => { e.stopPropagation(); resetFileUpload(); });
}

async function handleFile(file) {
    if (file.type !== 'application/pdf') { showToast('Please upload a PDF file', 'error'); return; }
    if (file.size > 10 * 1024 * 1024) { showToast('File size must be under 10MB', 'error'); return; }

    state.fileName = file.name;
    state.fileSize = file.size;

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        state.pageCount = pdf.numPages;

        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map((item) => item.str).join(' ') + '\n\n';
        }

        state.cvText = fullText.trim();
        state.cvTextLower = state.cvText.toLowerCase();

        if (!state.cvText) {
            showToast('Could not extract text from this PDF. It may be image-based.', 'error');
            return;
        }

        dom.fileName.textContent = state.fileName;
        dom.fileDetails.textContent = `${state.pageCount} page${state.pageCount !== 1 ? 's' : ''} • ${formatFileSize(state.fileSize)}`;
        dom.textPreview.textContent = state.cvText.substring(0, 2000) + (state.cvText.length > 2000 ? '\n\n... (truncated)' : '');

        dom.dropZone.classList.add('hidden');
        dom.fileInfo.classList.remove('hidden');
        dom.btnToCriteria.disabled = false;
        showToast('CV uploaded and text extracted successfully!', 'success');
    } catch (err) {
        console.error('PDF parsing error:', err);
        showToast('Failed to parse PDF. Please try another file.', 'error');
    }
}

function resetFileUpload() {
    state.cvText = ''; state.cvTextLower = ''; state.fileName = ''; state.fileSize = 0; state.pageCount = 0;
    dom.fileInput.value = '';
    dom.dropZone.classList.remove('hidden');
    dom.fileInfo.classList.add('hidden');
    dom.btnToCriteria.disabled = true;
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ---- Navigation ----
function setupNavigation() {
    dom.btnToCriteria.addEventListener('click', () => goToStep(2));
    dom.btnBackUpload.addEventListener('click', () => goToStep(1));
    dom.btnBackCriteria.addEventListener('click', () => goToStep(2));
    dom.btnNewAnalysis.addEventListener('click', () => { resetFileUpload(); goToStep(1); });
}

function goToStep(step) {
    state.currentStep = step;
    $$('.step').forEach((el) => {
        const s = parseInt(el.dataset.step);
        el.classList.remove('active', 'completed');
        if (s === step) el.classList.add('active');
        else if (s < step) el.classList.add('completed');
    });
    const connectors = $$('.step-connector');
    connectors.forEach((c, i) => c.classList.toggle('completed', i + 1 < step));
    $$('.panel').forEach((p) => p.classList.remove('active'));
    [dom.panelUpload, dom.panelCriteria, dom.panelResults][step - 1].classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---- Criteria ----
function setupCriteria() {
    $$('.toggle-checkbox').forEach((cb) => {
        cb.addEventListener('change', () => {
            cb.closest('.criteria-card').classList.toggle('active', cb.checked);
        });
    });

    dom.roleTemplate.addEventListener('change', (e) => {
        const template = ROLE_TEMPLATES[e.target.value];
        if (!template) return;

        $$('.toggle-checkbox').forEach((cb) => { cb.checked = false; cb.closest('.criteria-card').classList.remove('active'); });

        template.toggles.forEach((cat) => {
            const cb = $(`.toggle-checkbox[data-category="${cat}"]`);
            if (cb) { cb.checked = true; cb.closest('.criteria-card').classList.add('active'); }
        });

        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        setVal('input-skills', template.skills);
        setVal('input-experience', template.experience);
        setVal('input-education', template.education);
        setVal('input-languages', template.languages);
        setVal('input-certifications', template.certifications);
        setVal('input-soft-skills', template['soft-skills']);

        showToast('Template applied!', 'success');
    });

    dom.btnAddCustom.addEventListener('click', addCustomCriteria);
    dom.inputCustomCriteria.addEventListener('keydown', (e) => { if (e.key === 'Enter') addCustomCriteria(); });
    dom.btnAnalyze.addEventListener('click', runAnalysis);
}

function addCustomCriteria() {
    const text = dom.inputCustomCriteria.value.trim();
    if (!text) return;
    state.customCriteria.push(text);
    dom.inputCustomCriteria.value = '';
    renderCustomCriteria();
}

function removeCustomCriteria(index) {
    state.customCriteria.splice(index, 1);
    renderCustomCriteria();
}

function renderCustomCriteria() {
    dom.customCriteriaList.innerHTML = state.customCriteria.map((text, i) => `
        <div class="custom-criteria-item">
            <span>${escapeHtml(text)}</span>
            <button class="btn-icon-sm" onclick="removeCustomCriteria(${i})" title="Remove">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
        </div>
    `).join('');
}

function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }

// ===========================================================
//  LOCAL ANALYSIS ENGINE — No API required
// ===========================================================

/**
 * Check if a skill/keyword appears in the CV text.
 * Uses aliases and fuzzy word-boundary matching.
 */
function skillFoundInText(skill, textLower) {
    const skillLower = skill.toLowerCase().trim();
    if (!skillLower) return false;

    // Direct check
    if (textContains(skillLower, textLower)) return true;

    // Check aliases
    const aliases = SKILL_ALIASES[skillLower];
    if (aliases) {
        for (const alias of aliases) {
            if (textContains(alias, textLower)) return true;
        }
    }

    // Reverse lookup: check if this skill is an alias of something
    for (const [canonical, aliasList] of Object.entries(SKILL_ALIASES)) {
        if (aliasList.includes(skillLower) && textContains(canonical, textLower)) return true;
    }

    return false;
}

/**
 * Check if a term appears in text with reasonable word boundaries.
 * For short terms (≤3 chars), require word boundaries.
 * For longer terms, substring match is acceptable.
 */
function textContains(term, textLower) {
    if (term.length <= 3) {
        // Strict word boundary for short terms like "R", "JS", "C#"
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?:^|[\\s,;|/()\\[\\]{}])${escaped}(?:$|[\\s,;|/()\\[\\]{}])`, 'i');
        return regex.test(textLower);
    }
    return textLower.includes(term);
}

/**
 * Detect years of experience from CV text.
 * Looks for patterns like "5 years", "5+ years", date ranges, etc.
 */
function detectExperienceYears(textLower) {
    const yearsFound = [];

    // Pattern: "X years of experience" or "X+ years"
    const yearPatterns = [
        /(\d{1,2})\+?\s*years?\s*(?:of\s*)?(?:experience|work|professional)/gi,
        /(?:experience|work|professional)\s*(?:of\s*)?(\d{1,2})\+?\s*years?/gi,
        /(\d{1,2})\+?\s*years?\s*(?:in\s+(?:the\s+)?(?:industry|field|sector))/gi,
    ];

    for (const pattern of yearPatterns) {
        let match;
        while ((match = pattern.exec(textLower)) !== null) {
            yearsFound.push(parseInt(match[1]));
        }
    }

    // Pattern: date ranges like "2018 - 2023" or "2018 - Present"
    const currentYear = new Date().getFullYear();
    const dateRangePattern = /(\d{4})\s*[-–—to]+\s*(?:(\d{4})|present|current|now|ongoing)/gi;
    let totalSpan = 0;
    let match;
    while ((match = dateRangePattern.exec(textLower)) !== null) {
        const start = parseInt(match[1]);
        const end = match[2] ? parseInt(match[2]) : currentYear;
        if (start >= 1970 && start <= currentYear && end >= start && end <= currentYear + 1) {
            totalSpan += (end - start);
        }
    }
    if (totalSpan > 0) yearsFound.push(totalSpan);

    if (yearsFound.length === 0) return null;
    return Math.max(...yearsFound);
}

/**
 * Detect highest education level mentioned in CV.
 */
function detectEducationLevel(textLower) {
    let highestRank = 0;
    let highestLevel = 'none';

    for (const [level, data] of Object.entries(EDUCATION_LEVELS)) {
        if (level === 'any') continue;
        for (const kw of data.keywords) {
            if (textLower.includes(kw)) {
                if (data.rank > highestRank) {
                    highestRank = data.rank;
                    highestLevel = level;
                }
                break;
            }
        }
    }

    return { level: highestLevel, rank: highestRank };
}

/**
 * Analyze a comma-separated list of skills against the CV.
 */
function analyzeSkillList(skillString, textLower) {
    const skills = skillString.split(',').map(s => s.trim()).filter(Boolean);
    const matched = [];
    const missing = [];

    for (const skill of skills) {
        if (skillFoundInText(skill, textLower)) {
            matched.push(skill);
        } else {
            missing.push(skill);
        }
    }

    const score = skills.length > 0 ? Math.round((matched.length / skills.length) * 100) : 0;
    return { matched, missing, score, total: skills.length };
}

/**
 * Analyze custom criteria by keyword extraction and matching.
 */
function analyzeCustomCriteria(criteriaList, textLower) {
    const matched = [];
    const missing = [];

    for (const criterion of criteriaList) {
        const words = criterion.toLowerCase()
            .replace(/must have|should have|required|needs|need|prefer|preferred|experience with|knowledge of|familiar with/gi, '')
            .split(/[\s,;]+/)
            .filter(w => w.length > 2);

        // Count how many meaningful words appear in the CV
        const found = words.filter(w => textLower.includes(w));
        const ratio = words.length > 0 ? found.length / words.length : 0;

        if (ratio >= 0.5) {
            matched.push(criterion);
        } else {
            missing.push(criterion);
        }
    }

    const score = criteriaList.length > 0 ? Math.round((matched.length / criteriaList.length) * 100) : 0;
    return { matched, missing, score };
}

/**
 * Generate suggestions based on what's missing.
 */
function generateSuggestions(categoryName, missing) {
    if (missing.length === 0) return ['All criteria met — great match!'];

    const suggestions = [];
    if (missing.length <= 3) {
        suggestions.push(`Consider adding ${missing.join(', ')} to the CV if applicable.`);
    } else {
        suggestions.push(`${missing.length} items are missing. Focus on the most critical ones first.`);
        suggestions.push(`Top priorities: ${missing.slice(0, 3).join(', ')}.`);
    }

    if (categoryName.toLowerCase().includes('skill')) {
        suggestions.push('Include relevant project examples that demonstrate these skills.');
    }
    if (categoryName.toLowerCase().includes('experience')) {
        suggestions.push('Clearly state total years of experience near the top of the CV.');
    }
    if (categoryName.toLowerCase().includes('education')) {
        suggestions.push('List degrees with full title, institution, and graduation year.');
    }

    return suggestions;
}

/**
 * Main analysis orchestrator. Runs all category checks locally.
 */
function performLocalAnalysis(criteria) {
    const textLower = state.cvTextLower;
    const categories = [];

    // 1. Technical Skills
    if (criteria.skills) {
        const result = analyzeSkillList(criteria.skills, textLower);
        categories.push({
            name: 'Technical Skills',
            score: result.score,
            matched: result.matched,
            missing: result.missing,
            suggestions: generateSuggestions('Technical Skills', result.missing),
        });
    }

    // 2. Experience
    if (criteria.experience) {
        const requiredYears = parseInt(criteria.experienceYears) || 0;
        const detectedYears = detectExperienceYears(textLower);
        let score, matched, missing;

        if (detectedYears !== null) {
            if (detectedYears >= requiredYears) {
                score = 100;
                matched = [`${detectedYears} years detected (required: ${requiredYears}+)`];
                missing = [];
            } else {
                score = Math.round((detectedYears / requiredYears) * 100);
                matched = [`${detectedYears} years detected`];
                missing = [`Required ${requiredYears}+ years, found approximately ${detectedYears}`];
            }
        } else {
            // Check for experience-related words as fallback
            const expWords = ['experience', 'worked', 'employed', 'position', 'role', 'job', 'career'];
            const hasExpMention = expWords.some(w => textLower.includes(w));
            score = hasExpMention ? 40 : 10;
            matched = hasExpMention ? ['Experience-related content found but years not clearly stated'] : [];
            missing = [`Could not detect specific years of experience (required: ${requiredYears}+)`];
        }

        categories.push({
            name: 'Experience',
            score: Math.min(score, 100),
            matched,
            missing,
            suggestions: generateSuggestions('Experience', missing),
        });
    }

    // 3. Education
    if (criteria.education) {
        const requiredLevel = criteria.educationLevel || 'any';
        const requiredRank = EDUCATION_LEVELS[requiredLevel]?.rank || 0;
        const detected = detectEducationLevel(textLower);
        let score, matched, missing;

        const levelLabels = {
            'none': 'None detected', 'any': 'Any', 'high-school': 'High School',
            'bachelors': "Bachelor's", 'masters': "Master's", 'phd': 'PhD',
        };

        if (requiredLevel === 'any') {
            score = detected.rank > 0 ? 100 : 50;
            matched = detected.rank > 0 ? [`${levelLabels[detected.level]} detected`] : [];
            missing = detected.rank === 0 ? ['No specific education level detected'] : [];
        } else if (detected.rank >= requiredRank) {
            score = 100;
            matched = [`${levelLabels[detected.level]} meets or exceeds required ${levelLabels[requiredLevel]}`];
            missing = [];
        } else if (detected.rank > 0) {
            score = Math.round((detected.rank / requiredRank) * 70);
            matched = [`${levelLabels[detected.level]} detected`];
            missing = [`Required: ${levelLabels[requiredLevel]}, found: ${levelLabels[detected.level]}`];
        } else {
            score = 15;
            matched = [];
            missing = [`Required: ${levelLabels[requiredLevel]}, none clearly detected in CV`];
        }

        categories.push({
            name: 'Education',
            score: Math.min(score, 100),
            matched,
            missing,
            suggestions: generateSuggestions('Education', missing),
        });
    }

    // 4. Languages
    if (criteria.languages) {
        const result = analyzeSkillList(criteria.languages, textLower);
        categories.push({
            name: 'Languages',
            score: result.score,
            matched: result.matched,
            missing: result.missing,
            suggestions: generateSuggestions('Languages', result.missing),
        });
    }

    // 5. Certifications
    if (criteria.certifications) {
        const result = analyzeSkillList(criteria.certifications, textLower);
        categories.push({
            name: 'Certifications',
            score: result.score,
            matched: result.matched,
            missing: result.missing,
            suggestions: generateSuggestions('Certifications', result.missing),
        });
    }

    // 6. Soft Skills
    if (criteria.softSkills) {
        const result = analyzeSkillList(criteria.softSkills, textLower);
        categories.push({
            name: 'Soft Skills',
            score: result.score,
            matched: result.matched,
            missing: result.missing,
            suggestions: generateSuggestions('Soft Skills', result.missing),
        });
    }

    // 7. Custom Criteria
    if (criteria.custom && criteria.custom.length > 0) {
        const result = analyzeCustomCriteria(criteria.custom, textLower);
        categories.push({
            name: 'Custom Requirements',
            score: result.score,
            matched: result.matched,
            missing: result.missing,
            suggestions: generateSuggestions('Custom', result.missing),
        });
    }

    // Calculate overall score (weighted average)
    const overallScore = categories.length > 0
        ? Math.round(categories.reduce((sum, c) => sum + c.score, 0) / categories.length)
        : 0;

    const recommendation = overallScore >= 70 ? 'Strong Match' : overallScore >= 40 ? 'Partial Match' : 'Weak Match';

    // Generate summary
    const strongCats = categories.filter(c => c.score >= 70).map(c => c.name);
    const weakCats = categories.filter(c => c.score < 40).map(c => c.name);

    let summary = `The CV scores ${overallScore}% overall against the specified criteria. `;
    if (strongCats.length > 0) summary += `Strong areas include ${strongCats.join(', ')}. `;
    if (weakCats.length > 0) summary += `Areas needing improvement: ${weakCats.join(', ')}. `;
    if (overallScore >= 70) summary += 'This candidate appears to be a strong fit for the role.';
    else if (overallScore >= 40) summary += 'This candidate partially meets the requirements and may warrant further review.';
    else summary += 'This candidate may not be the best fit based on the specified criteria.';

    return { overallScore, recommendation, categories, summary };
}

// ---- Gather Criteria ----
function gatherCriteria() {
    const criteria = {};
    $$('.toggle-checkbox:checked').forEach((cb) => {
        const cat = cb.dataset.category;
        const input = document.getElementById(`input-${cat}`);
        if (!input) return;

        switch (cat) {
            case 'skills': criteria.skills = input.value; break;
            case 'experience':
                criteria.experience = true;
                criteria.experienceYears = input.value;
                break;
            case 'education':
                criteria.education = true;
                criteria.educationLevel = input.value;
                break;
            case 'languages': criteria.languages = input.value; break;
            case 'certifications': criteria.certifications = input.value; break;
            case 'soft-skills': criteria.softSkills = input.value; break;
        }
    });

    if (state.customCriteria.length > 0) {
        criteria.custom = [...state.customCriteria];
    }

    return criteria;
}

// ---- Run Analysis ----
async function runAnalysis() {
    const criteria = gatherCriteria();
    if (Object.keys(criteria).length === 0) {
        showToast('Please enable at least one criteria category', 'error');
        return;
    }

    goToStep(3);
    dom.resultsLoading.classList.remove('hidden');
    dom.resultsContent.classList.add('hidden');

    // Simulate a brief processing delay for UX feel
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
        const result = performLocalAnalysis(criteria);
        state.analysisResult = result;
        renderResults(result);
    } catch (err) {
        console.error('Analysis error:', err);
        dom.resultsLoading.classList.add('hidden');
        showToast('Analysis failed: ' + err.message, 'error');
        goToStep(2);
    }
}

// ---- Render Results ----
function renderResults(result) {
    dom.resultsLoading.classList.add('hidden');
    dom.resultsContent.classList.remove('hidden');

    const score = result.overallScore || 0;
    const circumference = 2 * Math.PI * 85;
    const offset = circumference - (score / 100) * circumference;

    requestAnimationFrame(() => { dom.gaugeFill.style.strokeDashoffset = offset; });
    animateNumber(dom.scoreValue, 0, score, 1500);

    const rec = (result.recommendation || '').toLowerCase();
    dom.scoreLabel.textContent = result.recommendation || 'Analyzed';
    dom.scoreLabel.className = 'score-label';
    if (rec.includes('strong')) dom.scoreLabel.classList.add('strong');
    else if (rec.includes('partial')) dom.scoreLabel.classList.add('partial');
    else dom.scoreLabel.classList.add('weak');

    renderCategoryResults(result.categories || []);
    renderDetailedFindings(result.categories || []);
    renderSummary(result.summary || '', result.recommendation || '');
}

function animateNumber(el, from, to, duration) {
    const start = performance.now();
    function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(from + (to - from) * eased);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function getScoreColor(score) {
    if (score >= 70) return 'green';
    if (score >= 40) return 'yellow';
    return 'red';
}

function renderCategoryResults(categories) {
    dom.categoryResults.innerHTML = categories.map((cat, i) => {
        const color = getScoreColor(cat.score);
        return `
            <div class="category-result-card" style="animation-delay: ${i * 0.1}s">
                <div class="category-result-header">
                    <span class="category-result-name">${escapeHtml(cat.name)}</span>
                    <span class="category-score-badge ${color}">${cat.score}%</span>
                </div>
                <div class="category-bar-track">
                    <div class="category-bar-fill ${color}" data-width="${cat.score}"></div>
                </div>
                <p class="category-detail-text">
                    ${cat.matched.length} matched • ${cat.missing.length} missing
                </p>
            </div>
        `;
    }).join('');

    setTimeout(() => {
        $$('.category-bar-fill').forEach((bar) => { bar.style.width = bar.dataset.width + '%'; });
    }, 100);
}

function renderDetailedFindings(categories) {
    dom.detailedFindings.innerHTML =
        `<h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 16px;">Detailed Findings</h3>` +
        categories.map((cat) => `
            <div class="finding-card">
                <div class="finding-card-header" onclick="this.parentElement.classList.toggle('open')">
                    <span class="finding-card-title">
                        <span class="category-score-badge ${getScoreColor(cat.score)}" style="font-size: 0.7rem;">${cat.score}%</span>
                        ${escapeHtml(cat.name)}
                    </span>
                    <svg class="finding-toggle-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
                <div class="finding-card-body">
                    ${cat.matched.length > 0 ? `
                        <div class="finding-section">
                            <div class="finding-section-title">✅ Matched</div>
                            <ul class="finding-list matched">${cat.matched.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
                        </div>` : ''}
                    ${cat.missing.length > 0 ? `
                        <div class="finding-section">
                            <div class="finding-section-title">❌ Missing</div>
                            <ul class="finding-list missing">${cat.missing.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
                        </div>` : ''}
                    ${cat.suggestions.length > 0 ? `
                        <div class="finding-section">
                            <div class="finding-section-title">💡 Suggestions</div>
                            <ul class="finding-list suggestions">${cat.suggestions.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
                        </div>` : ''}
                </div>
            </div>
        `).join('');
}

function renderSummary(summaryText, recommendation) {
    const icon = recommendation.toLowerCase().includes('strong') ? '🟢'
        : recommendation.toLowerCase().includes('partial') ? '🟡' : '🔴';
    dom.summarySection.innerHTML = `
        <div class="summary-section">
            <div class="summary-title">${icon} Overall Assessment</div>
            <p class="summary-text">${escapeHtml(summaryText)}</p>
        </div>
    `;
}

// ---- Export ----
function setupResults() {
    dom.btnExport.addEventListener('click', exportReport);
}

function exportReport() {
    if (!state.analysisResult) return;
    const report = {
        fileName: state.fileName,
        analyzedAt: new Date().toISOString(),
        engine: 'Local Pattern Matching',
        ...state.analysisResult,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cv-analysis-${state.fileName.replace('.pdf', '')}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Report exported!', 'success');
}

window.removeCustomCriteria = removeCustomCriteria;
document.addEventListener('DOMContentLoaded', init);
