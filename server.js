import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { PDFParse } from "pdf-parse";

console.log("1. Starting server.js");

dotenv.config();

console.log("2. Environment variables loaded");

const app = express();

console.log("3. Express app created");

const PORT = process.env.PORT || 5000;

console.log("4. PORT =", PORT);


/* =========================================================
   MIDDLEWARE
========================================================= */

app.use(cors());

console.log("5. CORS configured");

app.use(express.json({ limit: "2mb" }));

console.log("6. JSON middleware configured");


/* =========================================================
   FILE UPLOAD
========================================================= */

const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        if (file.mimetype === "application/pdf") {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only PDF files are supported."
                )
            );

        }

    }

});

console.log("7. File upload configured");


/* =========================================================
   OPENROUTER AI FUNCTION
========================================================= */

async function askAI(prompt) {

    const apiKey =
        process.env.OPENROUTER_API_KEY;


    if (!apiKey) {

        throw new Error(
            "OPENROUTER_API_KEY is missing from your .env file."
        );

    }


    const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json",

                "Authorization":
                    `Bearer ${apiKey}`,

                "HTTP-Referer":
                    "http://localhost:5500",

                "X-Title":
                    "CareerPilot AI"

            },

            body: JSON.stringify({

                model: "openrouter/free",

                messages: [

                    {
                        role: "user",

                        content: prompt
                    }

                ]

            })

        }
    );


    let data;

    try {

        data =
            await response.json();

    } catch (error) {

        throw new Error(
            "OpenRouter returned an invalid response."
        );

    }


    if (!response.ok) {

        console.error(
            "OpenRouter API error:",
            data
        );


        throw new Error(

            data?.error?.message ||

            `OpenRouter request failed with status ${response.status}`

        );

    }


    if (
        !data.choices ||
        !data.choices.length
    ) {

        throw new Error(
            "OpenRouter returned no AI response."
        );

    }


    const content =
        data.choices[0]?.message?.content;


    if (
        typeof content !== "string" ||
        !content.trim()
    ) {

        throw new Error(
            "OpenRouter returned an empty AI response."
        );

    }


    return content;

}


/* =========================================================
   SAFE JSON PARSER
========================================================= */

function parseAIJson(aiText) {

    if (
        typeof aiText !== "string" ||
        !aiText.trim()
    ) {

        throw new Error(
            "AI returned an empty response."
        );

    }


    let text =
        aiText.trim();


    /* -----------------------------------------
       Remove Markdown code fences
    ----------------------------------------- */

    text =
        text.replace(
            /^```json\s*/i,
            ""
        );


    text =
        text.replace(
            /^```\s*/i,
            ""
        );


    text =
        text.replace(
            /\s*```$/i,
            ""
        );


    text =
        text.trim();


    /* -----------------------------------------
       Find JSON object
    ----------------------------------------- */

    const firstBrace =
        text.indexOf("{");


    const lastBrace =
        text.lastIndexOf("}");


    if (
        firstBrace === -1 ||
        lastBrace === -1 ||
        lastBrace <= firstBrace
    ) {

        throw new Error(
            "No JSON object was found in the AI response."
        );

    }


    text =
        text.substring(
            firstBrace,
            lastBrace + 1
        );


    /* -----------------------------------------
       Remove trailing commas
    ----------------------------------------- */

    text =
        text.replace(
            /,\s*([}\]])/g,
            "$1"
        );


    /* -----------------------------------------
       Parse JSON
    ----------------------------------------- */

    try {

        const parsed =
            JSON.parse(text);


        if (
            !parsed ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
        ) {

            throw new Error(
                "AI response is not a JSON object."
            );

        }


        return parsed;

    } catch (error) {

        console.error("");

        console.error(
            "❌ JSON parsing failed"
        );

        console.error(
            "--------------------------------------"
        );

        console.error(
            "Cleaned AI response:"
        );

        console.error(
            text
        );

        console.error(
            "--------------------------------------"
        );

        console.error(
            "Original AI response:"
        );

        console.error(
            aiText
        );

        console.error(
            "--------------------------------------"
        );


        throw new Error(
            "The AI returned invalid JSON."
        );

    }

}


/* =========================================================
   HOME / HEALTH CHECK
========================================================= */

app.get("/", (req, res) => {

    res.json({

        success: true,

        message:
            "CareerPilot AI backend is running 🚀"

    });

});


/* =========================================================
   CAREER AI CHAT
========================================================= */

app.post(
    "/api/career/chat",
    async (req, res) => {

        try {

            const { message } =
                req.body;


            if (
                !message ||
                typeof message !== "string" ||
                !message.trim()
            ) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Message is required."

                });

            }


            const prompt = `

You are CareerPilot AI,
an expert career assistant.

Help users with:

- Resume improvement
- Job applications
- Career planning
- Interview preparation
- Skill development
- Professional communication
- Career changes
- LinkedIn profiles
- Job searching

Give practical, clear and personalized advice.

Do not guarantee that someone will get a job.

Keep answers useful and easy to understand.

USER MESSAGE:

${message}

`;


            const reply =
                await askAI(prompt);


            res.json({

                success: true,

                reply: reply

            });


        } catch (error) {

            console.error(
                "Career AI error:",
                error
            );


            res.status(500).json({

                success: false,

                error:
                    error.message ||
                    "Career AI request failed."

            });

        }

    }
);


/* =========================================================
   RESUME ANALYZER
========================================================= */

app.post(
    "/api/resume/analyze",
    upload.single("resume"),
    async (req, res) => {

        let parser = null;


        try {

            /* -----------------------------------------
               CHECK FILE
            ----------------------------------------- */

            if (!req.file) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Please upload a PDF resume."

                });

            }


            console.log("");

            console.log(
                "======================================"
            );

            console.log(
                `📄 Processing resume: ${req.file.originalname}`
            );


            /* -----------------------------------------
               PDF TEXT EXTRACTION
            ----------------------------------------- */

            parser =
                new PDFParse({

                    data:
                        req.file.buffer

                });


            const pdfData =
                await parser.getText();


            const resumeText =
                pdfData.text
                    .trim();


            if (!resumeText) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Could not extract text from this PDF."

                });

            }


            console.log(
                `📝 Extracted ${resumeText.length} characters`
            );


            /* -----------------------------------------
               LIMIT RESUME SIZE
            ----------------------------------------- */

            const limitedResume =
                resumeText.substring(
                    0,
                    30000
                );


            /* -----------------------------------------
               AI PROMPT
            ----------------------------------------- */

            const prompt = `

You are an expert ATS resume reviewer,
professional recruiter and career coach.

Analyze the resume below carefully.

IMPORTANT:

Return ONLY one valid JSON object.

Do not use Markdown.

Do not use code fences.

Do not write any explanation before the JSON.

Do not write any explanation after the JSON.

Use double quotes for JSON keys.

Use double quotes for string values.

Do not use trailing commas.

Use exactly this structure:

{
    "resumeScore": 0,
    "atsScore": 0,
    "summary": "",
    "strengths": [],
    "weaknesses": [],
    "missingSkills": [],
    "recommendations": [],
    "targetRoles": []
}

RULES:

1. resumeScore must be a number between 0 and 100.

2. atsScore must be a number between 0 and 100.

3. Give realistic scores.

4. Identify actual strengths from the resume.

5. Identify actual weaknesses.

6. Suggest relevant missing technical or professional skills.

7. Give practical recommendations.

8. Suggest realistic job roles based ONLY on the candidate's experience and skills.

9. Do not invent work experience.

10. Do not invent education.

11. Do not invent certifications.

12. Keep each array item concise.

13. The summary should contain 2-4 sentences.

14. All arrays must contain strings.

15. Return exactly one JSON object.

RESUME:

----------------------------------------

${limitedResume}

----------------------------------------

Return ONLY the JSON object.

`;


            /* -----------------------------------------
               SEND TO OPENROUTER
            ----------------------------------------- */

            console.log(
                "🤖 Sending resume to OpenRouter..."
            );


            const aiText =
                await askAI(prompt);


            console.log(
                "✅ AI response received"
            );


            console.log(
                `📦 AI response length: ${aiText.length} characters`
            );


            console.log(
                "📦 AI response:"
            );

            console.log(
                JSON.stringify(aiText)
            );


            /* -----------------------------------------
               PARSE AI JSON
            ----------------------------------------- */

            let analysis;


            try {

                analysis =
                    parseAIJson(aiText);

            } catch (jsonError) {

                console.error(
                    "❌ Resume analysis JSON error:",
                    jsonError.message
                );


                return res.status(500).json({

                    success: false,

                    error:
                        "The AI returned an invalid resume analysis. Please try again."

                });

            }


            console.log(
                "✅ JSON parsed successfully"
            );


            /* -----------------------------------------
               VALIDATE SCORES
            ----------------------------------------- */

            let resumeScore =
                Number(
                    analysis.resumeScore
                );


            let atsScore =
                Number(
                    analysis.atsScore
                );


            if (
                Number.isNaN(
                    resumeScore
                )
            ) {

                resumeScore = 0;

            }


            if (
                Number.isNaN(
                    atsScore
                )
            ) {

                atsScore = 0;

            }


            resumeScore =
                Math.max(
                    0,
                    Math.min(
                        100,
                        Math.round(
                            resumeScore
                        )
                    )
                );


            atsScore =
                Math.max(
                    0,
                    Math.min(
                        100,
                        Math.round(
                            atsScore
                        )
                    )
                );


            /* -----------------------------------------
               VALIDATE ARRAYS
            ----------------------------------------- */

            const strengths =
                Array.isArray(
                    analysis.strengths
                )
                    ? analysis.strengths
                    : [];


            const weaknesses =
                Array.isArray(
                    analysis.weaknesses
                )
                    ? analysis.weaknesses
                    : [];


            const missingSkills =
                Array.isArray(
                    analysis.missingSkills
                )
                    ? analysis.missingSkills
                    : [];


            const recommendations =
                Array.isArray(
                    analysis.recommendations
                )
                    ? analysis.recommendations
                    : [];


            const targetRoles =
                Array.isArray(
                    analysis.targetRoles
                )
                    ? analysis.targetRoles
                    : [];


            /* -----------------------------------------
               FINAL ANALYSIS
            ----------------------------------------- */

            const finalAnalysis = {

                resumeScore,

                atsScore,

                summary:
                    String(
                        analysis.summary || ""
                    ),

                strengths,

                weaknesses,

                missingSkills,

                recommendations,

                targetRoles

            };


            res.json({

                success: true,

                analysis:
                    finalAnalysis

            });


        } catch (error) {

            console.error(
                "❌ Resume analyzer error:",
                error
            );


            res.status(500).json({

                success: false,

                error:
                    error.message ||
                    "Resume analysis failed."

            });

        } finally {

            if (parser) {

                try {

                    await parser.destroy();

                } catch {

                    /* Ignore parser cleanup errors */

                }

            }

        }

    }
);


/* =========================================================
   ATS RESUME GENERATOR
========================================================= */

app.post(
    "/api/resume/generate",
    async (req, res) => {

        try {

            console.log("");

            console.log(
                "======================================"
            );

            console.log(
                "📄 ATS Resume Generation Request"
            );


            /* -----------------------------------------
               GET REQUEST DATA
            ----------------------------------------- */

            const {
                resume,
                options = {}
            } = req.body;


            if (
                !resume ||
                typeof resume !== "object"
            ) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Resume data is required."

                });

            }


            /* -----------------------------------------
               NORMALIZE RESUME DATA
            ----------------------------------------- */

            const personal =
                resume.personal &&
                typeof resume.personal === "object"

                    ? resume.personal

                    : {};


            const summary =
                typeof resume.summary === "string"

                    ? resume.summary.trim()

                    : "";


            const skills =
                Array.isArray(
                    resume.skills
                )

                    ? resume.skills

                    : [];


            const experience =
                Array.isArray(
                    resume.experience
                )

                    ? resume.experience

                    : [];


            const education =
                Array.isArray(
                    resume.education
                )

                    ? resume.education

                    : [];


            const projects =
                Array.isArray(
                    resume.projects
                )

                    ? resume.projects

                    : [];


            const certifications =
                typeof resume.certifications === "string"

                    ? resume.certifications

                    : Array.isArray(
                        resume.certifications
                    )

                        ? resume.certifications.join(
                            "\n"
                        )

                        : "";


            /* -----------------------------------------
               VALIDATE NAME
            ----------------------------------------- */

            if (
                !personal.fullName ||
                !String(
                    personal.fullName
                ).trim()
            ) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Full name is required."

                });

            }


            console.log(
                `👤 Generating ATS resume for: ${personal.fullName}`
            );


            /* -----------------------------------------
               OPTIONS
            ----------------------------------------- */

            const improveSummary =
                options.improveSummary !== false;


            const optimizeSkills =
                options.optimizeSkills !== false;


            const improveExperience =
                options.improveExperience !== false;


            const atsOptimize =
                options.atsOptimize !== false;


            /* -----------------------------------------
               PREPARE DATA FOR AI
            ----------------------------------------- */

            const resumeData = {

                personal: {

                    fullName:
                        String(
                            personal.fullName || ""
                        ),

                    jobTitle:
                        String(
                            personal.jobTitle || ""
                        ),

                    email:
                        String(
                            personal.email || ""
                        ),

                    phone:
                        String(
                            personal.phone || ""
                        ),

                    location:
                        String(
                            personal.location || ""
                        ),

                    linkedin:
                        String(
                            personal.linkedin || ""
                        ),

                    portfolio:
                        String(
                            personal.portfolio || ""
                        )

                },

                summary,

                skills,

                experience,

                education,

                projects,

                certifications

            };


            /* -----------------------------------------
               AI PROMPT
            ----------------------------------------- */

            const prompt = `

You are an expert resume writer,
professional recruiter and ATS optimization specialist.

Your task is to improve the candidate's resume
while NEVER inventing information.

IMPORTANT RULES:

1. Return ONLY one valid JSON object.

2. Do NOT use Markdown.

3. Do NOT use code fences.

4. Do NOT write explanations outside the JSON.

5. Use double quotes for JSON keys.

6. Use double quotes for string values.

7. Do not use trailing commas.

8. Preserve the candidate's real information.

9. Never invent:
   - jobs
   - companies
   - degrees
   - certifications
   - technologies
   - achievements
   - dates
   - metrics

10. You may improve wording and grammar.

11. You may make descriptions more professional.

12. You may reorganize information for ATS compatibility.

13. Keep the resume concise and professional.

14. Use standard ATS-friendly section structure.

15. Use strong action verbs where appropriate.

16. Do not add fake keywords simply to improve ATS score.

17. Skills must remain relevant to the candidate.

18. Experience must remain factually consistent.

19. Education must remain factually consistent.

20. Projects must remain factually consistent.

OPTIMIZATION OPTIONS:

Improve Summary:
${improveSummary}

Optimize Skills:
${optimizeSkills}

Improve Experience:
${improveExperience}

ATS Optimize:
${atsOptimize}

RETURN EXACTLY THIS STRUCTURE:

{
    "personal": {
        "fullName": "",
        "jobTitle": "",
        "email": "",
        "phone": "",
        "location": "",
        "linkedin": "",
        "portfolio": ""
    },
    "summary": "",
    "skills": [],
    "experience": [
        {
            "title": "",
            "company": "",
            "start": "",
            "end": "",
            "description": ""
        }
    ],
    "education": [
        {
            "degree": "",
            "institution": "",
            "start": "",
            "end": "",
            "details": ""
        }
    ],
    "projects": [
        {
            "name": "",
            "technologies": "",
            "link": "",
            "description": ""
        }
    ],
    "certifications": []
}

CANDIDATE RESUME DATA:

----------------------------------------

${JSON.stringify(
    resumeData,
    null,
    2
)}

----------------------------------------

Return ONLY the JSON object.

`;


            /* -----------------------------------------
               SEND TO AI
            ----------------------------------------- */

            console.log(
                "🤖 Sending ATS resume to OpenRouter..."
            );


            const aiText =
                await askAI(prompt);


            console.log(
                "✅ ATS AI response received"
            );


            console.log(
                `📦 AI response length: ${aiText.length} characters`
            );


            /* -----------------------------------------
               PARSE RESPONSE
            ----------------------------------------- */

            let generatedResume;


            try {

                generatedResume =
                    parseAIJson(aiText);

            } catch (jsonError) {

                console.error(
                    "❌ ATS resume JSON error:",
                    jsonError.message
                );


                return res.status(500).json({

                    success: false,

                    error:
                        "The AI returned an invalid resume. Please try again."

                });

            }


            /* -----------------------------------------
               SAFETY NORMALIZATION
            ----------------------------------------- */

            const generatedPersonal =
                generatedResume.personal &&
                typeof generatedResume.personal === "object"

                    ? generatedResume.personal

                    : {};


            const finalResume = {

                personal: {

                    fullName:
                        generatedPersonal.fullName ||
                        personal.fullName ||
                        "",

                    jobTitle:
                        generatedPersonal.jobTitle ||
                        personal.jobTitle ||
                        "",

                    email:
                        generatedPersonal.email ||
                        personal.email ||
                        "",

                    phone:
                        generatedPersonal.phone ||
                        personal.phone ||
                        "",

                    location:
                        generatedPersonal.location ||
                        personal.location ||
                        "",

                    linkedin:
                        generatedPersonal.linkedin ||
                        personal.linkedin ||
                        "",

                    portfolio:
                        generatedPersonal.portfolio ||
                        personal.portfolio ||
                        ""

                },

                summary:
                    typeof generatedResume.summary === "string"

                        ? generatedResume.summary

                        : summary,


                skills:
                    Array.isArray(
                        generatedResume.skills
                    )

                        ? generatedResume.skills

                        : skills,


                experience:
                    Array.isArray(
                        generatedResume.experience
                    )

                        ? generatedResume.experience

                        : experience,


                education:
                    Array.isArray(
                        generatedResume.education
                    )

                        ? generatedResume.education

                        : education,


                projects:
                    Array.isArray(
                        generatedResume.projects
                    )

                        ? generatedResume.projects

                        : projects,


                certifications:
                    Array.isArray(
                        generatedResume.certifications
                    )

                        ? generatedResume.certifications

                        : certifications

            };


            /* -----------------------------------------
               LOG SUCCESS
            ----------------------------------------- */

            console.log(
                "✅ ATS resume generated successfully"
            );


            /* -----------------------------------------
               SEND RESPONSE
            ----------------------------------------- */

            res.json({

                success: true,

                resume:
                    finalResume

            });


        } catch (error) {

            console.error("");

            console.error(
                "❌ ATS Resume Generator error:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                error:
                    error.message ||
                    "ATS resume generation failed."

            });

        }

    }
);


/* =========================================================
   ERROR HANDLER
========================================================= */

app.use(
    (error, req, res, next) => {

        console.error(
            "❌ Server error:",
            error
        );


        if (
            error instanceof multer.MulterError
        ) {

            return res.status(400).json({

                success: false,

                error:
                    error.message

            });

        }


        if (
            error &&
            error.message ===
            "Only PDF files are supported."
        ) {

            return res.status(400).json({

                success: false,

                error:
                    error.message

            });

        }


        res.status(500).json({

            success: false,

            error:
                error?.message ||
                "Internal server error."

        });

    }
);


/* =========================================================
   START SERVER
========================================================= */

app.listen(
    PORT,
    () => {

        console.log("");

        console.log(
            "======================================"
        );

        console.log(
            "🚀 CareerPilot AI Backend"
        );

        console.log(
            `🌐 http://localhost:${PORT}`
        );

        console.log(
            "🤖 AI Provider: OpenRouter"
        );

        console.log(
            "📄 Resume Analyzer: /api/resume/analyze"
        );

        console.log(
            "✨ ATS Resume Generator: /api/resume/generate"
        );

        console.log(
            "💬 Career AI: /api/career/chat"
        );

        console.log(
            "======================================"
        );

    }
);