import React, { useState } from 'react';

const DocuVerity = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileChange = (e) => {
    handleFiles(Array.from(e.target.files));
  };

  const handleFiles = (newFiles) => {
    const filtered = newFiles.filter(f => 
      ['application/pdf', 'image/jpeg', 'image/png'].includes(f.type)
    );
    setFiles(filtered);
    setError(null);
    setReport(null);
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
  };

  const analyzeDocuments = async () => {
    if (files.length === 0) {
      setError('Please upload at least one document');
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const documents = [];

      for (const file of files) {
        const base64 = await convertToBase64(file);
        const mediaType = file.type === 'application/pdf' ? 'application/pdf' : 
                          file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';

        documents.push({
          fileName: file.name,
          type: file.type === 'application/pdf' ? 'pdf' : 'image',
          mediaType: mediaType,
          base64: base64
        });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          documents,
          fileCount: files.length
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error ${response.status}`);
      }

      const analysisReport = await response.json();
      setReport(analysisReport);
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Request timed out. The analysis took too long. Please try again.');
      } else {
        setError(err.message || 'Error analyzing documents');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    const dataStr = JSON.stringify(report, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `forensic-report-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f1419', color: '#e0e0e0', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '1rem' }}>
            <div style={{ width: '40px', height: '40px', background: '#4f46e5', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '20px' }}>
              ✓
            </div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '600' }}>DocuVerity</h1>
          </div>
          <p style={{ margin: '8px 0 0', color: '#999', fontSize: '14px' }}>FORENSIC AUDIT SYSTEM v2.1</p>
          <p style={{ margin: '12px 0 0', color: '#666', fontSize: '13px' }}>Upload financial records or identity documents. Our AI auditor verifies arithmetic, KYC invariants, detects forgery artifacts, and cross-references data between documents.</p>
        </div>

        {/* Upload Area */}
        {!report && (
          <div style={{ marginBottom: '2rem' }}>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              style={{
                border: '2px dashed #444',
                borderRadius: '12px',
                padding: '3rem 2rem',
                textAlign: 'center',
                cursor: 'pointer',
                background: '#1a1f26',
                transition: 'all 0.3s ease'
              }}
              onClick={() => document.getElementById('file-input').click()}
            >
              <div style={{ fontSize: '40px', marginBottom: '1rem', color: '#666' }}>📤</div>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: '#e0e0e0' }}>Drop document for analysis</h3>
              <p style={{ margin: '0', color: '#999', fontSize: '13px' }}>Supports PDF, JPEG, PNG</p>
              <input
                id="file-input"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>
                  {files.length} file{files.length > 1 ? 's' : ''} selected
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {files.map((file, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#1a1f26', padding: '12px', borderRadius: '8px', border: '0.5px solid #333' }}>
                      <span style={{ fontSize: '13px' }}>📄 {file.name}</span>
                      <button
                        onClick={() => removeFile(idx)}
                        style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '16px' }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ marginTop: '2rem', display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={analyzeDocuments}
                disabled={files.length === 0 || loading}
                style={{
                  padding: '12px 32px',
                  background: files.length > 0 && !loading ? '#4f46e5' : '#333',
                  color: '#e0e0e0',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: files.length > 0 && !loading ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                {loading ? 'Analyzing...' : '🔍 Analyze Document'}
              </button>
            </div>

            {/* Add Multiple Files Note */}
            {files.length === 0 && (
              <div style={{ marginTop: '1.5rem', padding: '12px', background: '#1a1f26', borderRadius: '8px', border: '0.5px solid #333', fontSize: '13px', color: '#999' }}>
                💡 Add 2+ files to enable Comparative Forensic Analysis (e.g., Detect reused templates across multiple files).
              </div>
            )}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div style={{ padding: '1rem', background: '#3d1a1a', border: '0.5px solid #8b3a3a', borderRadius: '8px', color: '#ff6b6b', marginBottom: '2rem', fontSize: '13px' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Report Display */}
        {report && (
          <div>
            {/* Verdict Banner */}
            <div style={{ marginBottom: '2rem', padding: '2rem', background: report.verdict === 'FORGED' ? '#3d1a1a' : report.verdict === 'SUSPICIOUS' ? '#3d2d1a' : '#1a3d1a', border: `0.5px solid ${report.verdict === 'FORGED' ? '#8b3a3a' : report.verdict === 'SUSPICIOUS' ? '#8b7a3a' : '#3a8b3a'}`, borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: report.verdict === 'FORGED' ? '#ff6b6b' : report.verdict === 'SUSPICIOUS' ? '#ffa940' : '#52c41a' }}>
                  {report.verdict}
                </h2>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: report.verdict === 'FORGED' ? '#ff6b6b' : report.verdict === 'SUSPICIOUS' ? '#ffa940' : '#52c41a' }}>
                  {report.confidenceScore}%
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#999', lineHeight: '1.6' }}>{report.executiveSummary}</p>
            </div>

            {/* Issuer Analysis */}
            {report.issuerAnalysis && (
              <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#1a1f26', border: '0.5px solid #333', borderRadius: '12px' }}>
                <h3 style={{ margin: '0 0 1rem', fontSize: '16px', fontWeight: '600', color: '#e0e0e0' }}>🏢 Corporate Identity Verification</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px' }}>IDENTIFIED ISSUER</div>
                    <div style={{ fontSize: '14px', color: '#e0e0e0' }}>{report.issuerAnalysis.identifiedIssuer}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px' }}>JURISDICTION / REGION</div>
                    <div style={{ fontSize: '14px', color: '#e0e0e0' }}>{report.issuerAnalysis.identifiedRegion}</div>
                  </div>
                </div>
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '0.5px solid #333' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#999' }}>TEMPLATE ANALYSIS</div>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: report.issuerAnalysis.templateMatchStatus === 'CONSISTENT' ? '#52c41a' : report.issuerAnalysis.templateMatchStatus === 'INCONSISTENT' ? '#ff6b6b' : '#ffa940' }}>
                      {report.issuerAnalysis.templateMatchStatus}
                    </div>
                  </div>
                  <p style={{ margin: '0', fontSize: '13px', color: '#999', lineHeight: '1.6' }}>{report.issuerAnalysis.details}</p>
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>Match Confidence: {report.issuerAnalysis.confidence}%</div>
                </div>
              </div>
            )}

            {/* Individual Document Findings */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '16px', fontWeight: '600', color: '#e0e0e0' }}>📋 Individual Document Findings</h3>
              <div style={{ display: 'grid', gridTemplateColumns: files.length > 1 ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                {report.individualAnalyses.map((doc, idx) => (
                  <div key={idx} style={{ padding: '1rem', background: '#1a1f26', border: `2px solid ${doc.verdict === 'FORGED' ? '#8b3a3a' : doc.verdict === 'SUSPICIOUS' ? '#8b7a3a' : '#3a8b3a'}`, borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: '#999' }}>{doc.docType}</div>
                        <div style={{ fontSize: '13px', color: '#e0e0e0', marginTop: '2px' }}>{doc.fileName}</div>
                      </div>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: doc.verdict === 'FORGED' ? '#ff6b6b' : doc.verdict === 'SUSPICIOUS' ? '#ffa940' : '#52c41a', textAlign: 'right' }}>
                        {doc.verdict}
                      </div>
                    </div>
                    <div style={{ margin: '12px 0', background: '#333', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ background: doc.riskScore > 70 ? '#ff6b6b' : doc.riskScore > 40 ? '#ffa940' : '#52c41a', height: '100%', width: `${doc.riskScore}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#999', marginBottom: '8px' }}>
                      <span>Risk Score</span>
                      <span>{doc.riskScore}/100</span>
                    </div>
                    <p style={{ margin: '0', fontSize: '12px', color: '#999', lineHeight: '1.5' }}>{doc.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Analysis Sections */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '16px', fontWeight: '600', color: '#e0e0e0' }}>🔍 Detailed Analysis</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {report.analysisSections.map((section, idx) => (
                  <div key={idx} style={{ padding: '1.5rem', background: '#1a1f26', border: '0.5px solid #333', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h4 style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#e0e0e0' }}>{section.title}</h4>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: section.score > 70 ? '#52c41a' : section.score > 40 ? '#ffa940' : '#ff6b6b' }}>
                        Score: {section.score}/100
                      </div>
                    </div>
                    <p style={{ margin: '0 0 1rem', fontSize: '12px', color: '#999', lineHeight: '1.6' }}>{section.summary}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {section.findings.map((finding, fidx) => (
                        <div key={fidx} style={{ paddingLeft: '12px', borderLeft: `3px solid ${finding.severity === 'CRITICAL' ? '#ff6b6b' : finding.severity === 'HIGH' ? '#ffa940' : finding.severity === 'MEDIUM' ? '#faad14' : '#d4d4d8'}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                            <span style={{ fontSize: '12px', fontWeight: '600', color: '#e0e0e0' }}>{finding.title}</span>
                            <span style={{ fontSize: '10px', fontWeight: '600', color: finding.severity === 'CRITICAL' ? '#ff6b6b' : finding.severity === 'HIGH' ? '#ffa940' : finding.severity === 'MEDIUM' ? '#faad14' : '#d4d4d8' }}>
                              {finding.severity}
                            </span>
                          </div>
                          <p style={{ margin: '0', fontSize: '11px', color: '#999', lineHeight: '1.5' }}>{finding.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', paddingBottom: '2rem' }}>
              <button
                onClick={downloadReport}
                style={{
                  padding: '12px 24px',
                  background: '#4f46e5',
                  color: '#e0e0e0',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                📥 Download Report
              </button>
              <button
                onClick={() => {
                  setReport(null);
                  setFiles([]);
                }}
                style={{
                  padding: '12px 24px',
                  background: '#333',
                  color: '#e0e0e0',
                  border: '0.5px solid #555',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                ➕ Analyze Another
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: 'center', paddingTop: '2rem', borderTop: '0.5px solid #333', color: '#666', fontSize: '12px' }}>
          <p style={{ margin: '0' }}>SECURE ENCLAVE // DOCUVERITY INC. // 2026</p>
        </div>
      </div>
    </div>
  );
};

export default DocuVerity;
