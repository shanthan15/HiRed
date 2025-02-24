import React, { useState } from "react";
import { motion } from "framer-motion";
import pdfToText from 'react-pdftotext';
import axios from 'axios';

export default function ResumeScanner() {
  const [file, setFile] = useState(null);
  const [score, setScore] = useState(null);
  const [improvements, setImprovements] = useState([]);
  const [report, setReport] = useState("");
  const [res, setRes] = useState("");


  const handleFileUpload = async (event) => {
    const uploadedFile = event.target.files[0];
    setFile(uploadedFile);
    analyzeResume(uploadedFile);
    const resume = await pdfToText(uploadedFile);
    const data = {resume: resume};
    console.log(data);
    axios.post('http://localhost:3001/resumes/', data)
    .then((response) => {
      setScore(response.data.score);
      setReport(response.data.report);  
    })
  };

  const analyzeResume = (file) => {
    setTimeout(() => {
      if (file.type !== "application/pdf") {
        alert("Please upload a PDF file.");
        setFile(null);
        return;
      }

      // Mock parsing of PDF file (Replace with actual PDF parsing logic)
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        setImprovements([
          "Add more keywords related to the job description.",
          "Optimize formatting for better readability.",
          "Include a stronger summary statement.",
        ]);
      };
      reader.readAsText(file);
      setReport("Your resume is fairly optimized but can be improved by enhancing keyword density and readability.");
    }, 2000);} catch (error) {
      console.error("Error analyzing resume:", error);
    }
  };

  return (
    <div>
       <div className="right-content" style={{background:"none", textAlign:"left"}}>
       <div className="right-content-header" style={{background:"none"}} data-aos="fade-right">
       <div className="container d-flex flex-column align-items-center p-4">
      <div className="card shadow-lg w-50 p-4">
        <div className="card-body text-center">
          <h2 className="card-title">ATS Resume Checker</h2>
          <input type="file" className="form-control mt-3" accept=".pdf,.doc,.docx" onChange={handleFileUpload} />
          {file && <p className="text-muted mt-2">Uploaded: {file.name}</p>}
          
          {score !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mt-3"
            >
              <p className="fw-bold">ATS Score: {score}%</p>
              <div className="progress mb-3">
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{ width: `${score}%`, backgroundColor:"black" }}
                  aria-valuenow={score}
                  aria-valuemin="0"
                  aria-valuemax="100"
                ></div>
              </div>
              {/* <h3 className="h5" style={{textAlign:"left"}}>Improvements:</h3>
              <ul className="list-group-flush" style={{textAlign:"left"}}>
                {improvements.map((imp, index) => (
                  <li key={index} className="">{imp}</li>
                ))}
              </ul> */}
              <h3 className="h5 mt-3" style={{textAlign:"left"}}>Report:</h3>
              <p className="text-muted" style={{textAlign:"left"}}>{report}</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
        </div>
        </div>
    </div>
    
  );
}