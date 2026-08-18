/* =========================================================
   CAREERPILOT AI - SCRIPT.JS
   PART 3B
========================================================= */

const API_BASE = "https://resumeai-klxq.onrender.com/";


/* =========================================================
   DOM HELPERS
========================================================= */

const $ = (selector) =>
    document.querySelector(selector);

const $$ = (selector) =>
    document.querySelectorAll(selector);


/* =========================================================
   STORAGE
========================================================= */

const USERS_KEY =
    "careerpilot_users";

const CURRENT_USER_KEY =
    "careerpilot_current_user";

const DARK_MODE_KEY =
    "careerpilot_dark_mode";

const ATS_RESUME_KEY =
    "careerpilot_ats_resume";


function getUsers() {

    try {

        return JSON.parse(
            localStorage.getItem(USERS_KEY)
        ) || [];

    } catch {

        return [];

    }

}


function saveUsers(users) {

    localStorage.setItem(
        USERS_KEY,
        JSON.stringify(users)
    );

}


function getCurrentUser() {

    try {

        return JSON.parse(
            localStorage.getItem(
                CURRENT_USER_KEY
            )
        );

    } catch {

        return null;

    }

}


function saveCurrentUser(user) {

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(user)
    );

}


function clearCurrentUser() {

    localStorage.removeItem(
        CURRENT_USER_KEY
    );

}


/* =========================================================
   TOAST
========================================================= */

function showToast(message) {

    const toast =
        $("#toast");

    if (!toast) return;

    toast.textContent =
        message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


/* =========================================================
   AUTH MESSAGE
========================================================= */

function showAuthMessage(
    element,
    message,
    type = "error"
) {

    if (!element) return;

    element.textContent =
        message;

    element.style.color =
        type === "success"
            ? "#00b894"
            : "#e74c3c";

}


/* =========================================================
   AUTH SCREEN
========================================================= */

function showLogin() {

    const loginBox =
        $("#loginBox");

    const signupBox =
        $("#signupBox");

    if (!loginBox || !signupBox) return;

    loginBox.classList.add("active");

    signupBox.classList.remove(
        "active"
    );

}


function showSignup() {

    const loginBox =
        $("#loginBox");

    const signupBox =
        $("#signupBox");

    if (!loginBox || !signupBox) return;

    signupBox.classList.add("active");

    loginBox.classList.remove(
        "active"
    );

}


/* =========================================================
   SIGN UP
========================================================= */

function handleSignup(event) {

    event.preventDefault();


    const name =
        $("#signupName")?.value.trim();

    const email =
        $("#signupEmail")?.value
            .trim()
            .toLowerCase();

    const password =
        $("#signupPassword")?.value || "";


    const terms =
        $("#acceptTerms")?.checked ??
        $("#termsCheckbox")?.checked ??
        false;


    const confirmPassword =
        $("#signupConfirmPassword")?.value ||
        password;


    const message =
        $("#signupMessage");


    if (
        !name ||
        !email ||
        !password
    ) {

        showAuthMessage(
            message,
            "Please fill in all fields."
        );

        return;

    }


    if (password.length < 6) {

        showAuthMessage(
            message,
            "Password must contain at least 6 characters."
        );

        return;

    }


    if (
        confirmPassword !== password
    ) {

        showAuthMessage(
            message,
            "Passwords do not match."
        );

        return;

    }


    if (!terms) {

        showAuthMessage(
            message,
            "Please accept the terms and conditions."
        );

        return;

    }


    const users =
        getUsers();


    const existingUser =
        users.find(
            user =>
                user.email === email
        );


    if (existingUser) {

        showAuthMessage(
            message,
            "An account with this email already exists."
        );

        return;

    }


    const user = {

        id:
            Date.now(),

        name,

        email,

        password

    };


    users.push(user);

    saveUsers(users);

    saveCurrentUser(user);


    showAuthMessage(
        message,
        "Account created successfully!",
        "success"
    );


    setTimeout(() => {

        showApplication();

    }, 500);

}


/* =========================================================
   LOGIN
========================================================= */

function handleLogin(event) {

    event.preventDefault();


    const email =
        $("#loginEmail")?.value
            .trim()
            .toLowerCase();

    const password =
        $("#loginPassword")?.value || "";


    const message =
        $("#loginMessage");


    const users =
        getUsers();


    /*
       Demo fallback account.
       This also allows the application to work
       if the user has no local account yet.
    */

    const user =
        users.find(
            currentUser =>
                currentUser.email === email &&
                currentUser.password === password
        );


    if (!user) {

        showAuthMessage(
            message,
            "Invalid email or password."
        );

        return;

    }


    saveCurrentUser(user);

    showApplication();

}


/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    clearCurrentUser();

    const app =
        $("#app");

    const auth =
        $("#authScreen");


    if (app) {
        app.classList.add("hidden");
    }


    if (auth) {
        auth.classList.remove("hidden");
    }


    showLogin();

    showToast(
        "You have been logged out."
    );

}


/* =========================================================
   APPLICATION DISPLAY
========================================================= */

function showApplication() {

    const authScreen =
        $("#authScreen");

    const app =
        $("#app");


    if (!authScreen || !app) return;


    authScreen.classList.add(
        "hidden"
    );

    app.classList.remove(
        "hidden"
    );


    updateUserUI();

    navigateTo("dashboard");

}


/* =========================================================
   USER UI
========================================================= */

function updateUserUI() {

    const user =
        getCurrentUser();

    if (!user) return;


    $$("[data-user-name]")
        .forEach(element => {

            element.textContent =
                user.name;

        });


    $$("[data-user-email]")
        .forEach(element => {

            element.textContent =
                user.email;

        });


    $$("[data-user-avatar]")
        .forEach(element => {

            element.textContent =
                user.name
                    .split(" ")
                    .map(word => word[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();

        });


    const welcomeName =
        $("#welcomeName");


    if (welcomeName) {

        welcomeName.textContent =
            user.name
                .split(" ")[0];

    }

}


/* =========================================================
   NAVIGATION
========================================================= */

function navigateTo(pageId) {

    const sections =
        $$(".page-section");


    sections.forEach(section => {

        section.classList.remove(
            "active"
        );

    });


    const target =
        document.getElementById(
            pageId
        );


    if (target) {

        target.classList.add(
            "active"
        );

    }


    const navItems =
        $$(".nav-item[data-page]");


    navItems.forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.page === pageId
        );

    });


    const titles = {

        dashboard:
            "Dashboard",

        careerAI:
            "Career AI",

        resumeAnalyzer:
            "Resume Analyzer",

        resumeBuilder:
            "ATS Resume Builder",

        jobMatcher:
            "Job Matcher",

        interviewCoach:
            "Interview Coach"

    };


    const title =
        $("#topbarTitle");


    if (title) {

        title.textContent =
            titles[pageId] ||
            "CareerPilot AI";

    }


    const sidebar =
        $(".sidebar");


    if (sidebar) {

        sidebar.classList.remove(
            "mobile-open"
        );

    }


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


/* =========================================================
   DARK MODE
========================================================= */

function loadDarkMode() {

    const enabled =
        localStorage.getItem(
            DARK_MODE_KEY
        ) === "true";


    if (enabled) {

        document.body.classList.add(
            "dark-mode"
        );

    }

}


function toggleDarkMode() {

    const enabled =
        document.body.classList.toggle(
            "dark-mode"
        );


    localStorage.setItem(
        DARK_MODE_KEY,
        enabled
            ? "true"
            : "false"
    );


    showToast(

        enabled
            ? "Dark mode enabled."
            : "Dark mode disabled."

    );

}


/* =========================================================
   PASSWORD TOGGLES
========================================================= */

function setupPasswordToggles() {

    $$(".password-toggle")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const targetId =
                        button.dataset.target;

                    const input =
                        document.getElementById(
                            targetId
                        );

                    if (!input) return;


                    if (
                        input.type ===
                        "password"
                    ) {

                        input.type =
                            "text";

                        button.textContent =
                            "🙈";

                    } else {

                        input.type =
                            "password";

                        button.textContent =
                            "👁";

                    }

                }
            );

        });

}


/* =========================================================
   CAREER AI
========================================================= */

async function sendCareerAI(
    messageText = null
) {

    const input =
        $("#chatInput");


    const text =
        messageText ||
        input?.value.trim();


    if (!text) {

        showToast(
            "Please enter a question."
        );

        return;

    }


    addChatMessage(
        text,
        "user"
    );


    if (input) {

        input.value = "";

        input.style.height =
            "auto";

    }


    const loadingId =
        addLoadingMessage();


    try {

        const response =
            await fetch(
                `${API_BASE}/api/career/chat`,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({
                            message: text
                        })

                }
            );


        const data =
            await response.json();


        console.log(
            "Career AI server response:",
            data
        );


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Career AI request failed."
            );

        }


        const answer =
            data.reply;


        if (
            !answer ||
            !answer.trim()
        ) {

            throw new Error(
                "The AI returned an empty response."
            );

        }


        removeLoadingMessage(
            loadingId
        );


        addChatMessage(
            answer,
            "ai"
        );


    } catch (error) {

        console.error(
            "Career AI error:",
            error
        );


        removeLoadingMessage(
            loadingId
        );


        addChatMessage(

            "I couldn't get a response from CareerPilot AI. Please check that your backend is running on port 5000.",

            "ai"

        );

    }

}


/* =========================================================
   CHAT MESSAGE
========================================================= */

function addChatMessage(
    text,
    sender
) {

    const messages =
        $("#chatMessages");


    if (!messages) return;


    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "chat-message";


    const avatar =
        document.createElement(
            "div"
        );


    avatar.className =
        "chat-avatar";


    avatar.textContent =
        sender === "user"
            ? "YOU"
            : "AI";


    const bubble =
        document.createElement(
            "div"
        );


    bubble.className =
        "chat-bubble";


    const strong =
        document.createElement(
            "strong"
        );


    strong.textContent =
        sender === "user"
            ? "You"
            : "CareerPilot AI";


    const paragraph =
        document.createElement(
            "p"
        );


    paragraph.innerHTML =
        formatAIText(text);


    bubble.appendChild(
        strong
    );

    bubble.appendChild(
        paragraph
    );


    wrapper.appendChild(
        avatar
    );

    wrapper.appendChild(
        bubble
    );


    messages.appendChild(
        wrapper
    );


    messages.scrollTop =
        messages.scrollHeight;

}


/* =========================================================
   FORMAT AI TEXT
========================================================= */

function formatAIText(text) {

    if (!text) return "";


    let safeText =
        escapeHTML(
            String(text)
        );


    safeText =
        safeText.replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );


    safeText =
        safeText.replace(
            /\n/g,
            "<br>"
        );


    return safeText;

}


function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}


/* =========================================================
   CHAT LOADING
========================================================= */

function addLoadingMessage() {

    const messages =
        $("#chatMessages");


    if (!messages) return null;


    const id =
        "loading-" +
        Date.now();


    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "chat-message";


    wrapper.id =
        id;


    wrapper.innerHTML = `

        <div class="chat-avatar">
            AI
        </div>

        <div class="chat-bubble">

            <strong>
                CareerPilot AI
            </strong>

            <div class="loading">

                <div class="spinner"></div>

                Thinking...

            </div>

        </div>

    `;


    messages.appendChild(
        wrapper
    );


    messages.scrollTop =
        messages.scrollHeight;


    return id;

}


function removeLoadingMessage(id) {

    if (!id) return;


    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.remove();

    }

}


/* =========================================================
   RESUME UPLOAD
========================================================= */

let selectedResumeFile =
    null;


function isAllowedResume(file) {

    if (!file) return false;


    const allowedTypes = [

        "application/pdf",

        "application/msword",

        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    ];


    const extension =
        file.name
            .split(".")
            .pop()
            .toLowerCase();


    return (
        allowedTypes.includes(
            file.type
        ) ||
        ["pdf", "doc", "docx"]
            .includes(extension)
    );

}


function formatFileSize(bytes) {

    if (bytes < 1024) {

        return `${bytes} B`;

    }


    if (bytes < 1024 * 1024) {

        return (
            `${(bytes / 1024).toFixed(1)} KB`
        );

    }


    return (
        `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    );

}


function setupResumeUpload() {

    const area =
        $("#resumeUploadArea");

    const input =
        $("#resumeFile");


    if (!area || !input) return;


    area.addEventListener(
        "click",
        () => {

            input.click();

        }
    );


    input.addEventListener(
        "change",
        () => {

            if (!input.files.length)
                return;


            const file =
                input.files[0];


            if (!isAllowedResume(file)) {

                showToast(
                    "Please upload a PDF, DOC or DOCX resume."
                );

                input.value = "";

                return;

            }


            selectedResumeFile =
                file;


            updateResumeUploadText(
                file
            );

        }
    );


    area.addEventListener(
        "dragover",
        event => {

            event.preventDefault();

            area.classList.add(
                "dragging"
            );

        }
    );


    area.addEventListener(
        "dragleave",
        () => {

            area.classList.remove(
                "dragging"
            );

        }
    );


    area.addEventListener(
        "drop",
        event => {

            event.preventDefault();


            area.classList.remove(
                "dragging"
            );


            const file =
                event.dataTransfer.files[0];


            if (!file) return;


            if (!isAllowedResume(file)) {

                showToast(
                    "Please upload a PDF, DOC or DOCX resume."
                );

                return;

            }


            selectedResumeFile =
                file;


            try {

                const dataTransfer =
                    new DataTransfer();

                dataTransfer.items.add(
                    file
                );

                input.files =
                    dataTransfer.files;

            } catch {

                /* Browser may not allow
                   assigning files directly. */

            }


            updateResumeUploadText(
                file
            );

        }
    );

}


function updateResumeUploadText(file) {

    const area =
        $("#resumeUploadArea");


    if (!area) return;


    const title =
        area.querySelector("h3");


    const description =
        area.querySelector("p");


    if (title) {

        title.textContent =
            file.name;

    }


    if (description) {

        description.textContent =
            `${formatFileSize(file.size)} selected`;

    }

}


/* =========================================================
   RESUME ANALYZER
========================================================= */

async function analyzeResume() {

    if (!selectedResumeFile) {

        showToast(
            "Please upload your resume first."
        );

        return;

    }


    const button =
        $("#analyzeResumeBtn");


    const results =
        $("#resumeAnalysisResults");


    if (!button || !results)
        return;


    button.disabled =
        true;


    button.textContent =
        "Analyzing...";


    results.innerHTML = `

        <div class="loading">

            <div class="spinner"></div>

            AI is analyzing your resume...

        </div>

    `;


    try {

        const formData =
            new FormData();


        formData.append(
            "resume",
            selectedResumeFile
        );


        const response =
            await fetch(
                `${API_BASE}/api/resume/analyze`,
                {

                    method:
                        "POST",

                    body:
                        formData

                }
            );


        const data =
            await response.json();


        console.log(
            "Resume Analyzer response:",
            data
        );


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Resume analysis failed."
            );

        }


        const result =
            data.analysis ||
            data.result ||
            data.response ||
            data;


        displayResumeResults(
            result
        );


    } catch (error) {

        console.error(
            "Resume Analyzer error:",
            error
        );


        results.innerHTML = `

            <div class="empty-results">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Analysis failed
                </h3>

                <p>
                    ${escapeHTML(
                        error.message
                    )}
                </p>

            </div>

        `;

    } finally {

        button.disabled =
            false;


        button.textContent =
            "Analyze Resume";

    }

}


/* =========================================================
   RESUME ANALYSIS RESULTS
========================================================= */

function displayResumeResults(
    result
) {

    const results =
        $("#resumeAnalysisResults");


    if (!results) return;


    if (
        !result ||
        typeof result !== "object"
    ) {

        results.innerHTML = `

            <div class="empty-results">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Invalid Analysis Result
                </h3>

                <p>
                    The AI returned an unexpected result.
                </p>

            </div>

        `;

        return;

    }


    const resumeScore =
        Number(
            result.resumeScore
        ) || 0;


    const atsScore =
        Number(
            result.atsScore
        ) || 0;


    const summary =
        result.summary ||
        "No summary was generated.";


    const strengths =
        Array.isArray(
            result.strengths
        )
            ? result.strengths
            : [];


    const weaknesses =
        Array.isArray(
            result.weaknesses
        )
            ? result.weaknesses
            : [];


    const missingSkills =
        Array.isArray(
            result.missingSkills
        )
            ? result.missingSkills
            : [];


    const recommendations =
        Array.isArray(
            result.recommendations
        )
            ? result.recommendations
            : [];


    const targetRoles =
        Array.isArray(
            result.targetRoles
        )
            ? result.targetRoles
            : [];


    function getScoreClass(score) {

        if (score >= 80)
            return "score-excellent";

        if (score >= 60)
            return "score-good";

        if (score >= 40)
            return "score-average";

        return "score-low";

    }


    function createScoreCard(
        title,
        score,
        icon
    ) {

        const scoreClass =
            getScoreClass(score);


        return `

            <div class="resume-score-card">

                <div class="score-icon">
                    ${icon}
                </div>

                <div class="score-content">

                    <span class="score-label">
                        ${title}
                    </span>

                    <div class="score-number ${scoreClass}">
                        ${score}
                        <small>/100</small>
                    </div>

                </div>

                <div class="score-progress">

                    <div
                        class="score-progress-bar ${scoreClass}"
                        style="width:${Math.max(
                            0,
                            Math.min(
                                100,
                                score
                            )
                        )}%"
                    ></div>

                </div>

            </div>

        `;

    }


    function createListItems(
        items,
        icon
    ) {

        if (!items.length) {

            return `

                <div class="analysis-empty">
                    No information available.
                </div>

            `;

        }


        return items
            .map(item => `

                <div class="analysis-list-item">

                    <div class="list-item-icon">
                        ${icon}
                    </div>

                    <div class="list-item-text">
                        ${escapeHTML(
                            String(item)
                        )}
                    </div>

                </div>

            `)
            .join("");

    }


    function createRoleBadges(
        roles
    ) {

        if (!roles.length) {

            return `

                <div class="analysis-empty">
                    No target roles identified.
                </div>

            `;

        }


        return roles
            .map(role => `

                <span class="role-badge">
                    🎯
                    ${escapeHTML(
                        String(role)
                    )}
                </span>

            `)
            .join("");

    }


    results.innerHTML = `

        <div class="resume-analysis-container">


            <div class="analysis-header">

                <div class="analysis-title-row">

                    <div class="analysis-title-icon">
                        ✨
                    </div>

                    <div>

                        <h2>
                            AI Resume Analysis
                        </h2>

                        <p>
                            Your resume has been analyzed by CareerPilot AI.
                        </p>

                    </div>

                </div>

            </div>


            <div class="resume-score-grid">

                ${createScoreCard(
                    "Resume Score",
                    resumeScore,
                    "📄"
                )}

                ${createScoreCard(
                    "ATS Score",
                    atsScore,
                    "🤖"
                )}

            </div>


            <div class="analysis-card summary-card">

                <div class="analysis-card-header">

                    <div class="analysis-card-icon">
                        📋
                    </div>

                    <div>

                        <h3>
                            Resume Summary
                        </h3>

                        <p>
                            Overall assessment of your resume
                        </p>

                    </div>

                </div>

                <div class="summary-text">
                    ${escapeHTML(
                        String(summary)
                    )}
                </div>

            </div>


            <div class="analysis-two-column">


                <div class="analysis-card">

                    <div class="analysis-card-header">

                        <div class="analysis-card-icon">
                            💪
                        </div>

                        <div>

                            <h3>
                                Strengths
                            </h3>

                            <p>
                                What your resume does well
                            </p>

                        </div>

                    </div>

                    <div class="analysis-list">

                        ${createListItems(
                            strengths,
                            "✓"
                        )}

                    </div>

                </div>


                <div class="analysis-card">

                    <div class="analysis-card-header">

                        <div class="analysis-card-icon">
                            ⚠️
                        </div>

                        <div>

                            <h3>
                                Weaknesses
                            </h3>

                            <p>
                                Areas that need improvement
                            </p>

                        </div>

                    </div>

                    <div class="analysis-list">

                        ${createListItems(
                            weaknesses,
                            "!"
                        )}

                    </div>

                </div>


            </div>


            <div class="analysis-card">

                <div class="analysis-card-header">

                    <div class="analysis-card-icon">
                        🛠️
                    </div>

                    <div>

                        <h3>
                            Missing Skills
                        </h3>

                        <p>
                            Skills that could improve your resume
                        </p>

                    </div>

                </div>

                <div class="skills-grid">

                    ${
                        missingSkills.length
                            ? missingSkills
                                .map(skill => `

                                    <div class="skill-badge">

                                        <span>
                                            ＋
                                        </span>

                                        ${escapeHTML(
                                            String(skill)
                                        )}

                                    </div>

                                `)
                                .join("")
                            : `

                                <div class="analysis-empty">
                                    No missing skills identified.
                                </div>

                            `
                    }

                </div>

            </div>


            <div class="analysis-card">

                <div class="analysis-card-header">

                    <div class="analysis-card-icon">
                        💡
                    </div>

                    <div>

                        <h3>
                            Recommendations
                        </h3>

                        <p>
                            Suggestions to improve your resume
                        </p>

                    </div>

                </div>

                <div class="recommendations-list">

                    ${
                        recommendations.length
                            ? recommendations
                                .map(
                                    (
                                        recommendation,
                                        index
                                    ) => `

                                        <div class="recommendation-item">

                                            <div class="recommendation-number">
                                                ${index + 1}
                                            </div>

                                            <div>
                                                ${escapeHTML(
                                                    String(
                                                        recommendation
                                                    )
                                                )}
                                            </div>

                                        </div>

                                    `
                                )
                                .join("")
                            : `

                                <div class="analysis-empty">
                                    No recommendations available.
                                </div>

                            `
                    }

                </div>

            </div>


            <div class="analysis-card">

                <div class="analysis-card-header">

                    <div class="analysis-card-icon">
                        🎯
                    </div>

                    <div>

                        <h3>
                            Recommended Target Roles
                        </h3>

                        <p>
                            Roles that match your resume
                        </p>

                    </div>

                </div>

                <div class="roles-container">

                    ${createRoleBadges(
                        targetRoles
                    )}

                </div>

            </div>


        </div>

    `;

}


/* =========================================================
   JOB MATCHER
========================================================= */

let matcherResumeFile =
    null;


function setupJobMatcher() {

    const area =
        $("#matcherUploadArea");

    const input =
        $("#matcherResumeFile");


    if (!area || !input)
        return;


    area.addEventListener(
        "click",
        () => {

            input.click();

        }
    );


    input.addEventListener(
        "change",
        () => {

            if (!input.files.length)
                return;


            const file =
                input.files[0];


            if (!isAllowedResume(file)) {

                showToast(
                    "Please upload a valid resume file."
                );

                input.value = "";

                return;

            }


            matcherResumeFile =
                file;


            const title =
                area.querySelector(
                    "h3"
                );


            const description =
                area.querySelector(
                    "p"
                );


            if (title) {

                title.textContent =
                    file.name;

            }


            if (description) {

                description.textContent =
                    `${formatFileSize(
                        file.size
                    )} selected`;

            }

        }
    );

}


function setupJobDescription() {

    const textarea =
        $("#jobDescription");

    const count =
        $("#characterCount");


    if (!textarea || !count)
        return;


    textarea.addEventListener(
        "input",
        () => {

            const length =
                textarea.value.length;


            count.textContent =
                `${length} characters`;

        }
    );

}


async function matchJob() {

    if (!matcherResumeFile) {

        showToast(
            "Please upload your resume first."
        );

        return;

    }


    const jobDescription =
        $("#jobDescription")
            ?.value
            .trim();


    if (!jobDescription) {

        showToast(
            "Please paste the job description."
        );

        return;

    }


    const button =
        $("#matchJobBtn");

    const results =
        $("#jobMatchResults");


    if (!button || !results)
        return;


    button.disabled =
        true;


    button.textContent =
        "Matching...";


    results.innerHTML = `

        <div class="loading">

            <div class="spinner"></div>

            Comparing your resume with the job...

        </div>

    `;


    try {

        const formData =
            new FormData();


        formData.append(
            "resume",
            matcherResumeFile
        );


        formData.append(
            "jobDescription",
            jobDescription
        );


        const response =
            await fetch(
                `${API_BASE}/api/match-job`,
                {

                    method:
                        "POST",

                    body:
                        formData

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Job matching failed."
            );

        }


        const result =
            data.analysis ||
            data.result ||
            data.response ||
            data;


        displayJobMatchResults(
            result
        );


    } catch (error) {

        console.error(
            "Job Matcher error:",
            error
        );


        results.innerHTML = `

            <div class="empty-results">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Job matching failed
                </h3>

                <p>
                    ${escapeHTML(
                        error.message
                    )}
                </p>

            </div>

        `;

    } finally {

        button.disabled =
            false;

        button.textContent =
            "🎯 Match My Resume";

    }

}


function displayJobMatchResults(
    result
) {

    const results =
        $("#jobMatchResults");


    if (!results) return;


    let content;


    if (
        typeof result ===
        "string"
    ) {

        content =
            formatAIText(
                result
            );

    } else {

        content = `

            <div class="job-match-object">

                <pre>${escapeHTML(
                    JSON.stringify(
                        result,
                        null,
                        2
                    )
                )}</pre>

            </div>

        `;

    }


    results.innerHTML = `

        <div class="ai-result">

            <h3>
                🎯 Job Match Results
            </h3>

            ${content}

        </div>

    `;

}


/* =========================================================
   INTERVIEW BUTTONS
========================================================= */

function setupInterviewButtons() {

    $$(
        "[data-interview], [data-interview-question]"
    )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const question =
                        button.dataset.interviewQuestion ||
                        button.dataset.interview ||
                        "Interview preparation";


                    navigateTo(
                        "careerAI"
                    );


                    const input =
                        $("#chatInput");


                    if (input) {

                        input.value =
                            `Help me prepare for a ${question}.`;

                        input.focus();

                    }

                }
            );

        });

}


/* =========================================================
   FEATURE / QUICK ACTION NAVIGATION
========================================================= */

function setupPageLinks() {

    $$("[data-page-link]")
        .forEach(element => {

            element.addEventListener(
                "click",
                () => {

                    const page =
                        element.dataset.pageLink;


                    navigateTo(page);

                }
            );

        });

}


/* =========================================================
   SIDEBAR NAVIGATION
========================================================= */

function setupNavigation() {

    $$(".nav-item[data-page]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    navigateTo(
                        button.dataset.page
                    );

                }
            );

        });

}


/* =========================================================
   CHAT SUGGESTIONS
========================================================= */

function setupSuggestions() {

    $$(".suggestion-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const text =
                        button.textContent
                            .trim();


                    const input =
                        $("#chatInput");


                    if (input) {

                        input.value =
                            text;

                        input.focus();

                    }

                }
            );

        });

}


/* =========================================================
   CHAT INPUT
========================================================= */

function setupChatInput() {

    const input =
        $("#chatInput");


    if (!input) return;


    input.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();

                sendCareerAI();

            }

        }
    );


    input.addEventListener(
        "input",
        () => {

            input.style.height =
                "auto";


            input.style.height =
                Math.min(
                    input.scrollHeight,
                    130
                ) + "px";

        }
    );

}


/* =========================================================
   MOBILE MENU
========================================================= */

function setupMobileMenu() {

    const button =
        $("#mobileMenuBtn");

    const sidebar =
        $(".sidebar");


    if (!button || !sidebar)
        return;


    button.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "mobile-open"
            );

        }
    );

}


/* =========================================================
   FORGOT PASSWORD
========================================================= */

function handleForgotPassword() {

    showToast(
        "Password reset is not connected yet."
    );

}


/* =========================================================
   GOOGLE LOGIN
========================================================= */

function handleGoogleLogin() {

    showToast(
        "Google Sign-In requires Google OAuth setup."
    );

}


/* =========================================================
   =========================================================
   ATS RESUME BUILDER
   =========================================================
========================================================= */


/* =========================================================
   ATS BUILDER STATE
========================================================= */

let atsResumeData = {

    personal: {

        fullName: "",

        jobTitle: "",

        email: "",

        phone: "",

        location: "",

        linkedin: "",

        portfolio: ""

    },

    summary: "",

    skills: [],

    experience: [],

    education: [],

    projects: [],

    certifications: ""

};


/* =========================================================
   BUILDER HELPERS
========================================================= */

function getBuilderValue(id) {

    return (
        document.getElementById(id)
            ?.value
            .trim() || ""
    );

}


function splitCommaValues(value) {

    return value
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

}


function splitLines(value) {

    return value
        .split("\n")
        .map(item => item.trim())
        .filter(Boolean);

}


/* =========================================================
   CREATE EXPERIENCE ITEM
========================================================= */

function createExperienceItem(
    data = {}
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "builder-repeatable-item";


    wrapper.setAttribute(
        "data-experience-item",
        ""
    );


    wrapper.innerHTML = `

        <button
            type="button"
            class="builder-remove-btn"
            data-remove-experience
            title="Remove experience"
        >
            ×
        </button>


        <div class="builder-form-grid">


            <div class="form-group">

                <label>
                    Job Title
                </label>

                <input
                    type="text"
                    class="experience-title"
                    placeholder="Frontend Developer"
                    value="${escapeAttribute(
                        data.title || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Company
                </label>

                <input
                    type="text"
                    class="experience-company"
                    placeholder="Company Name"
                    value="${escapeAttribute(
                        data.company || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Start Date
                </label>

                <input
                    type="text"
                    class="experience-start"
                    placeholder="Jan 2024"
                    value="${escapeAttribute(
                        data.start || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    End Date
                </label>

                <input
                    type="text"
                    class="experience-end"
                    placeholder="Present"
                    value="${escapeAttribute(
                        data.end || ""
                    )}"
                >

            </div>


            <div class="form-group full-width">

                <label>
                    Responsibilities & Achievements
                </label>

                <textarea
                    class="experience-description"
                    rows="5"
                    placeholder="Describe your responsibilities and achievements..."
                >${escapeHTML(
                    data.description || ""
                )}</textarea>

            </div>

        </div>

    `;


    return wrapper;

}


/* =========================================================
   CREATE EDUCATION ITEM
========================================================= */

function createEducationItem(
    data = {}
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "builder-repeatable-item";


    wrapper.setAttribute(
        "data-education-item",
        ""
    );


    wrapper.innerHTML = `

        <button
            type="button"
            class="builder-remove-btn"
            data-remove-education
            title="Remove education"
        >
            ×
        </button>


        <div class="builder-form-grid">


            <div class="form-group">

                <label>
                    Degree
                </label>

                <input
                    type="text"
                    class="education-degree"
                    placeholder="Bachelor of Business Administration"
                    value="${escapeAttribute(
                        data.degree || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Institution
                </label>

                <input
                    type="text"
                    class="education-institution"
                    placeholder="University / College"
                    value="${escapeAttribute(
                        data.institution || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Start Year
                </label>

                <input
                    type="text"
                    class="education-start"
                    placeholder="2023"
                    value="${escapeAttribute(
                        data.start || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    End Year
                </label>

                <input
                    type="text"
                    class="education-end"
                    placeholder="2026"
                    value="${escapeAttribute(
                        data.end || ""
                    )}"
                >

            </div>


            <div class="form-group full-width">

                <label>
                    Details
                </label>

                <textarea
                    class="education-details"
                    rows="3"
                    placeholder="Relevant coursework, achievements, GPA, etc."
                >${escapeHTML(
                    data.details || ""
                )}</textarea>

            </div>

        </div>

    `;


    return wrapper;

}


/* =========================================================
   CREATE PROJECT ITEM
========================================================= */

function createProjectItem(
    data = {}
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "builder-repeatable-item";


    wrapper.setAttribute(
        "data-project-item",
        ""
    );


    wrapper.innerHTML = `

        <button
            type="button"
            class="builder-remove-btn"
            data-remove-project
            title="Remove project"
        >
            ×
        </button>


        <div class="builder-form-grid">


            <div class="form-group">

                <label>
                    Project Name
                </label>

                <input
                    type="text"
                    class="project-name"
                    placeholder="CareerPilot AI"
                    value="${escapeAttribute(
                        data.name || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Technologies
                </label>

                <input
                    type="text"
                    class="project-technologies"
                    placeholder="HTML, CSS, JavaScript, Node.js"
                    value="${escapeAttribute(
                        data.technologies || ""
                    )}"
                >

            </div>


            <div class="form-group">

                <label>
                    Project Link
                </label>

                <input
                    type="text"
                    class="project-link"
                    placeholder="https://github.com/..."
                    value="${escapeAttribute(
                        data.link || ""
                    )}"
                >

            </div>


            <div class="form-group full-width">

                <label>
                    Description
                </label>

                <textarea
                    class="project-description"
                    rows="4"
                    placeholder="Describe what you built and its impact..."
                >${escapeHTML(
                    data.description || ""
                )}</textarea>

            </div>

        </div>

    `;


    return wrapper;

}


/* =========================================================
   ATTRIBUTE ESCAPE
========================================================= */

function escapeAttribute(value) {

    return escapeHTML(
        String(value)
    )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   SETUP REPEATABLE ITEMS
========================================================= */

function setupRepeatableBuilders() {

    const experienceList =
        $("#experienceList");


    const educationList =
        $("#educationList");


    const projectsList =
        $("#projectsList");


    const addExperience =
        $("#addExperienceBtn");


    const addEducation =
        $("#addEducationBtn");


    const addProject =
        $("#addProjectBtn");


    if (
        addExperience &&
        experienceList
    ) {

        addExperience.addEventListener(
            "click",
            () => {

                experienceList.appendChild(
                    createExperienceItem()
                );


                setupBuilderLiveListeners();

            }
        );

    }


    if (
        addEducation &&
        educationList
    ) {

        addEducation.addEventListener(
            "click",
            () => {

                educationList.appendChild(
                    createEducationItem()
                );


                setupBuilderLiveListeners();

            }
        );

    }


    if (
        addProject &&
        projectsList
    ) {

        addProject.addEventListener(
            "click",
            () => {

                projectsList.appendChild(
                    createProjectItem()
                );


                setupBuilderLiveListeners();

            }
        );

    }


    document.addEventListener(
        "click",
        event => {

            const removeExperience =
                event.target.closest(
                    "[data-remove-experience]"
                );


            const removeEducation =
                event.target.closest(
                    "[data-remove-education]"
                );


            const removeProject =
                event.target.closest(
                    "[data-remove-project]"
                );


            if (removeExperience) {

                const item =
                    removeExperience.closest(
                        "[data-experience-item]"
                    );


                if (item) {

                    const list =
                        item.parentElement;


                    if (
                        list.children.length >
                        1
                    ) {

                        item.remove();

                    } else {

                        item
                            .querySelectorAll(
                                "input, textarea"
                            )
                            .forEach(field => {

                                field.value =
                                    "";

                            });

                    }


                    updateATSResume();

                }

            }


            if (removeEducation) {

                const item =
                    removeEducation.closest(
                        "[data-education-item]"
                    );


                if (item) {

                    const list =
                        item.parentElement;


                    if (
                        list.children.length >
                        1
                    ) {

                        item.remove();

                    } else {

                        item
                            .querySelectorAll(
                                "input, textarea"
                            )
                            .forEach(field => {

                                field.value =
                                    "";

                            });

                    }


                    updateATSResume();

                }

            }


            if (removeProject) {

                const item =
                    removeProject.closest(
                        "[data-project-item]"
                    );


                if (item) {

                    const list =
                        item.parentElement;


                    if (
                        list.children.length >
                        1
                    ) {

                        item.remove();

                    } else {

                        item
                            .querySelectorAll(
                                "input, textarea"
                            )
                            .forEach(field => {

                                field.value =
                                    "";

                            });

                    }


                    updateATSResume();

                }

            }

        }
    );

}


/* =========================================================
   COLLECT EXPERIENCE
========================================================= */

function collectExperience() {

    return Array.from(
        $$("[data-experience-item]")
    )
        .map(item => ({

            title:
                item.querySelector(
                    ".experience-title"
                )?.value.trim() || "",

            company:
                item.querySelector(
                    ".experience-company"
                )?.value.trim() || "",

            start:
                item.querySelector(
                    ".experience-start"
                )?.value.trim() || "",

            end:
                item.querySelector(
                    ".experience-end"
                )?.value.trim() || "",

            description:
                item.querySelector(
                    ".experience-description"
                )?.value.trim() || ""

        }))
        .filter(item =>
            item.title ||
            item.company ||
            item.description
        );

}


/* =========================================================
   COLLECT EDUCATION
========================================================= */

function collectEducation() {

    return Array.from(
        $$("[data-education-item]")
    )
        .map(item => ({

            degree:
                item.querySelector(
                    ".education-degree"
                )?.value.trim() || "",

            institution:
                item.querySelector(
                    ".education-institution"
                )?.value.trim() || "",

            start:
                item.querySelector(
                    ".education-start"
                )?.value.trim() || "",

            end:
                item.querySelector(
                    ".education-end"
                )?.value.trim() || "",

            details:
                item.querySelector(
                    ".education-details"
                )?.value.trim() || ""

        }))
        .filter(item =>
            item.degree ||
            item.institution ||
            item.details
        );

}


/* =========================================================
   COLLECT PROJECTS
========================================================= */

function collectProjects() {

    return Array.from(
        $$("[data-project-item]")
    )
        .map(item => ({

            name:
                item.querySelector(
                    ".project-name"
                )?.value.trim() || "",

            technologies:
                item.querySelector(
                    ".project-technologies"
                )?.value.trim() || "",

            link:
                item.querySelector(
                    ".project-link"
                )?.value.trim() || "",

            description:
                item.querySelector(
                    ".project-description"
                )?.value.trim() || ""

        }))
        .filter(item =>
            item.name ||
            item.description
        );

}


/* =========================================================
   COLLECT COMPLETE ATS RESUME
========================================================= */

function collectATSResume() {

    atsResumeData = {

        personal: {

            fullName:
                getBuilderValue(
                    "resumeFullName"
                ),

            jobTitle:
                getBuilderValue(
                    "resumeJobTitle"
                ),

            email:
                getBuilderValue(
                    "resumeEmail"
                ),

            phone:
                getBuilderValue(
                    "resumePhone"
                ),

            location:
                getBuilderValue(
                    "resumeLocation"
                ),

            linkedin:
                getBuilderValue(
                    "resumeLinkedIn"
                ),

            portfolio:
                getBuilderValue(
                    "resumePortfolio"
                )

        },

        summary:
            getBuilderValue(
                "resumeSummary"
            ),

        skills:
            splitCommaValues(
                getBuilderValue(
                    "resumeSkills"
                )
            ),

        experience:
            collectExperience(),

        education:
            collectEducation(),

        projects:
            collectProjects(),

        certifications:
            getBuilderValue(
                "resumeCertifications"
            )

    };


    return atsResumeData;

}


/* =========================================================
   SAVE ATS RESUME
========================================================= */

function saveATSResume() {

    collectATSResume();


    localStorage.setItem(
        ATS_RESUME_KEY,
        JSON.stringify(
            atsResumeData
        )
    );

}


/* =========================================================
   LOAD ATS RESUME
========================================================= */

function loadATSResume() {

    let saved = null;


    try {

        saved =
            JSON.parse(
                localStorage.getItem(
                    ATS_RESUME_KEY
                )
            );

    } catch {

        saved = null;

    }


    if (!saved) {

        updateATSResume();

        return;

    }


    const personal =
        saved.personal || {};


    const fields = {

        resumeFullName:
            personal.fullName,

        resumeJobTitle:
            personal.jobTitle,

        resumeEmail:
            personal.email,

        resumePhone:
            personal.phone,

        resumeLocation:
            personal.location,

        resumeLinkedIn:
            personal.linkedin,

        resumePortfolio:
            personal.portfolio,

        resumeSummary:
            saved.summary,

        resumeSkills:
            Array.isArray(
                saved.skills
            )
                ? saved.skills.join(", ")
                : saved.skills,

        resumeCertifications:
            saved.certifications

    };


    Object.entries(fields)
        .forEach(
            ([id, value]) => {

                const field =
                    document.getElementById(
                        id
                    );


                if (field) {

                    field.value =
                        value || "";

                }

            }
        );


    restoreRepeatableItems(
        saved
    );


    atsResumeData =
        saved;


    updateATSResume();

}


/* =========================================================
   RESTORE REPEATABLE ITEMS
========================================================= */

function restoreRepeatableItems(
    saved
) {

    const experienceList =
        $("#experienceList");


    const educationList =
        $("#educationList");


    const projectsList =
        $("#projectsList");


    if (experienceList) {

        experienceList.innerHTML =
            "";


        const experience =
            Array.isArray(
                saved.experience
            )
                ? saved.experience
                : [];


        if (experience.length) {

            experience.forEach(
                item => {

                    experienceList.appendChild(
                        createExperienceItem(
                            item
                        )
                    );

                }
            );

        } else {

            experienceList.appendChild(
                createExperienceItem()
            );

        }

    }


    if (educationList) {

        educationList.innerHTML =
            "";


        const education =
            Array.isArray(
                saved.education
            )
                ? saved.education
                : [];


        if (education.length) {

            education.forEach(
                item => {

                    educationList.appendChild(
                        createEducationItem(
                            item
                        )
                    );

                }
            );

        } else {

            educationList.appendChild(
                createEducationItem()
            );

        }

    }


    if (projectsList) {

        projectsList.innerHTML =
            "";


        const projects =
            Array.isArray(
                saved.projects
            )
                ? saved.projects
                : [];


        if (projects.length) {

            projects.forEach(
                item => {

                    projectsList.appendChild(
                        createProjectItem(
                            item
                        )
                    );

                }
            );

        } else {

            projectsList.appendChild(
                createProjectItem()
            );

        }

    }

}


/* =========================================================
   LIVE BUILDER LISTENERS
========================================================= */

function setupBuilderLiveListeners() {

    const builder =
        $("#resumeBuilder");


    if (!builder) return;


    builder
        .querySelectorAll(
            "input, textarea"
        )
        .forEach(field => {

            if (
                field.dataset.builderBound
            ) {

                return;

            }


            field.dataset.builderBound =
                "true";


            field.addEventListener(
                "input",
                updateATSResume
            );

        });

}


/* =========================================================
   UPDATE ATS RESUME
========================================================= */

function updateATSResume() {

    collectATSResume();

    saveATSResume();

    renderATSPreview();

}


/* =========================================================
   RENDER ATS PREVIEW
========================================================= */

function renderATSPreview() {

    const preview =
        $("#resumePreview");


    if (!preview) return;


    const data =
        atsResumeData;


    const personal =
        data.personal || {};


    const hasPersonal =
        personal.fullName ||
        personal.jobTitle ||
        personal.email ||
        personal.phone ||
        personal.location ||
        personal.linkedin ||
        personal.portfolio;


    const hasContent =
        hasPersonal ||
        data.summary ||
        data.skills.length ||
        data.experience.length ||
        data.education.length ||
        data.projects.length ||
        data.certifications;


    if (!hasContent) {

        preview.innerHTML = `

            <div class="preview-empty">

                <div class="preview-empty-icon">
                    📄
                </div>

                <h3>
                    Your resume preview
                </h3>

                <p>
                    Fill in your information and your ATS-friendly resume will appear here automatically.
                </p>

            </div>

        `;

        return;

    }


    const contactParts = [];


    if (personal.email)
        contactParts.push(
            personal.email
        );


    if (personal.phone)
        contactParts.push(
            personal.phone
        );


    if (personal.location)
        contactParts.push(
            personal.location
        );


    const links = [];


    if (personal.linkedin)
        links.push(
            personal.linkedin
        );


    if (personal.portfolio)
        links.push(
            personal.portfolio
        );


    let html = `

        <div class="ats-document">

            <header class="ats-document-header">

                <h1>
                    ${escapeHTML(
                        personal.fullName ||
                        "Your Name"
                    )}
                </h1>

                ${
                    personal.jobTitle
                        ? `
                            <div class="ats-job-title">
                                ${escapeHTML(
                                    personal.jobTitle
                                )}
                            </div>
                        `
                        : ""
                }


                ${
                    contactParts.length
                        ? `
                            <div class="ats-contact-line">
                                ${contactParts
                                    .map(
                                        escapeHTML
                                    )
                                    .join(" • ")}
                            </div>
                        `
                        : ""
                }


                ${
                    links.length
                        ? `
                            <div class="ats-contact-line">
                                ${links
                                    .map(
                                        escapeHTML
                                    )
                                    .join(" • ")}
                            </div>
                        `
                        : ""
                }

            </header>

    `;


    if (data.summary) {

        html += `

            <section class="ats-section">

                <h2>
                    PROFESSIONAL SUMMARY
                </h2>

                <p>
                    ${escapeHTML(
                        data.summary
                    )}
                </p>

            </section>

        `;

    }


    if (data.skills.length) {

        html += `

            <section class="ats-section">

                <h2>
                    SKILLS
                </h2>

                <p>
                    ${data.skills
                        .map(
                            skill =>
                                escapeHTML(
                                    skill
                                )
                        )
                        .join(" • ")}
                </p>

            </section>

        `;

    }


    if (data.experience.length) {

        html += `

            <section class="ats-section">

                <h2>
                    EXPERIENCE
                </h2>

        `;


        data.experience
            .forEach(
                experience => {

                    html += `

                        <div class="ats-entry">

                            <div class="ats-entry-heading">

                                <strong>
                                    ${escapeHTML(
                                        experience.title ||
                                        ""
                                    )}
                                </strong>

                                <span>
                                    ${escapeHTML(
                                        formatDateRange(
                                            experience.start,
                                            experience.end
                                        )
                                    )}
                                </span>

                            </div>


                            ${
                                experience.company
                                    ? `
                                        <div class="ats-entry-subtitle">
                                            ${escapeHTML(
                                                experience.company
                                            )}
                                        </div>
                                    `
                                    : ""
                            }


                            ${
                                experience.description
                                    ? `
                                        <div class="ats-entry-description">
                                            ${formatResumeBullets(
                                                experience.description
                                            )}
                                        </div>
                                    `
                                    : ""
                            }

                        </div>

                    `;

                }
            );


        html += `
            </section>
        `;

    }


    if (data.education.length) {

        html += `

            <section class="ats-section">

                <h2>
                    EDUCATION
                </h2>

        `;


        data.education
            .forEach(
                education => {

                    html += `

                        <div class="ats-entry">

                            <div class="ats-entry-heading">

                                <strong>
                                    ${escapeHTML(
                                        education.degree ||
                                        ""
                                    )}
                                </strong>

                                <span>
                                    ${escapeHTML(
                                        formatDateRange(
                                            education.start,
                                            education.end
                                        )
                                    )}
                                </span>

                            </div>


                            ${
                                education.institution
                                    ? `
                                        <div class="ats-entry-subtitle">
                                            ${escapeHTML(
                                                education.institution
                                            )}
                                        </div>
                                    `
                                    : ""
                            }


                            ${
                                education.details
                                    ? `
                                        <p>
                                            ${escapeHTML(
                                                education.details
                                            )}
                                        </p>
                                    `
                                    : ""
                            }

                        </div>

                    `;

                }
            );


        html += `
            </section>
        `;

    }


    if (data.projects.length) {

        html += `

            <section class="ats-section">

                <h2>
                    PROJECTS
                </h2>

        `;


        data.projects
            .forEach(
                project => {

                    html += `

                        <div class="ats-entry">

                            <div class="ats-entry-heading">

                                <strong>
                                    ${escapeHTML(
                                        project.name ||
                                        ""
                                    )}
                                </strong>

                            </div>


                            ${
                                project.technologies
                                    ? `
                                        <div class="ats-entry-subtitle">
                                            ${escapeHTML(
                                                project.technologies
                                            )}
                                        </div>
                                    `
                                    : ""
                            }


                            ${
                                project.description
                                    ? `
                                        <div class="ats-entry-description">
                                            ${formatResumeBullets(
                                                project.description
                                            )}
                                        </div>
                                    `
                                    : ""
                            }


                            ${
                                project.link
                                    ? `
                                        <div class="ats-project-link">
                                            ${escapeHTML(
                                                project.link
                                            )}
                                        </div>
                                    `
                                    : ""
                            }

                        </div>

                    `;

                }
            );


        html += `
            </section>
        `;

    }


    if (data.certifications) {

        html += `

            <section class="ats-section">

                <h2>
                    CERTIFICATIONS
                </h2>

                ${formatResumeBullets(
                    data.certifications
                )}

            </section>

        `;

    }


    html += `

        </div>

    `;


    preview.innerHTML =
        html;


    addATSPreviewStyles();

}


/* =========================================================
   DATE RANGE
========================================================= */

function formatDateRange(
    start,
    end
) {

    if (
        start &&
        end
    ) {

        return `${start} - ${end}`;

    }


    if (start) {

        return start;

    }


    if (end) {

        return end;

    }


    return "";

}


/* =========================================================
   RESUME BULLETS
========================================================= */

function formatResumeBullets(
    text
) {

    const lines =
        splitLines(
            text
        );


    if (!lines.length)
        return "";


    return `

        <ul class="ats-bullets">

            ${lines
                .map(
                    line => `

                        <li>
                            ${escapeHTML(
                                line.replace(
                                    /^[-•*]\s*/,
                                    ""
                                )
                            )}
                        </li>

                    `
                )
                .join("")}

        </ul>

    `;

}


/* =========================================================
   ATS PREVIEW STYLES
========================================================= */

function addATSPreviewStyles() {

    if (
        document.getElementById(
            "ats-preview-styles"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "ats-preview-styles";


    style.textContent = `

        .ats-document {
            width: 100%;
            max-width: 820px;
            margin: 0 auto;
            padding: 42px;
            background: #ffffff;
            color: #111111;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.45;
            font-size: 13px;
            box-sizing: border-box;
        }


        .ats-document-header {
            text-align: center;
            margin-bottom: 22px;
        }


        .ats-document-header h1 {
            margin: 0;
            font-size: 30px;
            line-height: 1.15;
            font-weight: 700;
            color: #111111;
        }


        .ats-job-title {
            margin-top: 6px;
            font-size: 15px;
            font-weight: 600;
            color: #333333;
        }


        .ats-contact-line {
            margin-top: 7px;
            font-size: 11px;
            color: #444444;
            word-break: break-word;
        }


        .ats-section {
            margin-top: 20px;
        }


        .ats-section h2 {
            margin: 0 0 9px;
            padding-bottom: 4px;
            border-bottom: 1px solid #222222;
            font-size: 13px;
            letter-spacing: 0.7px;
            font-weight: 700;
            color: #111111;
        }


        .ats-section p {
            margin: 0;
            color: #222222;
        }


        .ats-entry {
            margin-bottom: 15px;
        }


        .ats-entry:last-child {
            margin-bottom: 0;
        }


        .ats-entry-heading {
            display: flex;
            justify-content: space-between;
            gap: 18px;
            font-size: 13px;
            color: #111111;
        }


        .ats-entry-heading strong {
            font-weight: 700;
        }


        .ats-entry-heading span {
            white-space: nowrap;
            font-size: 11px;
            color: #444444;
        }


        .ats-entry-subtitle {
            margin-top: 2px;
            font-size: 11.5px;
            font-weight: 600;
            color: #333333;
        }


        .ats-entry-description {
            margin-top: 5px;
        }


        .ats-bullets {
            margin: 4px 0 0 18px;
            padding: 0;
        }


        .ats-bullets li {
            margin-bottom: 4px;
            color: #222222;
        }


        .ats-project-link {
            margin-top: 4px;
            font-size: 10.5px;
            color: #444444;
            word-break: break-all;
        }


        @media print {

            body * {
                visibility: hidden !important;
            }


            #resumePreview,
            #resumePreview * {
                visibility: visible !important;
            }


            #resumePreview {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 0;
                background: white !important;
            }


            .ats-document {
                max-width: none;
                width: 100%;
                min-height: auto;
                padding: 35px 45px;
                box-shadow: none !important;
            }

        }

    `;


    document.head.appendChild(
        style
    );

}


/* =========================================================
   GENERATE ATS RESUME
========================================================= */

async function generateATSResume() {

    const button =
        $("#generateResumeBtn");


    if (!button) return;


    const data =
        collectATSResume();


    if (
        !data.personal.fullName
    ) {

        showToast(
            "Please enter your full name first."
        );


        $("#resumeFullName")
            ?.focus();


        return;

    }


    button.disabled =
        true;


    const originalText =
        button.innerHTML;


    button.innerHTML =
        "🤖 AI is optimizing...";


    const result =
        $("#builderResult");


    if (result) {

        result.innerHTML = `

            <div class="builder-ai-loading">

                <div class="spinner"></div>

                <strong>
                    CareerPilot AI is optimizing your resume...
                </strong>

                <span>
                    Improving ATS keywords and professional wording.
                </span>

            </div>

        `;

    }


    try {
console.log(
    "🔍 ATS API URL:",
    `${API_BASE}/api/resume/generate`
);

console.log(
    "🔍 ATS Resume Data:",
    data
);
        const response =
            await fetch(
                `${API_BASE}/api/resume/generate`,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            resume:
                                data,

                            options: {

                                improveSummary:
                                    $("#aiImproveSummary")
                                        ?.checked ??
                                    true,

                                optimizeSkills:
                                    $("#aiOptimizeSkills")
                                        ?.checked ??
                                    true,

                                improveExperience:
                                    $("#aiImproveExperience")
                                        ?.checked ??
                                    true,

                                atsOptimize:
                                    $("#aiATSOptimize")
                                        ?.checked ??
                                    true

                            }

                        })

                }
            );


        const rawText =
            await response.text();


        let responseData;


        try {

            responseData =
                JSON.parse(
                    rawText
                );

        } catch {

            throw new Error(
                "The backend returned an invalid response."
            );

        }


        if (!response.ok) {

            throw new Error(
                responseData.error ||
                "ATS resume generation failed."
            );

        }


        const generated =
            responseData.resume ||
            responseData.result ||
            responseData.analysis ||
            responseData.data;


        if (
            !generated ||
            typeof generated !==
            "object"
        ) {

            throw new Error(
                "The AI returned an invalid resume."
            );

        }


        applyGeneratedResume(
            generated
        );


        if (result) {

            result.innerHTML = `

                <div class="builder-success">

                    <div class="builder-success-icon">
                        ✓
                    </div>

                    <div>

                        <strong>
                            Resume optimized successfully
                        </strong>

                        <span>
                            Your ATS-friendly resume has been updated in the live preview.
                        </span>

                    </div>

                </div>

            `;

        }


        showToast(
            "ATS resume generated successfully!"
        );


    } catch (error) {

        console.error(
            "ATS Resume Builder error:",
            error
        );


        /*
         * IMPORTANT:
         *
         * If the backend ATS endpoint has not been
         * added yet, we do NOT destroy the live preview.
         *
         * We keep the resume visible and tell the user
         * that the backend endpoint needs to be connected.
         */

        renderATSPreview();


        if (result) {

            result.innerHTML = `

                <div class="builder-error">

                    <strong>
                        AI optimization could not be completed
                    </strong>

                    <span>
                        ${escapeHTML(
                            error.message
                        )}
                    </span>

                    <small>
                        Your resume data is safe and the live ATS preview is still available.
                    </small>

                </div>

            `;

        }


        showToast(
            "AI optimization could not be completed."
        );

    } finally {

        button.disabled =
            false;


        button.innerHTML =
            originalText;

    }

}


/* =========================================================
   APPLY AI GENERATED RESUME
========================================================= */

function applyGeneratedResume(
    generated
) {

    const personal =
        generated.personal ||
        generated.personalInfo ||
        {};


    const fieldMap = {

        resumeFullName:
            personal.fullName ||
            generated.fullName,

        resumeJobTitle:
            personal.jobTitle ||
            generated.jobTitle,

        resumeEmail:
            personal.email ||
            generated.email,

        resumePhone:
            personal.phone ||
            generated.phone,

        resumeLocation:
            personal.location ||
            generated.location,

        resumeLinkedIn:
            personal.linkedin ||
            personal.linkedIn ||
            generated.linkedin,

        resumePortfolio:
            personal.portfolio ||
            personal.github ||
            generated.portfolio,

        resumeSummary:
            generated.summary ||
            generated.professionalSummary,

        resumeCertifications:
            Array.isArray(
                generated.certifications
            )
                ? generated.certifications.join(
                    "\n"
                )
                : generated.certifications

    };


    Object.entries(
        fieldMap
    )
        .forEach(
            ([id, value]) => {

                const field =
                    document.getElementById(
                        id
                    );


                if (
                    field &&
                    value !== undefined &&
                    value !== null
                ) {

                    field.value =
                        value;

                }

            }
        );


    const skills =
        generated.skills;


    if (skills) {

        const skillsField =
            $("#resumeSkills");


        if (skillsField) {

            skillsField.value =
                Array.isArray(skills)
                    ? skills.join(", ")
                    : skills;

        }

    }


    if (
        Array.isArray(
            generated.experience
        )
    ) {

        const list =
            $("#experienceList");


        if (list) {

            list.innerHTML =
                "";


            generated.experience
                .forEach(item => {

                    list.appendChild(
                        createExperienceItem({

                            title:
                                item.title ||
                                item.jobTitle ||
                                "",

                            company:
                                item.company ||
                                "",

                            start:
                                item.start ||
                                item.startDate ||
                                "",

                            end:
                                item.end ||
                                item.endDate ||
                                "",

                            description:
                                item.description ||
                                item.responsibilities ||
                                ""

                        })
                    );

                });

        }

    }


    if (
        Array.isArray(
            generated.education
        )
    ) {

        const list =
            $("#educationList");


        if (list) {

            list.innerHTML =
                "";


            generated.education
                .forEach(item => {

                    list.appendChild(
                        createEducationItem({

                            degree:
                                item.degree ||
                                "",

                            institution:
                                item.institution ||
                                item.school ||
                                "",

                            start:
                                item.start ||
                                item.startYear ||
                                "",

                            end:
                                item.end ||
                                item.endYear ||
                                "",

                            details:
                                item.details ||
                                ""

                        })
                    );

                });

        }

    }


    if (
        Array.isArray(
            generated.projects
        )
    ) {

        const list =
            $("#projectsList");


        if (list) {

            list.innerHTML =
                "";


            generated.projects
                .forEach(item => {

                    list.appendChild(
                        createProjectItem({

                            name:
                                item.name ||
                                item.projectName ||
                                "",

                            technologies:
                                item.technologies ||
                                item.techStack ||
                                "",

                            link:
                                item.link ||
                                item.url ||
                                "",

                            description:
                                item.description ||
                                ""

                        })
                    );

                });

        }

    }


    setupBuilderLiveListeners();

    updateATSResume();

}


/* =========================================================
   PRINT ATS RESUME
========================================================= */

function printATSResume() {

    collectATSResume();

    renderATSPreview();


    const preview =
        $("#resumePreview");


    if (!preview) {

        showToast(
            "Resume preview is not available."
        );

        return;

    }


    window.print();

}


/* =========================================================
   CLEAR ATS RESUME
========================================================= */

function clearATSResume() {

    const confirmed =
        window.confirm(
            "Are you sure you want to clear your ATS resume?"
        );


    if (!confirmed)
        return;


    const ids = [

        "resumeFullName",

        "resumeJobTitle",

        "resumeEmail",

        "resumePhone",

        "resumeLocation",

        "resumeLinkedIn",

        "resumePortfolio",

        "resumeSummary",

        "resumeSkills",

        "resumeCertifications"

    ];


    ids.forEach(id => {

        const field =
            document.getElementById(
                id
            );


        if (field) {

            field.value =
                "";

        }

    });


    const experienceList =
        $("#experienceList");


    const educationList =
        $("#educationList");


    const projectsList =
        $("#projectsList");


    if (experienceList) {

        experienceList.innerHTML =
            "";


        experienceList.appendChild(
            createExperienceItem()
        );

    }


    if (educationList) {

        educationList.innerHTML =
            "";


        educationList.appendChild(
            createEducationItem()
        );

    }


    if (projectsList) {

        projectsList.innerHTML =
            "";


        projectsList.appendChild(
            createProjectItem()
        );

    }


    localStorage.removeItem(
        ATS_RESUME_KEY
    );


    collectATSResume();

    renderATSPreview();

    setupBuilderLiveListeners();


    showToast(
        "Resume cleared."
    );

}


/* =========================================================
   ATS BUILDER INITIALIZATION
========================================================= */

function setupATSResumeBuilder() {

    if (!$("#resumeBuilder"))
        return;


    setupRepeatableBuilders();


    setupBuilderLiveListeners();


    $("#generateResumeBtn")
        ?.addEventListener(
            "click",
            generateATSResume
        );


    $("#printResumeBtn")
        ?.addEventListener(
            "click",
            printATSResume
        );


    $("#clearResumeBtn")
        ?.addEventListener(
            "click",
            clearATSResume
        );


    loadATSResume();


    updateATSResume();

}


/* =========================================================
   INTERVIEW / CAREER LINK FIX
========================================================= */

function setupCareerButtons() {

    $$("[data-career-question]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    navigateTo(
                        "careerAI"
                    );


                    const input =
                        $("#chatInput");


                    if (input) {

                        input.value =
                            button.dataset.careerQuestion;

                        input.focus();

                    }

                }
            );

        });

}


/* =========================================================
   INITIALIZATION
========================================================= */

function initializeApp() {

    console.log(
        "🚀 CareerPilot AI frontend starting..."
    );


    loadDarkMode();


    /* =====================================================
       AUTH
    ===================================================== */

    $("#showSignup")
        ?.addEventListener(
            "click",
            showSignup
        );


    $("#showLogin")
        ?.addEventListener(
            "click",
            showLogin
        );


    $("#signupForm")
        ?.addEventListener(
            "submit",
            handleSignup
        );


    $("#loginForm")
        ?.addEventListener(
            "submit",
            handleLogin
        );


    $("#logoutBtn")
        ?.addEventListener(
            "click",
            logout
        );


    $("#forgotPassword")
        ?.addEventListener(
            "click",
            handleForgotPassword
        );


    $("#googleLoginBtn")
        ?.addEventListener(
            "click",
            handleGoogleLogin
        );


    /* =====================================================
       NAVIGATION
    ===================================================== */

    setupNavigation();

    setupPageLinks();

    setupInterviewButtons();

    setupCareerButtons();


    /* =====================================================
       DARK MODE
    ===================================================== */

    $("#darkModeBtn")
        ?.addEventListener(
            "click",
            toggleDarkMode
        );


    /* =====================================================
       PASSWORD
    ===================================================== */

    setupPasswordToggles();


    /* =====================================================
       CAREER AI
    ===================================================== */

    $("#sendChatBtn")
        ?.addEventListener(
            "click",
            () => sendCareerAI()
        );


    setupChatInput();

    setupSuggestions();


    /* =====================================================
       RESUME ANALYZER
    ===================================================== */

    setupResumeUpload();


    $("#analyzeResumeBtn")
        ?.addEventListener(
            "click",
            analyzeResume
        );


    /* =====================================================
       JOB MATCHER
    ===================================================== */

    setupJobMatcher();

    setupJobDescription();


    $("#matchJobBtn")
        ?.addEventListener(
            "click",
            matchJob
        );


    /* =====================================================
       ATS RESUME BUILDER
    ===================================================== */

    setupATSResumeBuilder();


    /* =====================================================
       MOBILE
    ===================================================== */

    setupMobileMenu();


    /* =====================================================
       LOGIN STATE
    ===================================================== */

    const currentUser =
        getCurrentUser();


    if (currentUser) {

        showApplication();

    } else {

        $("#authScreen")
            ?.classList
            .remove("hidden");


        $("#app")
            ?.classList
            .add("hidden");


        showLogin();

    }


    console.log(
        "✅ CareerPilot AI frontend initialized."
    );

}


/* =========================================================
   START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);