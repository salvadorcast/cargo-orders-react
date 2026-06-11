import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AboutPage } from './pages/AboutPage';
import { CargoDetailsPage } from './pages/CargoDetailsPage';
import { CargoOrdersPage } from './pages/CargoOrdersPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CargoOrdersPage />} />
        <Route path="/details/:orderNumber" element={<CargoDetailsPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </BrowserRouter>
  );
}