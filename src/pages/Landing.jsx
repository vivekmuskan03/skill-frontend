import { Link } from 'react-router-dom';

export default function Landing(){
  return (
    <div>
      <section className="hero">
        <div className="hero-left">
          <h1 className="hero-title">Unlock Your Potential. <strong>Visualize Your Skills</strong></h1>
          <p className="hero-sub">Seamlessly upload your certificates and transform them into a dynamic, interactive skill profile. Generate a tailored resume and get AI job suggestions.</p>
          <div className="hero-actions">
            <Link to="/auth/student/signup" className="btn btn-primary">Start Tracing Now →</Link>
            <a href="#learn-more" className="btn btn-secondary">Learn More</a>
          </div>
        </div>
        <div className="hero-right">
          {/* Replace the src below with your hosted image URL */}
          <img className="hero-image" alt="Skill Visualizer" src="https://www.shutterstock.com/image-photo/happy-asian-indian-college-students-600nw-2484494501.jpg" />
        </div>
      </section>

      <section id="learn-more" className="features">
        <div className="feature">
          <h4>Upload Certificates</h4>
          <p>Effortlessly add your digital credentials in PDF or image formats.</p>
        </div>
        <div className="feature">
          <h4>AI Skill Analysis</h4>
          <p>Gemini-powered extraction converts certificates into a clear skill profile.</p>
        </div>
        <div className="feature">
          <h4>Visualize Profile</h4>
          <p>See strengths and skill gaps. Generate a polished PDF resume instantly.</p>
        </div>
        <div className="feature">
          <h4>Chat & Assignments</h4>
          <p>Real-time messaging with teachers and a complete assignment workflow.</p>
        </div>
      </section>
    </div>
  );
}


