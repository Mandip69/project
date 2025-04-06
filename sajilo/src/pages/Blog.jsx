import React from 'react';
import { Container, Row, Col } from 'reactstrap';
import Testimonial from '../components/UI/Testimonial';
import "../styles/rent.css";
const Blog = () => {
  return (
    <div>
      <Container>
        {/* Steps Section */}
        <div className="steps__section">
          <div className="step__item">
            <div className="step__number">1</div>
            <h3 className="step__title">Choose Your Favorite Vehicle</h3>
            <p className="step__description">Select your preferred vehicle, tailored to your journey as per your requirement.</p>
          </div>

          <div className="step__item">
            <div className="step__number">2</div>
            <h3 className="step__title">Make a Booking</h3>
            <p className="step__description">You can make easy bookings through our user-friendly app or a simple phone call.</p>
          </div>

          <div className="step__item">
            <div className="step__number">3</div>
            <h3 className="step__title">Pick-Up Location & Date</h3>
            <p className="step__description">Select your nearest location with the date and time for your journey.</p>
          </div>

          <div className="step__item">
            <div className="step__number">4</div>
            <h3 className="step__title">Sit Back & Relax</h3>
            <p className="step__description">Sit back, relax, and let your safe and convenient journey begin with us.</p>
          </div>
        </div>

        <br/><br/>

        <Row>
          <Col lg="12" className='mb-4 text-center'>
            <h2 className="section__title">Testimonials</h2>
          </Col>
          <Testimonial />
        </Row>
      </Container>
    </div>
  );
};

export default Blog;
