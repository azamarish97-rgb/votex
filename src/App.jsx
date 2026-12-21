import Home from './pages/Home'
import Admin from './pages/Admin'

function App() {
  return window.location.pathname === '/admin'
    ? <Admin />
    : <Home />
}

export default App