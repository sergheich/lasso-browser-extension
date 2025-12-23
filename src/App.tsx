

import History from './components/History';
import { EmailProvider } from './context/EmailContext';
import './assets/App.css';

function App() {
  return (
    <div className='container'>
      <div className="p-3">
        <h3>Prompt Monitoring</h3>
      </div>

      <main>
        <EmailProvider>
          <History />
        </EmailProvider>
      </main>
    </div>
  )
}

export default App
