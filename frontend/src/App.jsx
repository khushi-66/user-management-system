
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './pages/Navbar';
import Footer from './pages/Footer';
import careerPiolet from './assets/careerPilot.png';
import { useContext } from 'react';
import { themeContext } from './components/ThemeProvider';
import SessionManager from './components/SessionManager';

  function App() {
   const location=useLocation();
   const navigate=useNavigate();
   console.log(location.pathname);
   const{darkmode,setDarkMode}=useContext(themeContext);
  return (
    
      <div className={ `${darkmode ? "bg-dark text-white": "" } container-fluid d-flex flex-column min-vh-100`}>
        <SessionManager/>
        <div className="row">
          <div className="col-12">
           <Navbar/>
           </div>
           </div>

             {
               location.pathname === '/'?(
                <>
               <div className="row align-items-center mt-3">

    {/* Left Side */}
    <div className="col-lg-6 text-center text-lg-start">

    <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-2 mb-3">
        Your Career. Your Goals. Your Future.
    </span>

    <h1 className="fw-bold display-5">
        Build a Career That
        <span className="text-primary"> Moves You Forward</span>
    </h1>

    <p className={`${darkmode ? "text-light" : "text-muted"} fs-5 mt-3`}>
        CareerPilot AI helps you make informed career decisions
        with personalized AI-powered insights. Discover your
        strengths, identify skill gaps, explore career opportunities,
        and follow a structured learning roadmap to achieve your
        professional goals.
    </p>

    <div className="mt-4 d-flex flex-wrap gap-3">
        <button
            className="btn btn-primary"
            onClick={() => navigate("/signup")}
        >
            Get Started
        </button>

        <button
            className={`btn ${darkmode ? "btn-outline-light" : "btn-outline-secondary"}`}
            onClick={() => navigate("/about")}
        >
            Learn More
        </button>
    </div>

</div>

    {/* Right Side Image Card */}
    <div className="col-lg-6 mt-4 mt-lg-0">
      <div className="card border-0 shadow-sm p-3">
        <img
          src={careerPiolet}
          alt="Career Pilot"
          className="img-fluid rounded"
        />
      </div>
    </div>
</div></>)
                 :(
                    <Outlet/>
                 )
                  }
           
         
          
         <div className="mt-auto"><Footer/>
          </div>

      </div>
      
    
  );
}

export default App;
