import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Players from './pages/Players'
import History from './pages/History'
import Stats from './pages/Stats'
import Alerts from './pages/Alerts'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Players />} />
          <Route path="/history" element={<History />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
