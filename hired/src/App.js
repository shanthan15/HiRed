import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Univloginsignup from "./views/Univloginsignup";
import Resetpassword from "./views/Resetpassword";
import P404 from "./views/p404";
import Dashboard from "./views/Dashboard";

import "./styles/style.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" Component={Univloginsignup} />
        <Route path="*" element={<P404/>} />   
        <Route path="/resetpassword" Component={Resetpassword} />
        <Route path="/dashboard" Component={Dashboard} />
      </Routes>
    </Router>
  );
}

export default App;
