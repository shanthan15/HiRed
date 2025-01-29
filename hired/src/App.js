import logo from './logo.svg';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Project Hired - React App
        </p>
        <a
          className="App-link"
          href="https://git.cs.dal.ca/courses/2025-winter/csci-5308/group09"
          target="_blank"
          rel="noopener noreferrer"
        >
          Project Repository
        </a>
      </header>
    </div>
  );
}

export default App;
