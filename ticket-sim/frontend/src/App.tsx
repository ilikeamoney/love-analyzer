import { useState, useEffect, useRef } from 'react'
import './App.css'

interface LogEntry {
  id: string;
  message: string;
}

function App() {
  // System State (Admin)
  const [totalQueued, setTotalQueued] = useState(0);
  const [totalProcessed, setTotalProcessed] = useState(0);
  const [remainingTickets, setRemainingTickets] = useState(100);
  const [winners, setWinners] = useState<string[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // User State (Real User POV)
  const [userStatus, setUserStatus] = useState<'idle' | 'waiting' | 'success' | 'fail'>('idle');
  const [userQueueNumber, setUserQueueNumber] = useState<number | null>(null);
  const [userJobId, setUserJobId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const eventSource = useRef<EventSource | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const connect = () => {
      if (eventSource.current) eventSource.current.close();
      eventSource.current = new EventSource('http://localhost:3000/events');
      
      eventSource.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case 'batch_queued':
            setTotalQueued(prev => prev + data.count);
            break;
          case 'batch_processed':
            setTotalProcessed(data.totalProcessed);
            setRemainingTickets(data.remaining);
            break;
          case 'finished':
            setWinners(data.successfulBuyers);
            setIsSimulating(false);
            break;
          case 'reset':
            resetLocalState();
            break;
        }
      };
    };
    connect();
    return () => eventSource.current?.close();
  }, []);

  const resetLocalState = () => {
    setTotalQueued(0);
    setTotalProcessed(0);
    setRemainingTickets(100);
    setWinners([]);
    setLogs([]);
    setUserStatus('idle');
    setUserQueueNumber(null);
    setUserJobId(null);
  };

  // Check user result when they reach the front of the queue
  useEffect(() => {
    if (userStatus === 'waiting' && userQueueNumber !== null && totalProcessed >= userQueueNumber) {
        checkIndividualStatus();
    }
  }, [totalProcessed, userQueueNumber, userStatus]);

  const checkIndividualStatus = async () => {
    if (!userJobId) return;
    try {
        const res = await fetch(`http://localhost:3000/status/${userJobId}`);
        const data = await res.json();
        if (data.status === 'completed') {
            setUserStatus(data.result.success ? 'success' : 'fail');
        }
    } catch (e) {
        console.error("Status check failed", e);
    }
  };

  const startTicketing = async () => {
    setIsSimulating(true);
    setUserStatus('waiting');
    
    // 1. User attempts to book
    try {
        const res = await fetch('http://localhost:3000/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: 'YOU (Real User)' })
        });
        const data = await res.json();
        setUserJobId(data.jobId);
        setUserQueueNumber(data.queueNumber);
        
        // 2. Immediately trigger 5,000 bots to simulate competition
        await fetch('http://localhost:3000/simulate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ count: 5000 })
        });
    } catch (err) {
        setUserStatus('idle');
        setIsSimulating(false);
    }
  };

  const resetSystem = async () => {
    await fetch('http://localhost:3000/init');
  };

  const userPosition = userQueueNumber ? Math.max(0, userQueueNumber - totalProcessed) : null;

  return (
    <div className="app-container">
      {/* LEFT SIDE: USER EXPERIENCE */}
      <div className="user-view">
        <h1>Ticketing Site</h1>
        
        {userStatus === 'idle' && (
          <div className="concert-card">
            <div className="concert-image">🎤</div>
            <div className="concert-info">
              <h2>Galaxy Concert 2026</h2>
              <p>Seoul World Cup Stadium</p>
              <div className="price-tag">$120.00</div>
            </div>
            <div style={{padding: '0 25px 25px 25px'}}>
               <button className="btn-buy" onClick={startTicketing} disabled={remainingTickets === 0}>
                 Purchase Ticket
               </button>
            </div>
          </div>
        )}

        {userStatus === 'waiting' && (
          <div className="waiting-room">
            <div className="loader-spinner"></div>
            <h2>You are in the waiting room</h2>
            <p>Please do not refresh the page.</p>
            <div className="queue-pos">{userPosition}</div>
            <p>Your current position</p>
          </div>
        )}

        {userStatus === 'success' && (
          <div className="result-screen success">
            <h1>🎉 Ticketing Success!</h1>
            <p>You have successfully reserved your seat.</p>
            <button className="btn-secondary" onClick={() => setUserStatus('idle')}>Go Back</button>
          </div>
        )}

        {userStatus === 'fail' && (
          <div className="result-screen fail">
            <h1>😢 Sold Out</h1>
            <p>Unfortunately, tickets are sold out. Better luck next time!</p>
            <button className="btn-secondary" onClick={() => setUserStatus('idle')}>Go Back</button>
          </div>
        )}
      </div>

      {/* RIGHT SIDE: ADMIN DASHBOARD */}
      <div className="admin-view">
        <div className="admin-header">
          <h2>System Dashboard</h2>
          <button className="btn-secondary" onClick={resetSystem}>Reset System</button>
        </div>

        <div className="admin-stats">
          <div className="admin-card">
            <span>Total Requests</span>
            <b>{totalQueued.toLocaleString()}</b>
          </div>
          <div className="admin-card">
            <span>Remaining Tickets</span>
            <b>{remainingTickets}</b>
          </div>
          <div className="admin-card">
            <span>Processed</span>
            <b>{totalProcessed.toLocaleString()}</b>
          </div>
          <div className="admin-card">
            <span>Server Status</span>
            <b style={{color: '#10b981'}}>ALIVE</b>
          </div>
        </div>

        <h3>Successful Buyers</h3>
        <div className="log-box">
           <div className="winner-grid">
             {winners.map((w, i) => (
               <div key={w} className="winner-tag">#{i+1} {w}</div>
             ))}
             {winners.length === 0 && <span style={{color: '#64748b'}}>No tickets sold yet.</span>}
           </div>
        </div>

        <p style={{color: '#64748b', fontSize: '0.8rem'}}>
          Note: This dashboard shows real-time simulation data using SSE streaming.
        </p>
      </div>
    </div>
  )
}

export default App
