import React, { useState } from 'react';

const SkillsInput = ({ value = '', onChange }) => {
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  
  const predefinedSkills = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js',
    'TypeScript', 'Angular', 'Vue.js', 'SQL', 'NoSQL',
    'AWS', 'Docker', 'Kubernetes', 'Git', 'CI/CD',
    'Machine Learning', 'Data Analysis', 'DevOps', 'Agile'
  ];
  
  const selectedSkills = (value || '').split(',').filter(skill => skill.trim() !== '');
  
  const handleSkillSelect = (skill) => {
    if (typeof onChange === 'function') {
      const skills = new Set(selectedSkills);
      if (!skills.has(skill)) {
        skills.add(skill);
        onChange(Array.from(skills).join(','));
      }
      setIsOpen(false);
      setInputValue('');
    }
  };
  
  const handleCustomSkill = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      handleSkillSelect(inputValue.trim());
    }
  };
  
  const handleRemoveSkill = (skillToRemove) => {
    if (typeof onChange === 'function') {
      const updatedSkills = selectedSkills.filter(skill => skill !== skillToRemove);
      onChange(updatedSkills.join(','));
    }
  };
  
  const filteredSkills = predefinedSkills.filter(skill => 
    skill.toLowerCase().includes(inputValue.toLowerCase()) &&
    !selectedSkills.includes(skill)
  );

  return (
    <div className="form-control p-2" style={{ height: 'auto', minHeight: '38px' }}>
      <div className="d-flex flex-wrap gap-2 mb-2">
        {selectedSkills.map((skill, index) => (
          <span 
            key={index}
            className="badge bg-primary d-flex align-items-center"
            style={{ padding: '5px 10px', margin: '2px' }}
          >
            {skill}
            <button
              type="button"
              className="btn-close btn-close-white ms-2"
              style={{ fontSize: '0.7rem', padding: '2px' }}
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSkill(skill);
              }}
            ></button>
          </span>
        ))}
      </div>
      
      <div className="position-relative">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Search or add skills..."
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        
        {isOpen && (
          <div className="position-absolute start-0 w-100 bg-white border rounded shadow-sm" 
               style={{ maxHeight: '200px', overflowY: 'auto', zIndex: 1000, top: '100%' }}>
            {filteredSkills.length > 0 && (
              <div className="p-2">
                <div className="fw-bold text-muted small mb-2">Suggested Skills</div>
                {filteredSkills.map((skill, index) => (
                  <div
                    key={index}
                    className="px-3 py-1 cursor-pointer hover-bg-light small"
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleSkillSelect(skill)}
                  >
                    {skill}
                  </div>
                ))}
              </div>
            )}
            
            {inputValue.trim() && !predefinedSkills.includes(inputValue.trim()) && (
              <div className="p-2 border-top">
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none w-100 text-start"
                  onClick={handleCustomSkill}
                >
                  Add "{inputValue}" as new skill
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillsInput;