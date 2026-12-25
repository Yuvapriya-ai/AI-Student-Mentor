
/* =========================================================
   AI STUDENT MENTOR — DOCUMENTATION ASSISTANT
   documentation.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = (id) => document.getElementById(id);

    /* =====================================================
       HTML ELEMENTS
    ===================================================== */

    const documentType = $("documentType");
    const projectInput = $("projectInput");
    const writingStyle = $("writingStyle");
    const documentLength = $("documentLength");

    const generateBtn = $("generateBtn");
    const characterCount = $("characterCount");
    const generationStatus = $("generationStatus");

    const emptyState = $("emptyState");
    const generatedDocument = $("generatedDocument");
    const generatedTitle = $("generatedTitle");
    const generatedContent = $("generatedContent");

    const wordCount = $("wordCount");
    const sectionCount = $("sectionCount");
    const figureCount = $("figureCount");

    const documentFigures = $("documentFigures");
    const uploadedImagesList = $("uploadedImagesList");

    const copyBtn = $("copyBtn");
    const downloadBtn = $("downloadBtn");
    const tipButton = $("tipButton");

    const documentationProjectSelect =
        $("documentationProjectSelect");
    const documentationProjectTitle =
        $("documentationProjectTitle");
    const documentationProjectDescription =
        $("documentationProjectDescription");

    const diagramType = $("diagramType");
    const diagramDescription = $("diagramDescription");
    const diagramCaption = $("diagramCaption");
    const generateDiagramBtn = $("generateDiagramBtn");
    const diagramStatus = $("diagramStatus");

    const imageUpload = $("imageUpload");
    const imageUploadStatus = $("imageUploadStatus");

    const notificationBtn = $("notificationBtn");
    const notificationPopup = $("notificationPopup");
    const closeNotificationBtn = $("closeNotificationBtn");

    const MAIN_DOCUMENTATION_PROJECT = {
        type: "main",
        id: null,
        title: "AI Student Mentor",
        description:
            "An AI-powered learning and project guidance system for BCA students.",
        info: `Project Title: AI Student Mentor: An Intelligent Learning and Project Guidance System

Project Domain: AI-powered educational web application.

Purpose: Help BCA students with learning, project development, documentation, progress tracking, project idea evaluation and viva preparation.

Technology Stack:
- Frontend: HTML, CSS and JavaScript
- Backend: Python with Flask
- Database: MySQL
- AI integration: Gemini API
- SDLC methodology: Waterfall

Eight Core Modules:
1. Student Profile Management
2. Learning Roadmap
3. AI Project Mentor
4. Documentation Assistant
5. Project Viva Assistant
6. AI Study Assistant
7. Project Progress Tracker
8. AI Project Idea Evaluator`
    };

    let documentationSavedProjects = [];
    let selectedDocumentationProject = MAIN_DOCUMENTATION_PROJECT;

    let currentDocument = null;
    let figures = [];
    let nextFigureId = 1;

    /* =====================================================
       GENERAL HELPERS
    ===================================================== */

    function getValue(id, fallback = "") {
        const element = $(id);
        return element ? element.value : fallback;
    }

    function getNumber(id, fallback) {
        const value = Number(getValue(id, fallback));
        return Number.isFinite(value) ? value : fallback;
    }

    function setStatus(element, message, type = "") {
        if (!element) return;

        element.textContent = message;
        element.classList.remove("success", "error", "warning");

        if (type) element.classList.add(type);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function escapeXML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&apos;"
        })[character]);
    }

    function getInitial(name) {
        return name?.trim()?.charAt(0)?.toUpperCase() || "S";
    }

    function safeFilename(value) {
        return String(value || "AI_Student_Mentor_Document")
            .replace(/[\\/:*?"<>|]+/g, "")
            .trim()
            .replace(/\s+/g, "_")
            .slice(0, 100) || "AI_Student_Mentor_Document";
    }

    /* =====================================================
       STUDENT PROFILE
    ===================================================== */

    async function loadStudentProfile() {
        try {
            const response = await fetch("/api/profile");
            const data = await response.json();

            if (!response.ok || !data.success || !data.profile) {
                return;
            }

            const name = data.profile.name?.trim() || "Student";
            const initial = getInitial(name);
            const course = String(data.profile.course || "").trim();

            const topAvatar = document.querySelector(".top-avatar");
            const topName = document.querySelector(".top-profile strong");
            const topCourse = document.querySelector(".top-profile span");
            const sideAvatar = document.querySelector(".user-avatar");
            const sideName = document.querySelector(".user-details strong");

            if (topAvatar) topAvatar.textContent = initial;
            if (topName) topName.textContent = name;

            if (topCourse) {
                topCourse.textContent = course
                    ? `${course} Student`
                    : "Student";
            }

            if (sideAvatar) sideAvatar.textContent = initial;
            if (sideName) sideName.textContent = name;

        } catch (error) {
            console.error("Documentation profile loading error:", error);
        }
    }

    /* =====================================================
       CHARACTER COUNTER — FIXED
    ===================================================== */

    function updateCharacterCount() {
        if (!characterCount || !projectInput) return;

        characterCount.textContent =
            `${projectInput.value.length} characters`;
    }

    projectInput?.addEventListener("input", updateCharacterCount);

    /* =====================================================
       DOCUMENTATION PROJECT SELECTOR
    ===================================================== */

    function getSavedIdeaDescription(idea) {
        if (!idea || typeof idea !== "object") return "";

        let evaluation =
            idea.evaluation_result ?? idea.evaluation_data;

        if (typeof evaluation === "string") {
            try {
                evaluation = JSON.parse(evaluation);
            } catch (_) {
                evaluation = null;
            }
        }

        const candidates = [
            idea.idea_description,
            idea.description,
            idea.project_description,
            idea.projectDescription,
            idea.ideaDescription,
            idea.idea,
            evaluation?.idea_description,
            evaluation?.description,
            evaluation?.project_description,
            evaluation?.ideaDescription,
            evaluation?.projectDescription,
            evaluation?.idea,
            evaluation?.project_idea
        ];

        for (const value of candidates) {
            if (typeof value === "string" && value.trim()) {
                return value.trim();
            }
        }

        return "";
    }

    function updateDocumentationProjectBanner(project) {
        if (documentationProjectTitle) {
            documentationProjectTitle.textContent = project.title;
        }

        if (documentationProjectDescription) {
            documentationProjectDescription.textContent =
                project.description ||
                "Enter the selected project's details to generate documentation.";
        }
    }

    function selectDocumentationProject(project) {
        selectedDocumentationProject = project;

        updateDocumentationProjectBanner(project);

        if (projectInput) {
            projectInput.value = project.info || "";
            updateCharacterCount();
        }
    }

    async function loadDocumentationProjects() {
        if (!documentationProjectSelect) return;

        try {
            const response = await fetch("/api/project-ideas");
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || "Could not load saved project ideas."
                );
            }

            documentationSavedProjects = (
                Array.isArray(data.ideas) ? data.ideas : []
            )
                .filter((idea) => idea && idea.id != null)
                .map((idea) => ({
                    id: idea.id,
                    title: String(
                        idea.title || "Untitled Project"
                    ).trim(),
                    description: getSavedIdeaDescription(idea)
                }));

            documentationProjectSelect.replaceChildren();

            const mainOption = document.createElement("option");
            mainOption.value = "main";
            mainOption.textContent =
                "AI Student Mentor — Main Project";
            documentationProjectSelect.appendChild(mainOption);

            documentationSavedProjects.forEach((project) => {
                const option = document.createElement("option");
                option.value = `idea:${project.id}`;
                option.textContent = project.title;
                documentationProjectSelect.appendChild(option);
            });

            documentationProjectSelect.value = "main";
            selectDocumentationProject(MAIN_DOCUMENTATION_PROJECT);

            console.log(
                "Documentation saved projects loaded:",
                documentationSavedProjects.length
            );

        } catch (error) {
            console.error("Documentation project loading error:", error);

            setStatus(
                generationStatus,
                "Saved projects could not be loaded. You can still use the main project.",
                "warning"
            );

            documentationProjectSelect.replaceChildren();

            const option = document.createElement("option");
            option.value = "main";
            option.textContent =
                "AI Student Mentor — Main Project";
            documentationProjectSelect.appendChild(option);

            documentationProjectSelect.value = "main";
            selectDocumentationProject(MAIN_DOCUMENTATION_PROJECT);
        }
    }

    documentationProjectSelect?.addEventListener("change", () => {
        const value = documentationProjectSelect.value;

        if (value === "main") {
            selectDocumentationProject(MAIN_DOCUMENTATION_PROJECT);
            return;
        }

        if (value.startsWith("idea:")) {
            const id = value.slice(5);

            const idea = documentationSavedProjects.find(
                (project) => String(project.id) === id
            );

            if (!idea) return;

            const description = idea.description ||
                "No saved description was found. Please enter the project details.";

            selectDocumentationProject({
                type: "saved",
                id: idea.id,
                title: idea.title,
                description,
                info:
                    `Project Title: ${idea.title}\n\n` +
                    `Project Description:\n${description}`
            });
        }
    });

    /* =====================================================
       QUICK TEMPLATES
    ===================================================== */

    const templateData = {
        synopsis: {
            type: "synopsis",
            text:
                "AI Student Mentor is an intelligent academic support " +
                "system designed to help students manage their learning " +
                "and project development journey. The system combines " +
                "multiple AI-powered features into a single platform."
        },

        methodology: {
            type: "methodology",
            text:
                "The system follows a modular architecture. The frontend " +
                "provides an interactive interface, while the Flask backend " +
                "manages application logic and communication with MySQL " +
                "and AI services."
        },

        modules: {
            type: "modules",
            text:
                "The project consists of Student Profile Management, " +
                "Learning Roadmap, AI Project Mentor, Documentation " +
                "Assistant, Project Viva Assistant, AI Study Assistant, " +
                "Project Progress Tracker and AI Project Idea Evaluator."
        },

        future: {
            type: "future",
            text:
                "Future enhancements can include improved personalization, " +
                "additional AI capabilities, analytics dashboards, stronger " +
                "project recommendations and integration with additional " +
                "academic resources."
        }
    };

    document.querySelectorAll(".template-card").forEach((card) => {
        card.addEventListener("click", () => {
            const template = templateData[card.dataset.template];

            if (!template || !projectInput || !documentType) return;

            documentType.value = template.type;
            projectInput.value = template.text;

            updateCharacterCount();
            projectInput.focus();

            projectInput.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });
    });

    /* =====================================================
       FORMATTING SETTINGS
    ===================================================== */

    function getFormattingSettings() {
        return {
            output_format: getValue("outputFormat", "docx"),
            font_family: getValue("fontFamily", "Times New Roman"),

            body_font_size: getNumber("bodyFontSize", 12),
            heading_font_size: getNumber("headingFontSize", 14),
            title_font_size: getNumber("titleFontSize", 18),

            page_size: getValue("pageSize", "A4"),
            orientation: getValue("pageOrientation", "portrait"),

            margin_top: getNumber("marginTop", 1),
            margin_bottom: getNumber("marginBottom", 1),
            margin_left: getNumber("marginLeft", 1),
            margin_right: getNumber("marginRight", 1),

            alignment: getValue("textAlignment", "justify"),
            line_spacing: getNumber("lineSpacing", 1.5),
            paragraph_spacing: getNumber("paragraphSpacing", 6),

            page_border: getValue("pageBorder", "none"),
            border_width: getNumber("borderWidth", 1),

            page_number_position:
                getValue("pageNumberPosition", "bottom-center"),

            page_number_start: getNumber("pageNumberStart", 1),

            college_requirements:
                getValue("collegeRequirements", "").trim()
        };
    }

    function validateFormatting(settings) {
        const margins = [
            settings.margin_top,
            settings.margin_bottom,
            settings.margin_left,
            settings.margin_right
        ];

        if (
            margins.some((value) =>
                !Number.isFinite(value) || value < 0 || value > 3
            )
        ) {
            alert("Please enter margins between 0 and 3 inches.");
            return false;
        }

        if (
            !Number.isInteger(settings.page_number_start) ||
            settings.page_number_start < 1 ||
            settings.page_number_start > 999
        ) {
            alert("Page numbering must start from 1 to 999.");
            return false;
        }

        if (
            settings.body_font_size < 6 ||
            settings.body_font_size > 30 ||
            settings.heading_font_size < 8 ||
            settings.heading_font_size > 40 ||
            settings.title_font_size < 10 ||
            settings.title_font_size > 50
        ) {
            alert("Please enter valid font sizes.");
            return false;
        }

        if (
            settings.line_spacing < 1 ||
            settings.line_spacing > 3
        ) {
            alert("Line spacing must be between 1 and 3.");
            return false;
        }

        if (
            settings.paragraph_spacing < 0 ||
            settings.paragraph_spacing > 50
        ) {
            alert("Paragraph spacing must be between 0 and 50.");
            return false;
        }

        if (
            !Number.isFinite(settings.border_width) ||
            settings.border_width < 0.25 ||
            settings.border_width > 5
        ) {
            alert("Border width must be between 0.25 and 5.");
            return false;
        }

        return true;
    }

    /* =====================================================
       MARKDOWN TO SAFE HTML
    ===================================================== */

    function markdownToHTML(markdown) {
        const lines = String(markdown || "")
            .replace(/\r/g, "")
            .split("\n");

        const result = [];
        let inList = false;
        let inOrderedList = false;

        function closeList() {
            if (!inList) return;

            result.push(inOrderedList ? "</ol>" : "</ul>");
            inList = false;
            inOrderedList = false;
        }

        function inlineFormatting(text) {
            return escapeHTML(text)
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\*(.+?)\*/g, "<em>$1</em>")
                .replace(/`([^`]+)`/g, "<code>$1</code>");
        }

        for (const rawLine of lines) {
            const line = rawLine.trim();

            if (!line) {
                closeList();
                continue;
            }

            if (/^###\s+/.test(line)) {
                closeList();
                result.push(
                    `<h4>${inlineFormatting(line.replace(/^###\s+/, ""))}</h4>`
                );
            } else if (/^##\s+/.test(line)) {
                closeList();
                result.push(
                    `<h3>${inlineFormatting(line.replace(/^##\s+/, ""))}</h3>`
                );
            } else if (/^#\s+/.test(line)) {
                closeList();
                result.push(
                    `<h2>${inlineFormatting(line.replace(/^#\s+/, ""))}</h2>`
                );
            } else if (/^[-*]\s+/.test(line)) {
                if (!inList || inOrderedList) {
                    closeList();
                    result.push("<ul>");
                    inList = true;
                    inOrderedList = false;
                }

                result.push(
                    `<li>${inlineFormatting(line.replace(/^[-*]\s+/, ""))}</li>`
                );
            } else if (/^\d+[.)]\s+/.test(line)) {
                if (!inList || !inOrderedList) {
                    closeList();
                    result.push("<ol>");
                    inList = true;
                    inOrderedList = true;
                }

                result.push(
                    `<li>${inlineFormatting(line.replace(/^\d+[.)]\s+/, ""))}</li>`
                );
            } else if (/^---+$/.test(line)) {
                closeList();
                result.push("<hr>");
            } else {
                closeList();
                result.push(`<p>${inlineFormatting(line)}</p>`);
            }
        }

        closeList();
        return result.join("\n");
    }

    /* =====================================================
       FIGURE PLACEMENT HELPERS
    ===================================================== */

    function countMarkdownBlocks(markdown) {
        return String(markdown || "")
            .replace(/\r/g, "")
            .split("\n")
            .filter((line) => line.trim().length > 0)
            .length;
    }

    function getContentBlocks() {
        if (!generatedContent) return [];

        return Array.from(
            generatedContent.querySelectorAll("h2, h3, h4, p, li, hr")
        );
    }

    function getPlacementIndex(figure) {
        const total = currentDocument
            ? countMarkdownBlocks(currentDocument.markdown)
            : 0;

        if (
            figure.insertAfter === undefined ||
            figure.insertAfter === null
        ) {
            return total;
        }

        const value = Number(figure.insertAfter);

        if (!Number.isInteger(value)) return total;

        return Math.max(0, Math.min(total, value));
    }

    function getFigureCaption(figure, index) {
        const number = index + 1;
        const label = figure.kind === "diagram" ? "Diagram" : "Image";

        let caption = String(figure.caption || "").trim();

        caption = caption.replace(
            /^(?:figure|diagram|image)\s*\d+\s*[:.)-]\s*/i,
            ""
        ).trim();

        return {
            number,
            label,
            text: caption || `${label} ${number}`
        };
    }

    /* =====================================================
       INSERT FIGURES INTO DOCUMENT PREVIEW
    ===================================================== */

    function renderInlineFigures() {
        if (!generatedContent) return;

        generatedContent
            .querySelectorAll(".inline-document-figure")
            .forEach((element) => element.remove());

        const blocks = getContentBlocks();

        const ordered = figures
            .map((figure, index) => ({
                figure,
                index,
                placement: getPlacementIndex(figure)
            }))
            .sort((a, b) => {
                if (a.placement !== b.placement) {
                    return b.placement - a.placement;
                }

                return b.index - a.index;
            });

        ordered.forEach(({ figure, index, placement }) => {
            const captionInfo = getFigureCaption(figure, index);

            const wrapper = document.createElement("figure");
            wrapper.className = "inline-document-figure";

            if (figure.dataUrl) {
                const image = document.createElement("img");
                image.src = figure.dataUrl;
                image.alt = captionInfo.text;
                image.style.maxWidth = "100%";
                image.style.height = "auto";
                wrapper.appendChild(image);
            }

            const caption = document.createElement("figcaption");
            caption.textContent =
                `Figure ${captionInfo.number}. ${captionInfo.text}`;

            wrapper.appendChild(caption);

            if (placement <= 0) {
                generatedContent.prepend(wrapper);
                return;
            }

            if (blocks.length && placement <= blocks.length) {
                const target = blocks[placement - 1];

                if (target?.parentElement) {
                    if (
                        target.tagName === "LI" &&
                        ["UL", "OL"].includes(target.parentElement.tagName)
                    ) {
                        target.parentElement.after(wrapper);
                    } else {
                        target.after(wrapper);
                    }

                    return;
                }
            }

            generatedContent.appendChild(wrapper);
        });
    }

    function updateFigureCount() {
        if (figureCount) {
            figureCount.textContent = String(figures.length);
        }
    }

    function addFigure(figure) {
        figure.id = nextFigureId++;

        if (figure.insertAfter === undefined) {
            figure.insertAfter = currentDocument
                ? countMarkdownBlocks(currentDocument.markdown)
                : 0;
        }

        figures.push(figure);

        renderFigures();
        renderUploadedImages();
        renderInlineFigures();
        updateFigureCount();

        return figure;
    }

   
function getDiagramSteps(description, maxLines = 12) {
    return String(description || "")
        .split(/\n|;/)
        .map(line => line.replace(/^\s*[-•*]\s*/, "").trim())
        .filter(Boolean)
        .slice(0, maxLines);
}

function createDiagramSVG(type, description) {
    const diagramType = String(type || "flowchart").toLowerCase();

const rawLines = getDiagramSteps(
    description,
    diagramType === "usecase" ||
    diagramType === "class" ||
    diagramType === "activity" ? 30 : 12
);
   
    const escapeXML = value => String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const colors = {
        background: "#ffffff",
        border: "#475569",
        text: "#172033",
        blue: "#dbeafe",
        green: "#dcfce7",
        yellow: "#fef3c7",
        purple: "#ede9fe",
        line: "#64748b"
    };

    const titles = {
        flowchart: "Flowchart",
        er: "Entity Relationship Diagram",
        architecture: "System Architecture",
        usecase: "Use Case Diagram",
        class: "Class Diagram",
        sequence: "Sequence Diagram",
        activity: "Activity Diagram"
    };

    const parts = [];
    const add = value => parts.push(value);

    function text(x, y, value, size = 13, weight = 500, anchor = "middle") {
        const words = String(value || "").split(/\s+/);
        const maxChars = 25;
        const lines = [];
        let current = "";

        words.forEach(word => {
            if ((current + " " + word).trim().length > maxChars && current) {
                lines.push(current);
                current = word;
            } else {
                current = (current + " " + word).trim();
            }
        });

        if (current) lines.push(current);

        const startY = y - ((lines.length - 1) * size * 0.6);

        add(`<text x="${x}" y="${startY}" font-family="Arial,sans-serif"
            font-size="${size}" font-weight="${weight}" text-anchor="${anchor}"
            fill="${colors.text}">`);

        lines.forEach((line, index) => {
            add(`<tspan x="${x}" dy="${index === 0 ? 0 : size * 1.25}">${escapeXML(line)}</tspan>`);
        });

        add("</text>");
    }

    function rect(x, y, w, h, label, fill = colors.blue, radius = 8) {
        add(`<rect x="${x}" y="${y}" width="${w}" height="${h}"
            rx="${radius}" fill="${fill}" stroke="${colors.border}" stroke-width="1.5"/>`);
        text(x + w / 2, y + h / 2 + 4, label);
    }

    function ellipse(x, y, rx, ry, label, fill = colors.purple) {
        add(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"
            fill="${fill}" stroke="${colors.border}" stroke-width="1.5"/>`);
        text(x, y + 4, label);
    }

    function diamond(cx, cy, w, h, label) {
        add(`<polygon points="${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}"
            fill="${colors.yellow}" stroke="${colors.border}" stroke-width="1.5"/>`);
        text(cx, cy + 4, label, 12);
    }

    function line(x1, y1, x2, y2, arrow = true, label = "") {
        add(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
            stroke="${colors.line}" stroke-width="1.6"
            ${arrow ? 'marker-end="url(#arrow)"' : ""}/>`);
        if (label) text((x1 + x2) / 2 + 18, (y1 + y2) / 2 - 5, label, 11);
    }

    function heading(width) {
    text(width / 2, 32, titles[diagramType] || "Diagram", 19, 700);
}

    function startSVG(width, height) {
        add(`<svg xmlns="http://www.w3.org/2000/svg"
            width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
        add(`<defs>
            <marker id="arrow" markerWidth="8" markerHeight="8"
                refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="${colors.line}"/>
            </marker>
        </defs>`);
        add(`<rect width="${width}" height="${height}" fill="${colors.background}"/>`);
        heading(width);
    }

    function finishSVG() {
        add("</svg>");
        return parts.join("");
    }

   
function parseArrow(lineValue) {
    const value = String(lineValue || "").trim();

    // Explicit UML association format
    const associationMatch = value.match(
        /^Association\s*:\s*(.+?)\s*-\s*(.+)$/i
    );

    if (associationMatch) {
        return [
            associationMatch[1].trim(),
            associationMatch[2].trim()
        ];
    }

    // Existing arrow formats
    const match = value.match(
        /^(.+?)\s*(?:->|→|➜)\s*(.+)$/
    );

    return match
        ? [match[1].trim(), match[2].trim()]
        : null;
}


   //FLOWCHART DIAGRAM

    // FLOWCHART
    if (diagramType === "flowchart") {
        const decisionIndex = rawLines.findIndex(value =>
            value.includes("?")
        );

        const yesLine = rawLines.find(value =>
            /^YES\s*:/i.test(value)
        );

        const noLine = rawLines.find(value =>
            /^NO\s*:/i.test(value)
        );

        const hasBranches = decisionIndex >= 0 && yesLine && noLine;

        const width = 620;
        const centerX = 310;
        const startY = 85;
        const gap = 105;

        startSVG(
            width,
            hasBranches
                ? Math.max(260, 310 + rawLines.length * 75)
                : Math.max(150, 100 + rawLines.length * 105)
        );

        function drawNode(item, x, y) {
            const value = item.trim();
            const lower = value.toLowerCase();

            if (/^(start|end|begin|stop)\b/.test(lower)) {
                ellipse(x, y, 75, 25, value, colors.green);
            } else if (value.includes("?")) {
                diamond(x, y, 175, 70, value);
            } else if (/^(input|output)\s*:/i.test(value)) {
                add(`<polygon points="${x - 85},${y - 27} ${x + 85},${y - 27} ${x + 70},${y + 27} ${x - 70},${y + 27}"
                    fill="${colors.purple}" stroke="${colors.border}" stroke-width="1.5"/>`);
                text(x, y + 4, value, 12);
            } else {
                rect(x - 100, y - 28, 200, 56, value);
            }
        }

        if (!hasBranches) {
            rawLines.forEach((value, index) => {
                const y = startY + index * gap;

                drawNode(value, centerX, y);

                if (index < rawLines.length - 1) {
                    line(centerX, y + 32, centerX, y + 72);
                }
            });

            return finishSVG();
        }

        const before = rawLines.slice(0, decisionIndex);
        const decision = rawLines[decisionIndex];

        const yesLabel = yesLine.replace(/^YES\s*:\s*/i, "");
        const noLabel = noLine.replace(/^NO\s*:\s*/i, "");

        const after = rawLines.slice(decisionIndex + 1).filter(value =>
            !/^YES\s*:/i.test(value) &&
            !/^NO\s*:/i.test(value)
        );

        // Draw steps before the decision
        before.forEach((value, index) => {
            const y = startY + index * gap;

            drawNode(value, centerX, y);

            if (index < before.length - 1) {
                line(centerX, y + 32, centerX, y + 72);
            } else {
                line(centerX, y + 32, centerX, y + 72);
            }
        });

        const decisionY = startY + before.length * gap;

        // Draw decision
        drawNode(decision, centerX, decisionY);

        // Draw YES and NO branches
        const branchY = decisionY + 145;
        const yesX = 155;
        const noX = 465;

        line(centerX - 20, decisionY + 35, yesX, branchY - 32);
        text(yesX - 12, decisionY + 75, "YES", 12, 700);

        line(centerX + 20, decisionY + 35, noX, branchY - 32);
        text(noX + 12, decisionY + 75, "NO", 12, 700);

        rect(
            yesX - 105,
            branchY - 28,
            210,
            56,
            yesLabel,
            colors.green
        );

        rect(
            noX - 105,
            branchY - 28,
            210,
            56,
            noLabel,
            colors.yellow
        );

        // Draw common steps after both branches
        if (after.length) {
            const firstAfterY = branchY + 145;

                // YES branch continues to the next process
    line(yesX, branchY + 32, centerX - 25, firstAfterY - 32);

    // NO branch loops back to employee data validation
    add(`<path
        d="M ${noX + 105} ${branchY}
           H 590
           V ${decisionY}
           H ${centerX + 87}"
        fill="none"
        stroke="${colors.line}"
        stroke-width="1.8"
        marker-end="url(#arrow)"
    />`);

            after.forEach((value, index) => {
                const y = firstAfterY + index * gap;

                drawNode(value, centerX, y);

                if (index < after.length - 1) {
                    line(centerX, y + 32, centerX, y + 72);
                }
            });
        }

        return finishSVG();
    }


   
// ACTIVITY DIAGRAM
if (diagramType === "activity") {

    const parsedItems = rawLines.map(value => {
        const raw = value.trim();

        const branchMatch = raw.match(/^(YES|NO)\s*:\s*(.+)$/i);
        const typeMatch = raw.match(
            /^(activity|decision|start|end|initial|final)\s*:\s*(.+)$/i
        );

        const label = branchMatch
            ? branchMatch[2].trim()
            : typeMatch
                ? typeMatch[2].trim()
                : raw;

        return {
            label,
            branch: branchMatch ? branchMatch[1].toUpperCase() : null,
            decision: /^decision\s*:/i.test(raw) || label.includes("?"),
            terminal: /^(start|end|initial|final)\b/i.test(raw),
            terminalType: typeMatch ? typeMatch[1].toLowerCase() : ""
        };
    });

    // Group YES/NO outcomes after each decision
    const rows = [];

    for (let i = 0; i < parsedItems.length; i++) {
        const item = parsedItems[i];

        if (item.branch) continue;

        rows.push({
            kind: "node",
            nodes: [item]
        });

        if (item.decision) {
            const branches = [];

            while (
                i + 1 < parsedItems.length &&
                parsedItems[i + 1].branch
            ) {
                branches.push(parsedItems[++i]);
            }

            if (branches.length) {
                rows.push({
                    kind: "branches",
                    nodes: branches
                });
            }
        }
    }

    const width = 650;
    const rowGap = 135;
    const height = Math.max(220, 150 + rows.length * rowGap);

    startSVG(width, height);

    const centerX = width / 2;

    // Calculate node positions
    rows.forEach((row, index) => {
        row.y = 100 + index * rowGap;

        if (row.kind === "branches" && row.nodes.length > 1) {
            const gap = 230;
            row.positions = row.nodes.map((node, i) => ({
                x: centerX + (i === 0 ? -gap / 2 : gap / 2),
                node
            }));
        } else {
            row.positions = row.nodes.map(node => ({
                x: centerX,
                node
            }));
        }
    });

    // Draw connectors before shapes
    for (let i = 0; i < rows.length - 1; i++) {
        const previous = rows[i];
        const current = rows[i + 1];

        if (
            previous.kind === "node" &&
            current.kind === "branches"
        ) {
            const fromX = previous.positions[0].x;

            current.positions.forEach(position => {
                line(
                    fromX, previous.y + 35,
                    position.x, current.y - 30,
                    true
                );

                text(
                    (fromX + position.x) / 2,
                    (previous.y + current.y) / 2 - 8,
                    position.node.branch,
                    11
                );
            });

        } else if (
            previous.kind === "branches" &&
            current.kind === "node"
        ) {
            const mergeY = (previous.y + current.y) / 2;

            previous.positions.forEach(position => {
                line(
                    position.x, previous.y + 30,
                    centerX, mergeY,
                    false
                );
            });

            line(
                centerX, mergeY,
                centerX, current.y - 35,
                true
            );

        } else {
            line(
                centerX, previous.y + 35,
                centerX, current.y - 35,
                true
            );
        }
    }

    // Draw activity nodes
    rows.forEach(row => {
        row.positions.forEach(position => {
            const item = position.node;
            const x = position.x;
            const y = row.y;

           if (item.terminalType === "end" || item.terminalType === "final") {
    // UML Activity Final Node
    add(`<circle cx="${x}" cy="${y}" r="12"
        fill="#ffffff" stroke="${colors.border}" stroke-width="2"/>`);
    add(`<circle cx="${x}" cy="${y}" r="7"
        fill="${colors.text}"/>`);

    text(x, y + 30, item.label, 11);

} else if (item.terminal) {
    // Start node
    ellipse(x, y, 105, 28, item.label, colors.green);

} else if (item.decision) {
                diamond(x, y, 180, 76, item.label);
            } else {
                rect(
                    x - 95, y - 28,
                    190, 56,
                    item.label,
                    colors.blue,
                    18
                );
            }
        });
    });

    return finishSVG();
}

    //ER DIAGRAM

    // ENTITY RELATIONSHIP DIAGRAM
    if (diagramType === "er") {
        const entities = [];
        const relationships = [];
        console.log("CLASS RELATIONSHIPS:", relationships);
console.log("CLASS POSITIONS:", positions);

        rawLines.forEach(value => {
            const entityMatch = value.match(/^Entity\s*:\s*([^|]+)(?:\|\s*(.+))?$/i);

            if (entityMatch) {
                entities.push({
                    name: entityMatch[1].trim(),
                    attributes: (entityMatch[2] || "")
                        .split(",")
                        .map(v => v.trim())
                        .filter(Boolean)
                });
                return;
            }

            const relationshipMatch = value.match(
    /^Relationship\s*:\s*(.+?)\s*-\s*(1\s*:\s*N|1\s*:\s*1|N\s*:\s*1|N\s*:\s*N)\s*-\s*(.+)$/i
);
            const cardinalityMatch = value.match(
                /^(.+?)\s+(1:N|N:1|1:1|M:N)\s+(.+)$/i
            );

            if (relationshipMatch) {
                relationships.push({
                    first: relationshipMatch[1].trim(),
                    label: relationshipMatch[2].trim(),
                    second: relationshipMatch[3].trim()
                });
            } else if (cardinalityMatch) {
                relationships.push({
                    first: cardinalityMatch[1].trim(),
                    label: cardinalityMatch[2].trim(),
                    second: cardinalityMatch[3].trim()
                });
            }
        });

        if (!entities.length) {
            entities.push(...rawLines.map(value => ({
                name: value,
                attributes: []
            })));
        }

        const width = 650;
        const columns = 2;
        const cardWidth = 245;
        const headerHeight = 42;
        const attributeSpacing = 24;
        const rowSpacing = 95;

        const positions = {};
        const rowHeights = [];

        // Calculate each entity's actual height.
        entities.forEach((entity, index) => {
            entity.height = Math.max(
                78,
                66 + entity.attributes.length * attributeSpacing
            );

            const row = Math.floor(index / columns);

            rowHeights[row] = Math.max(
                rowHeights[row] || 0,
                entity.height
            );
        });

        // Calculate dynamic row positions.
        const rowPositions = [];
        let currentY = 75;

        rowHeights.forEach((height, index) => {
            rowPositions[index] = currentY;
            currentY += height + rowSpacing;
        });

        const height = Math.max(
            220,
            currentY - rowSpacing + 65
        );

        startSVG(width, height);

        // Calculate entity positions.
        entities.forEach((entity, index) => {
            const col = index % columns;
            const row = Math.floor(index / columns);

            entity.x = 35 + col * 315;
            entity.y = rowPositions[row];

            positions[entity.name.toLowerCase()] = entity;
        });

        // Draw relationships FIRST so they remain behind entities.
        relationships.forEach(rel => {
            const first = positions[rel.first.toLowerCase()];
            const second = positions[rel.second.toLowerCase()];

            if (!first || !second) return;

            let x1, y1, x2, y2;
            let labelX, labelY;

            if (first.y === second.y) {
                // Horizontal connection between entities.
                const left = first.x < second.x ? first : second;
                const right = first.x < second.x ? second : first;

                x1 = left.x + cardWidth;
                y1 = left.y + headerHeight / 2;

                x2 = right.x;
                y2 = right.y + headerHeight / 2;

                labelX = (x1 + x2) / 2;
                labelY = y1 - 10;

            } else if (first.x === second.x) {
                // Vertical connection between entities.
                const top = first.y < second.y ? first : second;
                const bottom = first.y < second.y ? second : first;

                x1 = top.x + cardWidth / 2;
                y1 = top.y + top.height;

                x2 = bottom.x + cardWidth / 2;
                y2 = bottom.y;

                labelX = x1 + 32;
                labelY = (y1 + y2) / 2;

            } else {
                // Diagonal connection between different columns and rows.
                const firstCenterX = first.x + cardWidth / 2;
                const secondCenterX = second.x + cardWidth / 2;

                if (second.y > first.y) {
                    x1 = firstCenterX;
                    y1 = first.y + first.height;
                    x2 = secondCenterX;
                    y2 = second.y;
                } else {
                    x1 = firstCenterX;
                    y1 = first.y;
                    x2 = secondCenterX;
                    y2 = second.y + second.height;
                }

                labelX = (x1 + x2) / 2 + 15;
                labelY = (y1 + y2) / 2;
            }

            line(x1, y1, x2, y2, false);
            text(labelX, labelY, rel.label, 11);
        });

        // Draw entity boxes AFTER relationships.
        entities.forEach(entity => {
            const x = entity.x;
            const y = entity.y;
            const h = entity.height;

            add(`<rect x="${x}" y="${y}" width="${cardWidth}" height="${h}"
                fill="#ffffff" stroke="${colors.border}" stroke-width="1.5"/>`);

            add(`<rect x="${x}" y="${y}" width="${cardWidth}" height="${headerHeight}"
                fill="${colors.blue}" stroke="${colors.border}" stroke-width="1"/>`);

            text(
                x + cardWidth / 2,
                y + 27,
                entity.name,
                14,
                700
            );

            entity.attributes.forEach((attribute, attrIndex) => {
                text(
                    x + 12,
                    y + 66 + attrIndex * attributeSpacing,
                    attribute,
                    12,
                    400,
                    "start"
                );
            });
        });

        return finishSVG();
    }

    // SYSTEM ARCHITECTURE
    if (diagramType === "architecture") {

        const items = [];

        rawLines.forEach(value => {
            const cleaned = value.trim();

            if (
                !cleaned ||
                /^workforceiq system architecture$/i.test(cleaned) ||
                /^(flow|output)\s*:/i.test(cleaned) ||
                cleaned.includes("→")
            ) {
                return;
            }

            const match = cleaned.match(/^([^:]+):\s*(.+)$/);

            if (match) {
                items.push({
                    label: match[1].trim(),
                    detail: match[2].trim()
                });
            }
        });

        if (!items.length) {
            rawLines.forEach(value => {
                const cleaned = value.trim();

                if (cleaned && !cleaned.includes("→")) {
                    items.push({
                        label: cleaned,
                        detail: ""
                    });
                }
            });
        }

        const width = 650;
        const cardX = 65;
        const cardWidth = 520;
        const headerHeight = 42;
        const lineHeight = 24;
        const bodyPadding = 18;
        const gap = 35;

        // Wrap descriptions using the same limit as the text helper.
        function wrapArchitectureText(value, maxChars = 25) {
            const words = String(value || "").split(/\s+/);
            const lines = [];
            let current = "";

            words.forEach(word => {
                const candidate = current
                    ? current + " " + word
                    : word;

                if (candidate.length > maxChars && current) {
                    lines.push(current);
                    current = word;
                } else {
                    current = candidate;
                }
            });

            if (current) lines.push(current);

            return lines;
        }

        // Calculate exact line counts and card heights.
        items.forEach(item => {
            item.detailLines = wrapArchitectureText(item.detail);

            item.height =
                headerHeight +
                bodyPadding +
                Math.max(1, item.detailLines.length) * lineHeight +
                bodyPadding;
        });

        const totalHeight = items.reduce(
            (sum, item) => sum + item.height,
            0
        );

        const height = Math.max(
            200,
            65 + totalHeight +
            Math.max(0, items.length - 1) * gap + 40
        );

        startSVG(width, height);

        let currentY = 65;

        items.forEach((item, index) => {
            const x = cardX;
            const y = currentY;
            const h = item.height;

            // Outer card.
            add(`<rect x="${x}" y="${y}" width="${cardWidth}" height="${h}"
                rx="8" ry="8"
                fill="#ffffff"
                stroke="${colors.border}"
                stroke-width="1.5"/>`);

            // Header.
            add(`<rect x="${x}" y="${y}" width="${cardWidth}" height="${headerHeight}"
                rx="8" ry="8"
                fill="${colors.blue}"
                stroke="${colors.border}"
                stroke-width="1"/>`);

            text(
                x + cardWidth / 2,
                y + 27,
                item.label,
                13,
                700
            );

            // Body text: each line gets its own fixed vertical position.
            item.detailLines.forEach((detail, lineIndex) => {
                const textY =
                    y + headerHeight +
                    bodyPadding +
                    11 +
                    lineIndex * lineHeight;

                add(`<text
                    x="${x + cardWidth / 2}"
                    y="${textY}"
                    font-family="Arial,sans-serif"
                    font-size="11"
                    font-weight="400"
                    text-anchor="middle"
                    fill="${colors.text}">${escapeXML(detail)}</text>`);
            });

            // Connector to the next layer.
            if (index < items.length - 1) {
                line(
                    x + cardWidth / 2,
                    y + h,
                    x + cardWidth / 2,
                    y + h + gap - 5
                );
            }

            currentY += h + gap;
        });

        return finishSVG();
    }


    
    // USE CASE DIAGRAM
    if (diagramType === "usecase") {
        const actors = [];
        const useCases = [];
        const associations = [];

        rawLines.forEach(value => {
            const actorMatch = value.match(/^Actor\s*:\s*(.+)$/i);
            const useCaseMatch = value.match(/^(?:Use case|Usecase)\s*:\s*(.+)$/i);
            const pair = parseArrow(value);

            if (actorMatch) actors.push(actorMatch[1].trim());
            else if (useCaseMatch) useCases.push(useCaseMatch[1].trim());
            else if (pair) associations.push(pair);
        });

        if (!actors.length && !useCases.length) {
            useCases.push(...rawLines);
        }

        const width = 650;
        const height = Math.max(220, 140 + Math.max(actors.length, useCases.length) * 90);
        startSVG(width, height);

        add(`<rect x="205" y="65" width="400" height="${height - 90}"
            fill="none" stroke="${colors.border}" stroke-width="1.5" stroke-dasharray="6 4"/>`);
        text(405, 85, "System Boundary", 13, 700);

        actors.forEach((actor, index) => {
            const y = 135 + index * 95;
            add(`<circle cx="90" cy="${y - 18}" r="13" fill="none" stroke="${colors.border}" stroke-width="2"/>`);
            add(`<line x1="90" y1="${y - 5}" x2="90" y2="${y + 30}" stroke="${colors.border}" stroke-width="2"/>`);
            add(`<line x1="65" y1="${y + 8}" x2="115" y2="${y + 8}" stroke="${colors.border}" stroke-width="2"/>`);
            add(`<line x1="90" y1="${y + 30}" x2="70" y2="${y + 55}" stroke="${colors.border}" stroke-width="2"/>`);
            add(`<line x1="90" y1="${y + 30}" x2="110" y2="${y + 55}" stroke="${colors.border}" stroke-width="2"/>`);
            text(90, y + 75, actor, 12);
        });

        useCases.forEach((useCase, index) => {
            const y = 125 + index * 85;
            ellipse(405, y, 125, 27, useCase, colors.purple);
        });

        associations.forEach(([actor, useCase]) => {
            const actorIndex = actors.findIndex(v => v.toLowerCase() === actor.toLowerCase());
            const caseIndex = useCases.findIndex(v => v.toLowerCase() === useCase.toLowerCase());

            if (actorIndex >= 0 && caseIndex >= 0) {
                line(115, 135 + actorIndex * 95, 280, 125 + caseIndex * 85, false);
            }
        });

        return finishSVG();
    }

  
    // CLASS DIAGRAM
    if (diagramType === "class") {
        const classes = [];
        const relationships = [];
        let currentClass = null;

        rawLines.forEach(value => {
            const classMatch = value.match(/^Class\s*:\s*(.+)$/i);
            const attrMatch = value.match(/^Attributes?\s*:\s*(.+)$/i);
            const methodMatch = value.match(/^Methods?\s*:\s*(.+)$/i);
            const relationshipMatch = value.match(
                /^Relationship\s*:\s*(.+?)\s*-\s*(1:N|1:1|N:1|N:N)\s*-\s*(.+)$/i
            );

            if (classMatch) {
                currentClass = {
                    name: classMatch[1].trim(),
                    attributes: [],
                    methods: []
                };
                classes.push(currentClass);
            } else if (attrMatch && currentClass) {
                currentClass.attributes.push(
                    ...attrMatch[1].split(",").map(v => v.trim()).filter(Boolean)
                );
            } else if (methodMatch && currentClass) {
                currentClass.methods.push(
                    ...methodMatch[1].split(",").map(v => v.trim()).filter(Boolean)
                );
            } else if (relationshipMatch) {
                relationships.push({
                    from: relationshipMatch[1].trim(),
                    cardinality: relationshipMatch[2].toUpperCase(),
                    to: relationshipMatch[3].trim()
                });
            }
        });

      
        const width = 760;
        const columns = 2;
        const boxWidth = 340;
        const columnGap = 35;
        const startX = 25;
        const startY = 75;
        const rowGap = 65;

        const boxHeights = classes.map(item =>
            65 + (item.attributes.length + item.methods.length) * 25
        );

        const rowHeights = [];

        for (let i = 0; i < classes.length; i += columns) {
            rowHeights.push(
                Math.max(...boxHeights.slice(i, i + columns), 0)
            );
        }

        const rowPositions = [];
        let nextY = startY;

        rowHeights.forEach((rowHeight, index) => {
            rowPositions[index] = nextY;
            nextY += rowHeight + rowGap;
        });

        const height = Math.max(180, nextY - rowGap + 25);

        startSVG(width, height);

        const positions = {};

        classes.forEach((item, index) => {
            const column = index % columns;
            const row = Math.floor(index / columns);
            const x = startX + column * (boxWidth + columnGap);
            const y = rowPositions[row];
            const h = boxHeights[index];

            positions[item.name.toLowerCase()] = {
                x, y, width: boxWidth, height: h
            };

            add(`<rect x="${x}" y="${y}" width="${boxWidth}" height="${h}"
                fill="#ffffff" stroke="${colors.border}" stroke-width="1.5"/>`);

            add(`<rect x="${x}" y="${y}" width="${boxWidth}" height="38"
                fill="${colors.blue}" stroke="${colors.border}" stroke-width="1"/>`);

            text(x + boxWidth / 2, y + 25, item.name, 14, 700);

            const methodStart = y + 55 + item.attributes.length * 25;

            add(`<line x1="${x}" y1="${methodStart - 10}"
                x2="${x + boxWidth}" y2="${methodStart - 10}"
                stroke="${colors.border}"/>`);

            item.attributes.forEach((attribute, i) => {
                text(x + 12, y + 60 + i * 25, attribute, 10, 400, "start");
            });

            item.methods.forEach((method, i) => {
                text(x + 12, methodStart + 12 + i * 25, method, 10, 400, "start");
            });
        });

       
       
      
       
        // Draw relationships between classes (generic routing)
        relationships.forEach((rel, index) => {
            const from = positions[rel.from.toLowerCase()];
            const to = positions[rel.to.toLowerCase()];

            if (!from || !to) return;

            const fromCenterX = from.x + from.width / 2;
            const fromCenterY = from.y + from.height / 2;
            const toCenterX = to.x + to.width / 2;
            const toCenterY = to.y + to.height / 2;

            let x1, y1, x2, y2;
            let path;
            let labelX, labelY;

            // Same row: horizontal connection
            if (from.y === to.y) {
                const direction = toCenterX >= fromCenterX ? 1 : -1;

                x1 = direction > 0
                    ? from.x + from.width
                    : from.x;

                x2 = direction > 0
                    ? to.x
                    : to.x + to.width;

                y1 = fromCenterY;
                y2 = toCenterY;

                path = `M ${x1} ${y1} L ${x2} ${y2}`;

                labelX = (x1 + x2) / 2;
                labelY = (y1 + y2) / 2 - 12;
            }

            // Same column: vertical connection
            else if (from.x === to.x) {
                const direction = toCenterY >= fromCenterY ? 1 : -1;

                x1 = fromCenterX;
                x2 = toCenterX;

                y1 = direction > 0
                    ? from.y + from.height
                    : from.y;

                y2 = direction > 0
                    ? to.y
                    : to.y + to.height;

                path = `M ${x1} ${y1} L ${x2} ${y2}`;

                labelX = x1 + 25;
                labelY = (y1 + y2) / 2;
            }

            // Different row and column: separate routed connection
            else {
                const direction = toCenterY >= fromCenterY ? 1 : -1;

                x1 = fromCenterX;
                x2 = toCenterX;

                y1 = direction > 0
                    ? from.y + from.height
                    : from.y;

                y2 = direction > 0
                    ? to.y
                    : to.y + to.height;

                const laneY = (y1 + y2) / 2 + index * 14;

                path = `M ${x1} ${y1}
                        L ${x1} ${laneY}
                        L ${x2} ${laneY}
                        L ${x2} ${y2}`;

                labelX = (x1 + x2) / 2;
                labelY = laneY - 12;
            }

            add(`<path d="${path}"
                fill="none"
                stroke="#333333"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"/>`);

            // Cardinality label
            add(`<rect x="${labelX - 19}" y="${labelY - 13}"
                width="38" height="18"
                rx="3" fill="#ffffff"/>`);

            text(labelX, labelY, rel.cardinality, 11, 700);
        });
          return finishSVG();
    }

    // SEQUENCE DIAGRAM
    if (diagramType === "sequence") {
        const participants = [];
        const messages = [];

        rawLines.forEach(value => {
            const participantMatch = value.match(/^Participant\s*:\s*(.+)$/i);
            const messageMatch = value.match(/^Message\s*:\s*(.+?)\s*->\s*(.+?)\s*:\s*(.+)$/i);

            if (participantMatch) {
                participants.push(participantMatch[1].trim());
            } else if (messageMatch) {
                const from = messageMatch[1].trim();
                const to = messageMatch[2].trim();
                const label = messageMatch[3].trim();

                if (!participants.includes(from)) participants.push(from);
                if (!participants.includes(to)) participants.push(to);

                messages.push({ from, to, label });
            }
        });

        const width = Math.max(450, participants.length * 170 + 100);
        const height = Math.max(220, 150 + messages.length * 75);
        startSVG(width, height);

        const positions = {};

        participants.forEach((participant, index) => {
            const x = 90 + index * 170;
            positions[participant] = x;

            rect(x - 62, 65, 124, 42, participant, colors.purple, 5);
            add(`<line x1="${x}" y1="107" x2="${x}" y2="${height - 25}"
                stroke="${colors.line}" stroke-width="1.5" stroke-dasharray="6 5"/>`);
        });

       
messages.forEach((message, index) => {
    const x1 = positions[message.from];
    const x2 = positions[message.to];
    const y = 145 + index * 75;

    if (x1 !== undefined && x2 !== undefined) {
        const middleX = (x1 + x2) / 2;
        const isReturn = /^Return\b/i.test(message.label);

        // Draw message arrow
        if (isReturn) {
            add(`<line x1="${x1}" y1="${y}"
                x2="${x2}" y2="${y}"
                stroke="${colors.line}"
                stroke-width="1.6"
                stroke-dasharray="6 4"
                marker-end="url(#arrow)"/>`);
        } else {
            line(x1, y, x2, y, true);
        }

        // Draw message label without covering the lifeline
text(middleX, y - 15, message.label, 11);
    }
});


        return finishSVG();
    }

    // FALLBACK FOR UNKNOWN DIAGRAM TYPES
    const width = 450;
    const height = Math.max(150, 100 + rawLines.length * 85);
    startSVG(width, height);

    rawLines.forEach((value, index) => {
        rect(100, 65 + index * 85, 250, 50, value);
    });

    return finishSVG();
}


async function generateDiagram() {
    if (!diagramDescription || !generateDiagramBtn) return;

    const description = diagramDescription.value.trim();

    if (!description) {
        setStatus(
            diagramStatus,
            "Please describe the diagram first.",
            "warning"
        );
        diagramDescription.focus();
        return;
    }

    generateDiagramBtn.disabled = true;
    setStatus(diagramStatus, "Creating diagram...");

    let objectURL = null;

    try {
        const type = getValue("diagramType", "flowchart");
        const svg = createDiagramSVG(type, description);

        const blob = new Blob([svg], {
            type: "image/svg+xml;charset=utf-8"
        });

        objectURL = URL.createObjectURL(blob);

        const image = new Image();

        const pngDataURL = await new Promise((resolve, reject) => {
            image.onload = () => {
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = image.naturalWidth * 2;
                    canvas.height = image.naturalHeight * 2;

                    const context = canvas.getContext("2d");

                    if (!context) {
                        throw new Error("Canvas is unavailable.");
                    }

                    context.fillStyle = "#ffffff";
                    context.fillRect(0, 0, canvas.width, canvas.height);

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    const png = canvas.toDataURL("image/png");

                    if (!png.startsWith("data:image/png;base64,")) {
                        throw new Error("Could not create PNG image data.");
                    }

                    resolve(png);
                } catch (error) {
                    reject(error);
                }
            };

            image.onerror = () => {
                reject(new Error("Could not convert diagram to PNG."));
            };

            image.src = objectURL;
        });

        const caption =
            getValue("diagramCaption").trim() ||
            `${type.charAt(0).toUpperCase() + type.slice(1)} diagram`;

        addFigure({
            kind: "diagram",
            type,
            caption,
            svg: "",
            dataUrl: pngDataURL,
            mimeType: "image/png",
            filename: `${type}_diagram.png`
        });

        setStatus(
            diagramStatus,
            "Diagram added successfully.",
            "success"
        );

    } catch (error) {
        console.error("Diagram generation error:", error);

        setStatus(
            diagramStatus,
            error.message || "Could not create the diagram.",
            "error"
        );

    } finally {
        if (objectURL) URL.revokeObjectURL(objectURL);
        generateDiagramBtn.disabled = false;
    }
}

generateDiagramBtn?.addEventListener("click", generateDiagram);


    /* =====================================================
       IMAGE UPLOAD
    ===================================================== */

    const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

    const ALLOWED_IMAGE_TYPES = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    function readImageFile(file) {
        return new Promise((resolve, reject) => {
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                reject(
                    new Error(
                        `${file.name}: use PNG, JPG/JPEG or WEBP images.`
                    )
                );
                return;
            }

            if (file.size > MAX_IMAGE_SIZE) {
                reject(
                    new Error(
                        `${file.name}: image size must be 8 MB or less.`
                    )
                );
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                if (typeof reader.result !== "string") {
                    reject(new Error(`Could not read ${file.name}.`));
                    return;
                }

                resolve(reader.result);
            };

            reader.onerror = () => {
                reject(new Error(`Could not read ${file.name}.`));
            };

            reader.readAsDataURL(file);
        });
    }

    async function handleImageUpload(event) {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        let added = 0;
        const errors = [];

        setStatus(imageUploadStatus, "Reading selected images...");

        for (const file of files) {
            try {
                const dataUrl = await readImageFile(file);

                addFigure({
                    kind: "image",
                    filename: file.name,
                    caption: file.name.replace(/\.[^.]+$/, ""),
                    dataUrl,
                    svg: "",
                    mimeType: file.type
                });

                added++;
            } catch (error) {
                errors.push(error.message);
            }
        }

        if (errors.length) {
            setStatus(
                imageUploadStatus,
                `${added} image(s) added. ${errors.join(" ")}`,
                added ? "warning" : "error"
            );
        } else {
            setStatus(
                imageUploadStatus,
                `${added} image(s) added successfully.`,
                "success"
            );
        }

        imageUpload.value = "";
    }

    imageUpload?.addEventListener("change", handleImageUpload);

    /* =====================================================
       FIGURE PREVIEW, PLACEMENT AND CAPTIONS
    ===================================================== */

    function renderFigures() {
        if (!documentFigures) return;

        documentFigures.replaceChildren();

        figures.forEach((figure, index) => {
            const captionInfo = getFigureCaption(figure, index);
            const figureElement = document.createElement("figure");

            figureElement.className = "document-figure";
            figureElement.dataset.figureId = String(figure.id);

            if (figure.dataUrl) {
                const image = document.createElement("img");

                image.src = figure.dataUrl;
                image.alt =
                    figure.caption ||
                    figure.filename ||
                    "Documentation figure";
                image.loading = "lazy";

                figureElement.appendChild(image);
            } else if (figure.kind === "diagram" && figure.svg) {
                const preview = document.createElement("div");

                preview.className = "diagram-preview";
                preview.innerHTML = figure.svg;

                figureElement.appendChild(preview);
            }

            const caption = document.createElement("figcaption");
            caption.className = "figure-caption";

            const number = document.createElement("strong");
            number.className = "figure-number";
            number.textContent = `Figure ${captionInfo.number}. `;

            const captionText = document.createElement("span");
            captionText.textContent = captionInfo.text;

            caption.append(number, captionText);
            figureElement.appendChild(caption);

            /* Placement dropdown */

            const placementLabel = document.createElement("label");
            placementLabel.className = "figure-placement-control";
            placementLabel.textContent = "Place figure after";

            const placementSelect = document.createElement("select");
            placementSelect.className = "figure-placement-select";
            placementSelect.setAttribute(
                "aria-label",
                `Placement for figure ${captionInfo.number}`
            );

            const totalBlocks = currentDocument
                ? countMarkdownBlocks(currentDocument.markdown)
                : 0;

            const blocks = getContentBlocks();

            const placementOptions = [
                {
                    value: "0",
                    label: "Beginning of document"
                }
            ];

            for (let i = 0; i < totalBlocks; i++) {
                const block = blocks[i];

                let description = block
                    ? block.textContent.trim().replace(/\s+/g, " ")
                    : `Content block ${i + 1}`;

                if (!description) {
                    description = `Content block ${i + 1}`;
                }

                if (description.length > 45) {
                    description = `${description.slice(0, 42)}...`;
                }

                placementOptions.push({
                    value: String(i + 1),
                    label: `After ${i + 1}: ${description}`
                });
            }

            placementOptions.push({
                value: String(totalBlocks),
                label: "End of document"
            });

            const uniqueOptions = new Map();

            placementOptions.forEach((option) => {
                uniqueOptions.set(option.value, option);
            });

            uniqueOptions.forEach((option) => {
                const optionElement = document.createElement("option");

                optionElement.value = option.value;
                optionElement.textContent = option.label;

                placementSelect.appendChild(optionElement);
            });

            placementSelect.value = String(getPlacementIndex(figure));

            placementSelect.addEventListener("change", () => {
                figure.insertAfter = Number(placementSelect.value);

                renderFigures();
                renderInlineFigures();
            });

            placementLabel.appendChild(placementSelect);
            figureElement.appendChild(placementLabel);

            /* Editable caption */

            const editLabel = document.createElement("label");
            editLabel.className = "figure-caption-input";
            editLabel.textContent = "Edit caption";

            const captionInput = document.createElement("input");
            captionInput.type = "text";
            captionInput.value = figure.caption || "";
            captionInput.maxLength = 250;
            captionInput.placeholder = "Enter a caption";

            captionInput.setAttribute(
                "aria-label",
                `Caption for figure ${captionInfo.number}`
            );

            captionInput.addEventListener("input", () => {
                figure.caption = captionInput.value;

                captionText.textContent =
                    figure.caption.trim() ||
                    `${captionInfo.label} ${captionInfo.number}`;

                renderUploadedImageCaption(figure.id);
                renderInlineFigures();
            });

            editLabel.appendChild(captionInput);
            figureElement.appendChild(editLabel);

            /* Remove figure */

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-image-btn";
            removeButton.textContent = "Remove figure";

            removeButton.addEventListener("click", () => {
                removeFigure(figure.id);
            });

            figureElement.appendChild(removeButton);
            documentFigures.appendChild(figureElement);
        });

        updateFigureCount();
    }

    function renderUploadedImageCaption(figureId) {
        const item = uploadedImagesList?.querySelector(
            `[data-figure-id="${figureId}"]`
        );

        if (!item) return;

        const figure = figures.find((entry) => entry.id === figureId);
        const input = item.querySelector(".image-caption-input");

        if (figure && input && input.value !== figure.caption) {
            input.value = figure.caption;
        }
    }

    function removeFigure(figureId) {
        figures = figures.filter((figure) => figure.id !== figureId);

        renderFigures();
        renderUploadedImages();
        renderInlineFigures();
        updateFigureCount();
    }

    /* =====================================================
       UPLOADED IMAGE LIST
    ===================================================== */

    function renderUploadedImages() {
        if (!uploadedImagesList) return;

        uploadedImagesList.replaceChildren();

        const images = figures.filter(
            (figure) => figure.kind === "image"
        );

        if (!images.length) {
            const empty = document.createElement("div");

            empty.className = "uploaded-images-empty";
            empty.textContent =
                "No images uploaded yet. Select an image to preview it here.";

            uploadedImagesList.appendChild(empty);
            return;
        }

        images.forEach((figure) => {
            const item = document.createElement("div");

            item.className = "uploaded-image-item";
            item.dataset.figureId = String(figure.id);

            const image = document.createElement("img");
            image.src = figure.dataUrl;
            image.alt =
                figure.caption || figure.filename || "Uploaded image";

            const filename = document.createElement("span");
            filename.className = "image-name";
            filename.textContent = figure.filename || "Uploaded image";

            const captionInput = document.createElement("input");
            captionInput.type = "text";
            captionInput.className = "image-caption-input";
            captionInput.value = figure.caption || "";
            captionInput.maxLength = 250;
            captionInput.placeholder = "Enter image caption";
            captionInput.setAttribute("aria-label", "Image caption");

            captionInput.addEventListener("input", () => {
                figure.caption = captionInput.value;

                const preview = documentFigures?.querySelector(
                    `.document-figure[data-figure-id="${figure.id}"]`
                );

                if (preview) {
                    const captionText = preview.querySelector(
                        ".figure-caption span"
                    );

                    if (captionText) {
                        const index = figures.findIndex(
                            (entry) => entry.id === figure.id
                        );

                        captionText.textContent =
                            figure.caption.trim() ||
                            `Image ${index + 1}`;
                    }

                    const previewInput = preview.querySelector(
                        ".figure-caption-input input"
                    );

                    if (previewInput && previewInput !== captionInput) {
                        previewInput.value = figure.caption;
                    }
                }

                renderInlineFigures();
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-image-btn";
            removeButton.textContent = "Remove image";

            removeButton.addEventListener("click", () => {
                removeFigure(figure.id);
            });

            item.append(
                image,
                filename,
                captionInput,
                removeButton
            );

            uploadedImagesList.appendChild(item);
        });
    }

    /* =====================================================
       GENERATE DOCUMENT WITH AI
    ===================================================== */

    generateBtn?.addEventListener("click", generateDocument);

    async function generateDocument() {
        const description = projectInput?.value.trim();

        if (!description) {
            setStatus(
                generationStatus,
                "Enter your project information before generating documentation.",
                "warning"
            );

            projectInput?.focus();
            return;
        }

        const originalHTML = generateBtn.innerHTML;

        generateBtn.disabled = true;
        generateBtn.classList.add("loading");
        generateBtn.textContent = "Generating...";

        setStatus(generationStatus, "Generating your documentation...");

        try {
            const response = await fetch("/api/documentation", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    type: getValue("documentType", "synopsis"),
                    description,
                    style: getValue("writingStyle", "academic"),
                    length: getValue("documentLength", "medium"),
                    project_title: selectedDocumentationProject.title,
                    project_type: selectedDocumentationProject.type,
                    project_id: selectedDocumentationProject.id
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success || !data.response) {
                throw new Error(
                    data.error || "Documentation generation failed."
                );
            }

            const title = documentType
                ? documentType.options[documentType.selectedIndex]?.text ||
                  "Project Documentation"
                : "Project Documentation";

            currentDocument = {
                title,
                markdown: data.response,
                html: markdownToHTML(data.response),
                settings: getFormattingSettings()
            };

            const blockCount = countMarkdownBlocks(
                currentDocument.markdown
            );

            figures.forEach((figure) => {
                figure.insertAfter = Math.min(
                    getPlacementIndex(figure),
                    blockCount
                );
            });

            showDocument(currentDocument);

            if (copyBtn) copyBtn.disabled = false;
            if (downloadBtn) downloadBtn.disabled = false;

            setStatus(
                generationStatus,
                "Documentation generated successfully.",
                "success"
            );

        } catch (error) {
            console.error("Documentation generation error:", error);

            setStatus(
                generationStatus,
                error.message ||
                    "Unable to generate documentation. Please try again.",
                "error"
            );

        } finally {
            generateBtn.disabled = false;
            generateBtn.classList.remove("loading");
            generateBtn.innerHTML = originalHTML;
        }
    }

    /* =====================================================
       DISPLAY DOCUMENT PREVIEW
    ===================================================== */

    function showDocument(documentData) {
        if (emptyState) emptyState.hidden = true;

        if (generatedDocument) {
            generatedDocument.hidden = false;
            generatedDocument.classList.add("show");
        }

        if (generatedTitle) {
            generatedTitle.textContent = documentData.title;
        }

        if (generatedContent) {
            generatedContent.innerHTML = documentData.html;
        }

        updateDocumentCounts();
        renderFigures();
        renderInlineFigures();

        generatedDocument?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function updateDocumentCounts() {
        const text = generatedContent
            ? generatedContent.innerText.trim()
            : "";

        const words = text ? text.split(/\s+/).length : 0;

        if (wordCount) {
            wordCount.textContent = `${words} words`;
        }

        if (sectionCount) {
            sectionCount.textContent = String(
                generatedContent
                    ? generatedContent.querySelectorAll("h2, h3, h4").length
                    : 0
            );
        }

        updateFigureCount();
    }

    /* =====================================================
       COPY DOCUMENT
    ===================================================== */

    copyBtn?.addEventListener("click", async () => {
        if (!currentDocument) {
            setStatus(
                generationStatus,
                "Generate documentation before copying.",
                "warning"
            );
            return;
        }

        const blocks = getContentBlocks();
        const figureText = [];

        figures.forEach((figure, index) => {
            const caption = getFigureCaption(figure, index);

            figureText.push({
                placement: getPlacementIndex(figure),
                index,
                text: `Figure ${caption.number}. ${caption.text}`
            });
        });

        const lines = [];
        const figuresAt = new Map();

        figureText.forEach((entry) => {
            if (!figuresAt.has(entry.placement)) {
                figuresAt.set(entry.placement, []);
            }

            figuresAt.get(entry.placement).push(entry);
        });

        function appendCaptions(position) {
            const entries = figuresAt.get(position) || [];

            entries.forEach((entry) => lines.push(entry.text));
        }

        appendCaptions(0);

        blocks.forEach((block, index) => {
            lines.push(block.innerText.trim());
            appendCaptions(index + 1);
        });

        const textToCopy = [
            currentDocument.title,
            "",
            lines.join("\n")
        ].join("\n");

        try {
            await navigator.clipboard.writeText(textToCopy);
            showTemporaryMessage(copyBtn, "✓ Copied");
        } catch (error) {
            console.error("Copy failed:", error);

            setStatus(
                generationStatus,
                "Could not copy the document. Try using the page over localhost or HTTPS.",
                "error"
            );
        }
    });

    /* =====================================================
       EXPORT WORD / PDF
    ===================================================== */

    downloadBtn?.addEventListener("click", downloadDocument);

    async function downloadDocument() {
        if (!currentDocument) {
            setStatus(
                generationStatus,
                "Generate documentation before downloading.",
                "warning"
            );
            return;
        }

        const settings = getFormattingSettings();

        if (!validateFormatting(settings)) return;

        const originalHTML = downloadBtn.innerHTML;

        downloadBtn.disabled = true;
        downloadBtn.textContent = "Preparing download...";

        try {
            const exportFigures = figures.map((figure, index) => {
                const caption = getFigureCaption(figure, index);

                if (
                    !figure.dataUrl ||
                    !figure.dataUrl.startsWith("data:image/")
                ) {
                    throw new Error(
                        `Figure ${index + 1} has no valid image data. ` +
                        "Please remove it and add the figure again."
                    );
                }

                return {
                    figure_number: caption.number,
                    kind: figure.kind,
                    type: figure.type || "",
                    caption: caption.text,
                    filename: figure.filename || "",
                    mime_type: figure.mimeType || "",
                    data_url: figure.dataUrl,
                    insert_after: getPlacementIndex(figure),
                    svg: ""
                };
            });

            const response = await fetch("/api/documentation/export", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: currentDocument.title,
                    content: currentDocument.markdown,
                    settings,
                    figures: exportFigures
                })
            });

            if (!response.ok) {
                let message = "Could not export the document.";

                try {
                    const errorData = await response.json();
                    message = errorData.error || message;
                } catch (_) {
                    // Use the default error message.
                }

                throw new Error(message);
            }

            const blob = await response.blob();

            if (!blob.size) {
                throw new Error("The server returned an empty document.");
            }

            const format = settings.output_format.toLowerCase();
            const extension = format === "pdf" ? "pdf" : "docx";

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download =
                `${safeFilename(currentDocument.title)}.${extension}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1500);

            setStatus(
                generationStatus,
                `${extension.toUpperCase()} document downloaded.`,
                "success"
            );

        } catch (error) {
            console.error("Document export error:", error);

            setStatus(
                generationStatus,
                error.message || "Download failed. Please try again.",
                "error"
            );

        } finally {
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = originalHTML;
        }
    }

    /* =====================================================
       USE MY PROJECT DETAILS
    ===================================================== */

    tipButton?.addEventListener("click", () => {
        if (!documentType || !projectInput) return;

        documentType.value = "synopsis";
        projectInput.value = selectedDocumentationProject.info || "";

        updateCharacterCount();
        projectInput.focus();

        projectInput.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        setStatus(
            generationStatus,
            "Your project details have been added. Review them before generating.",
            "success"
        );
    });

    /* =====================================================
       TEMPORARY BUTTON FEEDBACK
    ===================================================== */

    function showTemporaryMessage(button, message) {
        const original = button.innerHTML;

        button.textContent = message;
        button.disabled = true;

        window.setTimeout(() => {
            button.innerHTML = original;
            button.disabled = !currentDocument;
        }, 1200);
    }

    /* =====================================================
       NOTIFICATIONS
    ===================================================== */

    function closeNotifications() {
        if (!notificationPopup) return;

        notificationPopup.hidden = true;
        notificationPopup.classList.remove("show");
    }

    notificationBtn?.addEventListener("click", (event) => {
        event.stopPropagation();

        if (!notificationPopup) return;

        const opening = notificationPopup.hidden;

        notificationPopup.hidden = !opening;
        notificationPopup.classList.toggle("show", opening);
    });

    closeNotificationBtn?.addEventListener(
        "click",
        closeNotifications
    );

    document.addEventListener("click", (event) => {
        if (
            notificationPopup &&
            !notificationPopup.contains(event.target) &&
            !notificationBtn?.contains(event.target)
        ) {
            closeNotifications();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeNotifications();
        }
    });

    /* =====================================================
       AI HELP CARD ACCESSIBILITY
    ===================================================== */

    const aiHelpTrigger = $("aiHelpTrigger");

    if (aiHelpTrigger) {
        aiHelpTrigger.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                aiHelpTrigger.click();
            }
        });
    }

    /* =====================================================
       INITIALIZE
    ===================================================== */

    if (copyBtn) copyBtn.disabled = true;
    if (downloadBtn) downloadBtn.disabled = true;

    loadStudentProfile();
    updateCharacterCount();
    renderFigures();
    renderUploadedImages();
    loadDocumentationProjects();

    console.log("Documentation Assistant loaded successfully.");
});
