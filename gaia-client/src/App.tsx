import { useState, useEffect } from 'react';
import './index.css';
import logo from './assets/logo.svg';

const API_BASE_URL = 'https://localhost:7218/api/operations';

interface HistoryRecord {
  id: number;
  operationName: string;
  fieldA: string;
  fieldB: string;
  result: string;
  executionDate: string;
}

interface CalculationResponse {
  result: string;
  lastThreeOperations: HistoryRecord[];
  currentMonthCount: number;
}

function App() {
  const [operations, setOperations] = useState<string[]>([]);
  const [selectedOperation, setSelectedOperation] = useState('');
  const [fieldA, setFieldA] = useState('');
  const [fieldB, setFieldB] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [monthCount, setMonthCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false); 

  useEffect(() => {
    fetch(`${API_BASE_URL}/list`)
      .then(res => res.json())
      .then(data => {
        setOperations(data);
        if (data.length > 0) setSelectedOperation(data[0]);
      })
      .catch(err => console.error('Failed to fetch operations:', err));
  }, []);

  const handleCalculate = async () => {
    setError(null);

    if (!fieldA || !fieldB) {
      setError('Please fill in both fields');
      return;
    }
    if (!selectedOperation) {
      setError('Please select an operation');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fieldA, fieldB, operationName: selectedOperation })
      });

    const data = await response.json();

    if (!response.ok) {     
      throw new Error(data.Message || data.message || 'Calculation failed');
    }

  
    const result = data as CalculationResponse;

      setResult(result.result);
      setHistory(result.lastThreeOperations);
      setMonthCount(result.currentMonthCount);

    } catch (err: any) {
      setError(err.message);
      setResult(null);
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <div className="gaia-container">
      <img src={logo} alt="בנק מזרחי טפחות" width="120" height="auto" className="bank-logo" />
      <h2 style={{ color: 'var(--mizrahi)' }}>Gaia Project - Calculator</h2>

      <div className="input-group">
        <div>
          <input
            type="text"
            placeholder="Field 1"
            value={fieldA}
            onChange={e => setFieldA(e.target.value)}
          />
        </div>
        <div>
          <select value={selectedOperation} onChange={e => setSelectedOperation(e.target.value)}>
            {operations.map(op => (
              <option key={op} value={op}>{op}</option>
            ))}
          </select>
        </div>
        <div>
          <input
            type="text"
            placeholder="Field 2"
            value={fieldB}
            onChange={e => setFieldB(e.target.value)}
          />
        </div>
        <div style={{ alignSelf: 'flex-end' }}> 
          <button className="btn-calc" onClick={handleCalculate} disabled={isLoading}>
            {isLoading ? 'Calculating...' : 'CALCULATE'}
          </button>
        </div>
      </div>

      {error && <div style={{ color: 'var(--danger)', marginBottom: '10px' }}>Error: {error}</div>}

      <div className="result-box">
        RESULT: {result !== null ? result : ''}
      </div>

      {result !== null && (
        <div style={{ marginTop: '30px', padding: '15px', backgroundColor: 'var(--light)', borderRadius: '4px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--dark)' }}>Operation History (Bonus)</h4>
          <p style={{ margin: '0 0 15px 0', fontSize: '14px' }}>
            Operations of type <strong>{selectedOperation}</strong> this month:{' '}
            <span style={{ color: 'var(--mizrahi)', fontWeight: 'bold' }}>{monthCount}</span>
          </p>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--gray)' }}>
                <th>Date</th>
                <th>Field A</th>
                <th>Field B</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {history.map(record => (
                <tr key={record.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '8px 0' }}>{new Date(record.executionDate).toLocaleString()}</td>
                  <td>{record.fieldA}</td>
                  <td>{record.fieldB}</td>
                  <td><strong>{record.result}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;