import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './ServicePage.css'

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className="services-index">
        <h1 className="services-index__title">This page isn’t here.</h1>
        <p className="services-index__intro">
          It may have moved. Try <Link to="/">the home page</Link>, <Link to="/services">our services</Link> or <Link to="/portfolio">our work</Link>.
        </p>
      </main>
      <Footer />
    </>
  )
}
