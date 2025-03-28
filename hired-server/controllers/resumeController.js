import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';
import latex from 'node-latex';
import path from 'path';

const tag = "[resumeController]:";
dotenv.config();

const tag = "[resumeController]:";
dotenv.config();
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const generatePDF = async (name) => {
  console.log("Generating PDF...");

  const input = fs.createReadStream(`assets/tresume.tex`);
  const pdf = latex(input);


  const chunks = [];
  pdf.on('data', (chunk) => chunks.push(chunk));
  pdf.on('error', (err) => console.error("PDF generation error:", err));
  pdf.on('finish', () => {
    const pdfBuffer = Buffer.concat(chunks);

    // Write to the first location

    // Write to the first location
    fs.writeFileSync(`assets/tresume.pdf`, pdfBuffer);

    // Write to the second location

    // Write to the second location
    fs.writeFileSync(`../hired/src/assets/resume.pdf`, pdfBuffer);
  });
}

export const deleteFiles = (name) => {
  fs.rmSync(`assets/tresume.tex`, { force: true });
  fs.rmSync(`assets/tresume.pdf`, { force: true });
};

const updateResumeTex = (body) => {
    // const userFilePath = `assets/${body.user.replace(/\s+/g, '_').toLowerCase()}_resume.tex`;
    const userFilePath = `assets/tresume.tex`;
    fs.copyFileSync('assets/resume.tex', userFilePath);
    // const filePath = `assets/${body.user}_resume.tex`;
    const filePath = `assets/tresume.tex`;
    let content = fs.readFileSync(filePath, 'utf8');

    // Replace placeholders with data from the request body
    content = content.replace(/\\textbf{\\Huge \\scshape .+}/, `\\textbf{\\Huge \\scshape ${body.Name}}`);
    content = content.replace(/\\small \+1 \d{3}-\d{3}-\d{4}/, `\\small ${body.Phone}`);
    content = content.replace(/\\href{mailto:[^}]+}{[^}]+}/, `\\href{mailto:${body.Email}}{${body.Email}}`);
    content = content.replace(/linkedin\.com\/in\/[^}]+/, `${body.LinkedIn}`);
    content = content.replace(/\\small Halifax/, `\\small ${body.Location}`);
    content = content.replace(/\\section\{Professional Summary\}[^}]+\}/, `\\section{Professional Summary}\n{${body.Summary}}`);
    // Replace placeholders with data from the request body
    content = content.replace(/\\textbf{\\Huge \\scshape .+}/, `\\textbf{\\Huge \\scshape ${body.Name}}`);
    content = content.replace(/\\small \+1 \d{3}-\d{3}-\d{4}/, `\\small ${body.Phone}`);
    content = content.replace(/\\href{mailto:[^}]+}{[^}]+}/, `\\href{mailto:${body.Email}}{${body.Email}}`);
    content = content.replace(/linkedin\.com\/in\/[^}]+/, `${body.LinkedIn}`);
    content = content.replace(/\\small Halifax/, `\\small ${body.Location}`);
    content = content.replace(/\\section\{Professional Summary\}[^}]+\}/, `\\section{Professional Summary}\n{${body.Summary}}`);

    // Ensure Education is an array
    let educationSection = '\\section{Education}\n  \\resumeSubHeadingListStart\n \\resumeSubheading\n';
    const educationArray = Array.isArray(body.Education) ? body.Education : [body.Education]; // Convert to array if not already an array
    
    educationArray.forEach(edu => {
        educationSection += `    \{${edu.Institution}}{${edu.Location}}\n{}{${edu.Duration}}\n`;
    });

    educationSection += '  \\resumeSubHeadingListEnd';
    content = content.replace(/\\section\{Education\}\s+\\resumeSubHeadingListStart\s+\\resumeSubheading\s+\{[^}]+\}\{[^}]+\}\s+\{\}\{[^}]+\}\s+\\resumeSubHeadingListEnd/, educationSection);
    // Ensure Education is an array
    let educationSection = '\\section{Education}\n  \\resumeSubHeadingListStart\n \\resumeSubheading\n';
    const educationArray = Array.isArray(body.Education) ? body.Education : [body.Education]; // Convert to array if not already an array
    
    educationArray.forEach(edu => {
        educationSection += `    \{${edu.Institution}}{${edu.Location}}\n{}{${edu.Duration}}\n`;
    });

    educationSection += '  \\resumeSubHeadingListEnd';
    content = content.replace(/\\section\{Education\}\s+\\resumeSubHeadingListStart\s+\\resumeSubheading\s+\{[^}]+\}\{[^}]+\}\s+\{\}\{[^}]+\}\s+\\resumeSubHeadingListEnd/, educationSection);

   // Update experience section
let experienceSection = '\\section{Experience}\n  \\resumeSubHeadingListStart\n';
const experienceArray = Array.isArray(body.Experience) ? body.Experience : [body.Experience];
experienceArray.forEach(exp => {
   // Update experience section
let experienceSection = '\\section{Experience}\n  \\resumeSubHeadingListStart\n';
const experienceArray = Array.isArray(body.Experience) ? body.Experience : [body.Experience];
experienceArray.forEach(exp => {
    experienceSection += `    \\resumeSubheading\n      {${exp.Company}}{${exp.Duration}}\n      {${exp.Title}}{${exp.Location}}\n      \\resumeItemListStart\n`;

    // Handle both string and array for responsibilities
    if (Array.isArray(exp.Responsibilities)) {
        exp.Responsibilities.forEach(resp => {
            experienceSection += `        \\resumeItem{${resp}}\n`;
        });
    } else if (typeof exp.Responsibilities === 'string') {
        experienceSection += `        \\resumeItem{${exp.Responsibilities}}\n`;
    }


    // Handle both string and array for responsibilities
    if (Array.isArray(exp.Responsibilities)) {
        exp.Responsibilities.forEach(resp => {
            experienceSection += `        \\resumeItem{${resp}}\n`;
        });
    } else if (typeof exp.Responsibilities === 'string') {
        experienceSection += `        \\resumeItem{${exp.Responsibilities}}\n`;
    }

    experienceSection += '      \\resumeItemListEnd\n';
});
experienceSection += '  \\resumeSubHeadingListEnd';
content = content.replace(/\\section\{Experience\}/, experienceSection);
});
experienceSection += '  \\resumeSubHeadingListEnd';
content = content.replace(/\\section\{Experience\}/, experienceSection);

// Update projects section
let projectsSection = '\\section{Projects}\n  \\resumeSubHeadingListStart\n';
const projectsArray = Array.isArray(body.Projects) ? body.Projects : [body.Projects];
projectsArray.forEach(proj => {
// Update projects section
let projectsSection = '\\section{Projects}\n  \\resumeSubHeadingListStart\n';
const projectsArray = Array.isArray(body.Projects) ? body.Projects : [body.Projects];
projectsArray.forEach(proj => {
    const technologies = Array.isArray(proj.Technologies) ? proj.Technologies.join(', ') : proj.Technologies;
    projectsSection += `    \\resumeSubheading\n      {${proj.Project}}{${proj.Durations}}\n      {${technologies}}{}\n      \\resumeItemListStart\n`;

    // Handle both string and array for project descriptions
    if (Array.isArray(proj.Description)) {
        proj.Description.forEach(des => {
            projectsSection += `        \\resumeItem{${des}}\n`;
        });
    } else if (typeof proj.Description === 'string') {
        projectsSection += `        \\resumeItem{${proj.Description}}\n`;
    }


    // Handle both string and array for project descriptions
    if (Array.isArray(proj.Description)) {
        proj.Description.forEach(des => {
            projectsSection += `        \\resumeItem{${des}}\n`;
        });
    } else if (typeof proj.Description === 'string') {
        projectsSection += `        \\resumeItem{${proj.Description}}\n`;
    }

    projectsSection += '      \\resumeItemListEnd\n';
});
projectsSection += '  \\resumeSubHeadingListEnd';
content = content.replace(/\\section\{Projects\}/, projectsSection);
});
projectsSection += '  \\resumeSubHeadingListEnd';
content = content.replace(/\\section\{Projects\}/, projectsSection);


    // Update skills section    
    let skillsContent = Array.isArray(body.Skills) ? body.Skills.join(', ') : body.Skills;
    let skillsSection = `\\section{Skills}\n  \\resumeSubHeadingListStart\n    {${skillsContent}}\n  \\resumeSubHeadingListEnd`;
    content = content.replace(/\{ Probability Theory, Web Design, Microsoft Excel, Microsoft Office\} \\\\/, `{${skillsContent}} \\\\`);
    fs.writeFileSync(filePath, content, 'utf8');
}

export const getLinkedinProfile = async (req, res) => {
  const token = process.env.REACT_APP_PROXYCURL_TOKEN;
  const URL = process.env.REACT_APP_PROXYCURL_URL;

  try {
    const response = await axios.get(`${URL}${req.body.linkedin}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    res.status(200).json(response.data);
    console.log("[resumeController]:", response.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
    console.log("[resumeController]: Error: ", error);
  }
};

export const getResumeATS = async (req, res) => {
  try {
    res.status(200).json({ message: "ATS endpoint works" }); // Placeholder
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const generateResume = async (req, res) => {
  const requiredFields = ['user', 'name', 'email', 'phone', 'linkedin', 'location', 'summary', 'education', 'experience', 'projects', 'skills'];
  for (let field of requiredFields) {
              if (!req.body[field]) {
                  return res.status(400).json({ message: `${field} is required` });
              }
          }
          try{
              const prompt = `
              The following data is from a resume form submission. 
              Please convert it into ATS-friendly content with well-structured and professional wording for each section. don't add additional fields. Don't change the field names. please give me the data back in json format. 
              
              Name: ${req.body.name}
              Email: ${req.body.email}
              Phone: ${req.body.phone}
              LinkedIn: ${req.body.linkedin}
              Location: ${req.body.location}
              Summary: ${req.body.summary}
      
              Education:
              ${req.body.education.map(edu => `${edu.institution}, ${edu.location}, ${edu.startDate} - ${edu.endDate}`).join('\n')}
      
              Experience:
              ${req.body.experience.map(exp => `${exp.organization}, ${exp.role}, ${exp.location}, ${exp.startDate} - ${exp.endDate}, Responsibilities: ${exp.responsibilities.join('; ')}`).join('\n')}
      
              Projects:
              ${req.body.projects.map(proj => `${proj.title}, Technologies: ${proj.technologies}, ${proj.startDate} - ${proj.endDate}, Description: ${proj.description.join('; ')}`).join('\n')}
      
              Skills:
              ${req.body.skills.join(', ')}
              
              Please return the formatted resume content in a structured way, maintaining the same section headers.
              `;
              // Call OpenAI API to generate optimized resume content
          const response = await openai.chat.completions.create({
              model: "gpt-4o-mini",
              messages: [
                  { role: "system", content: "You are a professional resume writer skilled in creating ATS-friendly resumes. Create ATS friendly content. Your response should have name, email, phone, linkedin, location, summary, education, institution, location, duration, experience, company, title, location, duration, responsibilities, projects, project, technologies, durations, description, and skills. Always provide the response in a well-formatted JSON format." },
                  { role: "user", content: prompt }
              ],
              temperature: 0.7,
              max_tokens: 1500
          });
  
          // Extract the optimized content
          const optimizedContent = response.choices[0].message.content;
          const cleanedContent = optimizedContent.replace(/```json|```/g, '').trim();
  
          const resumeData = JSON.parse(cleanedContent);
          updateResumeTex(resumeData);
      
          await generatePDF(req.body.user);
  
          const pdf = path.resolve(`assets/tresume.pdf`);
  
          await new Promise(resolve => setTimeout(resolve, 10000));
  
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
      }

export const resumeScore = async (req, res) => {
  const ai = injectedOpenAI || openai;
  try {
    const response = await ai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a resume professional ATS score calculator..."
        },
        {
          role: "user",
          content: "The following is a resume. Please provide an ATS score between 0 and 100. Only give the score number and a brief report..." + req.body.resume,
        }
      ],
      temperature: 0,
      max_tokens: 2048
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