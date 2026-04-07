import { useState, useEffect } from 'react'
import api from './api'
import './App.css'

const getPatientName = (patient) => {
  if (patient.name && patient.name.length > 0) {
    const name = patient.name[0];
    const given = name.given && name.given.length > 0 ? name.given[0] : '';
    const family = name.family || '';
    return { given, family, full: `${given} ${family}`.trim() || 'Unknown' };
  }
  return { given: '?', family: '?', full: 'Unknown Patient' };
};

function App() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('Dashboard')
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    family: '',
    given: '',
    gender: 'unknown',
    birthDate: ''
  })
  const [submitLoading, setSubmitLoading] = useState(false)

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get('patients/');
      setPatients(response.data.results || response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching patients:', err);
      setError('Impossible de se connecter à l\'API. Vérifiez que le serveur Django est lancé et que les CORS sont configurés.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    
    const fhirPayload = {
      resourceType: "Patient",
      name: [{ family: formData.family, given: [formData.given] }],
      gender: formData.gender,
      birthDate: formData.birthDate
    };

    try {
      await api.post('patients/', fhirPayload);
      setIsModalOpen(false);
      setFormData({ family: '', given: '', gender: 'unknown', birthDate: '' });
      fetchPatients(); // Refresh the list
    } catch (err) {
      console.error('Error adding patient:', err);
      alert('Failed to add patient. Please check the form data.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleAddPatientClick = () => {
    setIsModalOpen(true);
  };

  const handleViewDetailsClick = (patient) => {
    const name = getPatientName(patient);
    alert(`Details for Patient: ${name.full}\nID: ${patient.id}\nGender: ${patient.gender}\nBirth Date: ${patient.birthDate}`);
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="logo-section">
          <div className="logo-icon">🧬</div>
          <h1>FHIR Patient Portal</h1>
        </div>
        <nav className="header-nav">
          <span className="status-badge" style={{ backgroundColor: error ? '#fef2f2' : '#dcfce7', color: error ? '#ef4444' : '#166534' }}>
            {error ? 'API Offline' : 'API Connected'}
          </span>
        </nav>
      </header>

      <main className="dashboard-main">
        <aside className="sidebar">
          <ul>
            {['Dashboard', 'Patients', 'Observations', 'Settings'].map(tab => (
              <li 
                key={tab} 
                className={activeTab === tab ? 'active' : ''}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </li>
            ))}
          </ul>
        </aside>

        <section className="content">
          {activeTab !== 'Dashboard' && activeTab !== 'Patients' ? (
            <div className="empty-state">
              <h2>{activeTab} Module</h2>
              <p>This section is under construction.</p>
            </div>
          ) : (
            <>
              <div className="content-header">
            <h2>Patient Directory</h2>
            <button className="btn-primary" onClick={handleAddPatientClick}>+ Add Patient</button>
          </div>

          {loading ? (
            <div className="loading-state">Loading medical records...</div>
          ) : error ? (
            <div className="error-card">
              <h3>Connection Error</h3>
              <p>{error}</p>
              <button className="btn-primary" onClick={() => window.location.reload()} style={{marginTop: '1rem'}}>Retry Connection</button>
            </div>
          ) : (
            <div className="patient-grid">
              {patients.map((patient) => {
                const nameInfo = getPatientName(patient);
                return (
                <div key={patient.id} className="patient-card">
                  <div className="patient-avatar">
                    {nameInfo.given.charAt(0)}{nameInfo.family.charAt(0)}
                  </div>
                  <div className="patient-info">
                    <h3>{nameInfo.full}</h3>
                    <p className="gender-tag">{patient.gender || 'Unknown'}</p>
                    <p className="birth-date">Born: {patient.birthDate ? new Date(patient.birthDate).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div className="card-actions">
                    <button className="btn-text" onClick={() => handleViewDetailsClick(patient)}>View Details</button>
                  </div>
                </div>
                );
              })}
              {patients.length === 0 && !error && (
                <div className="empty-state">No patients found. Add your first patient to get started.</div>
              )}
            </div>
          )}
          </>
          )}
        </section>
      </main>

      {/* Add Patient Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Add New Patient</h2>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label>First Name (Given)</label>
                <input type="text" name="given" className="input-field" value={formData.given} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Last Name (Family)</label>
                <input type="text" name="family" className="input-field" value={formData.family} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" className="input-field" value={formData.gender} onChange={handleInputChange}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" name="birthDate" className="input-field" value={formData.birthDate} onChange={handleInputChange} required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Saving...' : 'Save Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
