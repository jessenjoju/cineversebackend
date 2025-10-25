import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import UserPage from "./pages/UserPage";
import MovieShowsPage from "./pages/MovieShowsPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<UserPage />} />
        <Route path="/movies/:id" element={<MovieShowsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
