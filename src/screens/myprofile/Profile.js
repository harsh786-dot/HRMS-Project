import React from 'react';
import "./Profile.css";
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear login session
    sessionStorage.clear();

    // Redirect to login page
    navigate("/", { replace: true });
  };

  return (
    <div className='profile-container'>
      <div className='my-profile'>
        <div>
          <h3>My Profile</h3>

          <p onClick={handleLogout} style={{ cursor: "pointer" }}>
            Logout
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;