import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/cv-generator.css';

const CVGenerator = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [template, setTemplate] = useState('modern');
  const [additionalInfo, setAdditionalInfo] = useState({
    certifications: '',
    projects: '',
    languages: '',
  });

  const generateCVPDF = () => {
    if (!user) {
      addNotification('User data not found', 'error');
      return;
    }

    try {
      // Create HTML content for CV
      const cvContent = createCVHTML(user, template, additionalInfo);
      
      // Create a new window and print to PDF
      const printWindow = window.open('', '', 'height=600,width=800');
      printWindow.document.write(cvContent);
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.print();
        addNotification('CV ready to download. Check your print dialog!', 'success');
      }, 250);
    } catch (error) {
      addNotification('Failed to generate CV: ' + error.message, 'error');
    }
  };

  const createCVHTML = (user, template, info) => {
    const templateStyle = template === 'modern' ? getModernStyle() : getClassicStyle();
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${user.name} - CV</title>
        <style>
          ${templateStyle}
        </style>
      </head>
      <body>
        <div class="cv-container">
          <!-- Header -->
          <div class="cv-header">
            <h1 class="cv-name">${user.name}</h1>
            <div class="cv-contact">
              ${user.email ? `<span>📧 ${user.email}</span>` : ''}
              ${user.phone ? `<span>📱 ${user.phone}</span>` : ''}
              ${user.location ? `<span>📍 ${user.location}</span>` : ''}
            </div>
          </div>

          <!-- Professional Summary -->
          ${user.bio ? `
            <div class="cv-section">
              <h2 class="section-title">Professional Summary</h2>
              <p class="section-content">${user.bio}</p>
            </div>
          ` : ''}

          <!-- Experience -->
          ${user.experience ? `
            <div class="cv-section">
              <h2 class="section-title">Professional Experience</h2>
              <div class="section-content">
                <p><strong>${user.experience} years of experience</strong> in the field</p>
              </div>
            </div>
          ` : ''}

          <!-- Skills -->
          ${user.skills && user.skills.length > 0 ? `
            <div class="cv-section">
              <h2 class="section-title">Skills</h2>
              <div class="cv-skills">
                ${user.skills.map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Languages -->
          ${info.languages ? `
            <div class="cv-section">
              <h2 class="section-title">Languages</h2>
              <div class="section-content">${info.languages}</div>
            </div>
          ` : ''}

          <!-- Certifications -->
          ${info.certifications ? `
            <div class="cv-section">
              <h2 class="section-title">Certifications</h2>
              <div class="section-content">${info.certifications}</div>
            </div>
          ` : ''}

          <!-- Projects -->
          ${info.projects ? `
            <div class="cv-section">
              <h2 class="section-title">Notable Projects</h2>
              <div class="section-content">${info.projects}</div>
            </div>
          ` : ''}

          <div class="cv-footer">
            <p>Generated on ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const getModernStyle = () => `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .cv-container {
      max-width: 8.5in;
      height: 11in;
      margin: 0 auto;
      padding: 0.5in;
      background: white;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
    }
    .cv-header {
      border-bottom: 3px solid #667eea;
      padding-bottom: 15px;
      margin-bottom: 20px;
    }
    .cv-name {
      color: #667eea;
      font-size: 28px;
      margin-bottom: 8px;
    }
    .cv-contact {
      display: flex;
      gap: 20px;
      font-size: 12px;
      color: #666;
    }
    .cv-contact span {
      display: inline-block;
    }
    .cv-section {
      margin-bottom: 18px;
    }
    .section-title {
      color: #667eea;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-left: 4px solid #667eea;
      padding-left: 10px;
      margin-bottom: 10px;
      font-weight: 600;
    }
    .section-content {
      font-size: 12px;
      line-height: 1.5;
      margin-left: 14px;
    }
    .cv-skills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-left: 14px;
    }
    .skill-badge {
      background: #f0f4ff;
      color: #667eea;
      padding: 4px 10px;
      border-radius: 15px;
      font-size: 11px;
      border: 1px solid #667eea;
    }
    .cv-footer {
      text-align: center;
      font-size: 10px;
      color: #999;
      margin-top: 30px;
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
  `;

  const getClassicStyle = () => `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      line-height: 1.8;
      color: #000;
    }
    .cv-container {
      max-width: 8.5in;
      height: 11in;
      margin: 0 auto;
      padding: 0.75in 1in;
      background: white;
    }
    .cv-header {
      text-align: center;
      border-bottom: 2px solid #000;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .cv-name {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 6px;
    }
    .cv-contact {
      font-size: 11px;
      display: flex;
      justify-content: center;
      gap: 15px;
    }
    .cv-contact span {
      display: inline-block;
    }
    .cv-section {
      margin-bottom: 15px;
    }
    .section-title {
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
      border-bottom: 1px solid #000;
      padding-bottom: 4px;
      margin-bottom: 8px;
    }
    .section-content {
      font-size: 11px;
      line-height: 1.6;
      margin-left: 10px;
    }
    .cv-skills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-left: 10px;
    }
    .skill-badge {
      font-size: 11px;
      padding: 2px 6px;
    }
    .cv-footer {
      text-align: center;
      font-size: 9px;
      margin-top: 25px;
      border-top: 1px solid #000;
      padding-top: 8px;
    }
  `;

  return (
    <div className="cv-generator-page">
      <div className="cv-generator-container">
        <div className="cv-generator-header">
          <h1>📄 Generate Your CV</h1>
          <p>Create a professional CV from your profile information</p>
        </div>

        <div className="cv-generator-content">
          <div className="cv-section-left">
            <div className="settings-section">
              <h3>CV Template</h3>
              <div className="template-options">
                <label className="template-radio">
                  <input
                    type="radio"
                    name="template"
                    value="modern"
                    checked={template === 'modern'}
                    onChange={(e) => setTemplate(e.target.value)}
                  />
                  <span>Modern (Blue & Purple)</span>
                </label>
                <label className="template-radio">
                  <input
                    type="radio"
                    name="template"
                    value="classic"
                    checked={template === 'classic'}
                    onChange={(e) => setTemplate(e.target.value)}
                  />
                  <span>Classic (Black & White)</span>
                </label>
              </div>
            </div>

            <div className="settings-section">
              <h3>Additional Information</h3>
              <div className="form-group">
                <label>Languages</label>
                <textarea
                  value={additionalInfo.languages}
                  onChange={(e) => setAdditionalInfo({...additionalInfo, languages: e.target.value})}
                  placeholder="e.g., English (Native), Spanish (Fluent), French (Basic)"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Certifications & Licenses</label>
                <textarea
                  value={additionalInfo.certifications}
                  onChange={(e) => setAdditionalInfo({...additionalInfo, certifications: e.target.value})}
                  placeholder="e.g., AWS Certified Solutions Architect, Microsoft Azure Administrator"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Notable Projects</label>
                <textarea
                  value={additionalInfo.projects}
                  onChange={(e) => setAdditionalInfo({...additionalInfo, projects: e.target.value})}
                  placeholder="e.g., Built e-commerce platform handling 10k+ users, Led team of 5 developers"
                  rows="3"
                />
              </div>

              <button onClick={generateCVPDF} className="generate-btn">
                💾 Download CV as PDF
              </button>
            </div>
          </div>

          <div className="cv-section-right">
            <div className="cv-preview">
              <h3>Preview</h3>
              <div className="preview-content">
                <div className="preview-header">
                  <div className="preview-name">{user?.name || 'Your Name'}</div>
                  <div className="preview-contact">
                    {user?.email && <span>{user.email}</span>}
                    {user?.phone && <span>•</span>}
                    {user?.phone && <span>{user.phone}</span>}
                  </div>
                </div>

                {user?.bio && (
                  <div className="preview-section">
                    <div className="preview-title">Professional Summary</div>
                    <div className="preview-text">{user.bio}</div>
                  </div>
                )}

                {user?.skills && user.skills.length > 0 && (
                  <div className="preview-section">
                    <div className="preview-title">Skills</div>
                    <div className="preview-skills">
                      {user.skills.map((skill, idx) => (
                        <span key={idx} className="preview-skill">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVGenerator;
