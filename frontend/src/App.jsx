import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return <><NavBar/><Routes>
    <Route path="/" element={<LoginPage/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route path="/book" element={<BookParcelPage/>}/>
      <Route path="/my-parcels" element={<MyParcelsPage/>}/>
    </Route>
    <Route element={<ProtectedRoute role="agent"/>}>
      <Route path="/agent" element={<Suspense fallback={<main className="page">Loading agent tools…</main>}><AgentPanel/></Suspense>}/>
    </Route>
    <Route path="*" element={<main className="page"><h1>Page not found</h1></main>}/>
  </Routes></>;
}
