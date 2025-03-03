import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';
import latex from 'node-latex';
import path from 'path';

const tag = "[resumeController]:";
dotenv.config();
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const generatePDF = async (name) => {
  console.log(tag,"Generating PDF...");

  const input = fs.createReadStream(`assets/tresume.tex`);
  const output = fs.createWriteStream(`assets/tresume.pdf`);
  const pdf = latex(input);
  pdf.pipe(output);
  pdf.on('error', err => console.error(err));
  pdf.on('finish', () => console.log(tag,'PDF generated successfully!'));
}
const deleteFiles = (name) => {
    // fs.rmSync(`assets/${name}_resume.tex`, { force: true });
    fs.rmSync(`assets/$tresume.tex`, { force: true });
    fs.rmSync(`assets/$tresume.pdf`, { force: true });
}


const updateResumeTex = (body) => {
    // const userFilePath = `assets/${body.user.replace(/\s+/g, '_').toLowerCase()}_resume.tex`;
    const userFilePath = `assets/tresume.tex`;
    fs.copyFileSync('assets/resume.tex', userFilePath);
    // const filePath = `assets/${body.user}_resume.tex`;
    const filePath = `assets/tresume.tex`;
    let content = fs.readFileSync(filePath, 'utf8');

    // Replace placeholders with data from the request body
    content = content.replace(/\\textbf{\\Huge \\scshape .+}/, `\\textbf{\\Huge \\scshape ${body.name}}`);
    content = content.replace(/\\small \+1 \d{3}-\d{3}-\d{4}/, `\\small ${body.phone}`);
    content = content.replace(/\\href{mailto:[^}]+}{[^}]+}/, `\\href{mailto:${body.email}}{${body.email}}`);
    content = content.replace(/linkedin\.com\/in\/[^}]+/, body.linkedin);
    content = content.replace(/\\small Halifax/, `\\small ${body.location}`);
    content = content.replace(/\\section\{Professional Summary\}[^}]+\}/, `\\section{Professional Summary}\n{${body.summary}}`);

    // Update education section
    let educationSection = '\\section{Education}\n  \\resumeSubHeadingListStart\n \\resumeSubheading\n';
    body.education.forEach(edu => {
        educationSection += `    \ {${edu.institution}}{${edu.location}}\n{}{${edu.startDate} / ${edu.endDate}}\n`;
    });
    educationSection += '  \\resumeSubHeadingListEnd';
    content = content.replace(/\\section\{Education\}\s+\\resumeSubHeadingListStart\s+\\resumeSubheading\s+\{[^}]+\}\{[^}]+\}\s+\{\}\{[^}]+\}\s+\\resumeSubHeadingListEnd/, educationSection);

    // Update experience section
    let experienceSection = '\\section{Experience}\n  \\resumeSubHeadingListStart\n';
    body.experience.forEach(exp => {
        experienceSection += `    \\resumeSubheading\n      {${exp.organization}}{${exp.startDate}/ ${exp.endDate}}\n      {${exp.role}}{${exp.location}}\n      \\resumeItemListStart\n`;
        exp.responsibilities.forEach(resp => {
            experienceSection += `        \\resumeItem{${resp}}\n`;
        });
        experienceSection += '      \\resumeItemListEnd\n';
    });
    experienceSection += '  \\resumeSubHeadingListEnd';
    content = content.replace(/\\section\{Experience\}/, experienceSection);

    // Update projects section
    let projectsSection = '\\section{Projects}\n  \\resumeSubHeadingListStart\n';
    body.projects.forEach(proj => {
        projectsSection += `    \\resumeSubheading\n      {${proj.title}}{${proj.startDate} / ${proj.endDate}}\n      {${proj.technologies}}{}\n      \\resumeItemListStart\n`;
        proj.description.forEach(des => {
            projectsSection += `        \\resumeItem{${des}}\n`;
        });
        projectsSection += '      \\resumeItemListEnd\n';
    });
    projectsSection += '  \\resumeSubHeadingListEnd';
    content = content.replace(/\\section\{Projects\}/, projectsSection);

    // Update skills section    
    let skillsSection = `\\section{Skills}\n  \\resumeSubHeadingListStart\n    {${body.skills.join(', ')}}\n  \\resumeSubHeadingListEnd`;
    content = content.replace(/\{ Probability Theory, Web Design, Microsoft Excel, Microsoft Office\} \\\\/, `{${body.skills.join(', ')}} \\\\`);
    fs.writeFileSync(filePath, content, 'utf8');
}

const resumeController = {
    getResumeATS: async (req, res) => {
        try {
            res.status(200).json({ message: key });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    generateResume: async (req, res) => {
        const requiredFields = ['user', 'name', 'email', 'phone', 'linkedin', 'location', 'summary', 'education', 'experience', 'projects', 'skills'];
        for (let field of requiredFields) {
            if (!req.body[field]) {
                return res.status(400).json({ message: `${field} is required` });
            }
        }
        try {
            updateResumeTex(req.body);
            // putting the checkpoint
            console.log(req.body);
            await generatePDF(req.body.user);
            const pdf = path.resolve(`assets/tresume.pdf`);
            await new Promise(resolve => setTimeout(resolve, 3000));
            res.sendFile(pdf, (err) => {
                if (err) {
                    console.log(tag, "Error sending file:", err);
                    res.status(500).json({ message: "Error sending file" });
                } else {
                    console.log(tag, "Resume sent successfully!");
                    deleteFiles(req.body.user);
                }
            });
        } catch (error) {
            res.status(500).json({ message: error.message });
            console.log(tag,"Error: ",error);
        }
    },
    resumeScore: async (req, res) => {
        try {
            const response = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: "You are a resume professional ATS score calculator based on all the required sections like education, experience, projects, and skills. Decrease score if sections are missing accordingly or even if incomplete.",
                    },
                    {
                        role: "user",
                        content: "The following is a resume. Please provide an ATS score between 0 and 100. Only give the score number and a brief report about how to improve the resume." + req.body.resume,
                    },
                ],
                response_format: {
                    "type": "text"
                },
                temperature: 0,
                max_completion_tokens: 2048,
                top_p: 1,
                frequency_penalty: 0,
                presence_penalty: 0
            });

            const responseContent = response.choices[0].message.content;
            const [score, ...reportText] = responseContent.split('\n\n');
            const report = reportText.join('\n\n');

            const numericScore = score.replace(/\D/g, '');
            res.status(200).json({ score: numericScore, report: report.replace("Report: ", "").trim() });
        } catch (error) {
            console.log(tag,"Error: ",error);
            res.status(500).json({ message: error.message });
        }
    }
};

export { resumeController };