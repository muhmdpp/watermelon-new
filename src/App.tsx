import './index.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Works from './components/Works'
import Marquee from './components/Marquee'
import About from './components/About'

function App() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Works />
      <Marquee />
      <About />
    </main>
  )
}

export default App
