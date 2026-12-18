
import React from "react";

const ContactInfoPanel = ({
  showContactInfo,
  contactInfoUser,
  setShowContactInfo,
  STRINGS,
}) => {
  if (!showContactInfo || !contactInfoUser) return null;

  return (
    <div
      className="contact-info-overlay"
      onClick={() => setShowContactInfo(false)}
    >
      <div
        className="contact-info-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contact-info-header">
          <h3>{STRINGS.CONTACT_INFO}</h3>

          <button
            type="button"
            className="contact-info-close"
            onClick={() => setShowContactInfo(false)}
            aria-label="Close Contact Info"
          >
            ×
          </button>
        </div>

        <div className="contact-info-profile">
          <div className="contact-info-avatar">
            {contactInfoUser.profile_image ? (
              <img
                src={contactInfoUser.profile_image}
                alt={contactInfoUser.name || "Employee"}
              />
            ) : (
              contactInfoUser.name?.charAt(0).toUpperCase() || "?"
            )}
          </div>

          <h2>{contactInfoUser.name || STRINGS.EMPLOYEE}</h2>
          <p>
            {contactInfoUser.designation || STRINGS.NOT_AVAILABLE}
          </p>
        </div>

        <div className="contact-info-details">
          <div>
            <small>{STRINGS.EMAIL_LABEL}</small>
            <p>{contactInfoUser.email || STRINGS.NOT_AVAILABLE}</p>
          </div>

          <div>
            <small>{STRINGS.DESIGNATION_LABEL}</small>
            <p>
              {contactInfoUser.designation || STRINGS.NOT_AVAILABLE}
            </p>
          </div>

          <div>
            <small>Department</small>
            <p>
              {contactInfoUser.department || STRINGS.NOT_AVAILABLE}
            </p>
          </div>

          <div>
            <small>{STRINGS.EMPLOYEE_ID_LABEL}</small>
            <p>{contactInfoUser.id || STRINGS.NOT_AVAILABLE}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoPanel;
