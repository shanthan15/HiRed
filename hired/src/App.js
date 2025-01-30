import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Univloginsignup from "./views/Univloginsignup";

import P404 from "./views/p404";


import "./styles/style.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" Component={Univloginsignup} />
        <Route path="*" element={<P404/>} />   
      </Routes>
    </Router>
  );
}

export default App;
