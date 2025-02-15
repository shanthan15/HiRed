import mongoose from 'mongoose';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs';
import latex from 'node-latex';




const tag = "[resumeController]:";
// const Resume = mongoose.model('Resume');
dotenv.config();
const key = process.env.OPENAI_API_KEY;


//TODO:CICD - # Install pdflatex using TeX Live (for Linux) - sudo apt-get install texlive-latex-base

// make sure to install pdflatex from : https://miktex.org/download
const generatePDF = async () => {
  console.log(tag,"Generating PDF...");

  const input = fs.createReadStream('controllers/resume.tex');
  const output = fs.createWriteStream('controllers/resume.pdf');
  const pdf = latex(input);
  pdf.pipe(output);
  pdf.on('error', err => console.error(err));
  pdf.on('finish', () => console.log(tag,'PDF generated successfully!'));

}


const resumeController = {
    getResumeATS: async (req, res) => {
        try {
        await generatePDF();
        res.status(200).json({ message: key});
        } catch (error) {
        res.status(500).json({ message: error.message });
        }
    },


    };

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// const completion = openai.chat.completions.create({
//   model: "gpt-4o-mini",
//   store: true,
//   messages: [
//     {"role": "user", "content": "write a haiku about ai"},
//   ],
// });

// completion.then((result) => console.log(result.choices[0].message));



export { resumeController };