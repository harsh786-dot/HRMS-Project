
import React from "react";
import Button from "../button/Button.js";

const MyProfilePanel = ({
  showMyProfile,
  setShowMyProfile,
  isEditingProfile,
  setIsEditingProfile,
  profileLoading,
  profile,
  profileForm,
  setProfileForm,
  profileImagePreview,
  isEditingProfileImage,
  profileImageInputRef,
  handleProfileImageChange,
  profileError,
  profileUpdating,
  handleSaveMyProfile,
}) => {
  if (!showMyProfile) return null;

  return (
    <div
      className="my-profile-overlay"
      onClick={() => {
        setShowMyProfile(false);
        setIsEditingProfile(false);
      }}
    >
      <div
        className="my-profile-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="my-profile-header">
          <h3>My Profile</h3>

          <button
            type="button"
            onClick={() => {
              setShowMyProfile(false);
              setIsEditingProfile(false);
            }}
          >
            ×
          </button>
        </div>

        {profileLoading ? (
          <p>Loading profile...</p>
        ) : (
          <>
            <div className="my-profile-avatar">
              <div
                className="my-profile-image"
                role="button"
                tabIndex={0}
                title="Change profile photo"
                onClick={() => profileImageInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    profileImageInputRef.current?.click();
                  }
                }}
              >
                {profileImagePreview ? (
                  <img src={profileImagePreview} alt="Profile preview" />
                ) : profile?.profile_image ? (
                  <img
                    src={profile.profile_image}
                    alt={profile?.name || "My profile"}
                  />
                ) : (
                  profile?.name?.charAt(0).toUpperCase() || "?"
                )}

                {isEditingProfile && (
                  <span className="my-profile-camera">📷</span>
                )}
              </div>

              <input
                ref={profileImageInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleProfileImageChange}
              />
            </div>

            {!isEditingProfile ? (
              <>
                <div className="my-profile-details">
                  <h2>{profile?.name || "Employee"}</h2>
                  <p>{profile?.email || "Email not available"}</p>

                  <div>
                    <small>Designation</small>
                    <p>{profile?.designation || "Not available"}</p>
                  </div>

                  <div>
                    <small>Department</small>
                    <p>{profile?.department || "Not available"}</p>
                  </div>
                </div>

                <Button
                  text="Edit Profile"
                  width="100%"
                  height="42px"
                  onClick={() => setIsEditingProfile(true)}
                />
              </>
            ) : (
              <div className="my-profile-form">
                <label>Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      name: e.target.value,
                    })
                  }
                />

                <label>Designation</label>
                <input
                  type="text"
                  value={profileForm.designation}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      designation: e.target.value,
                    })
                  }
                />

                <label>Department</label>
                <input
                  type="text"
                  value={profileForm.department}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      department: e.target.value,
                    })
                  }
                />

                <label>Profile Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageChange}
                />

                {profileError && (
                  <p className="chat-error">
                    {typeof profileError === "string"
                      ? profileError
                      : "Unable to update profile"}
                  </p>
                )}

                <div className="my-profile-actions">
                  <Button
                    text={profileUpdating ? "Saving..." : "Save Profile"}
                    width="100%"
                    height="42px"
                    disabled={profileUpdating}
                    onClick={handleSaveMyProfile}
                  />

                  <Button
                    text="Cancel"
                    width="100%"
                    height="42px"
                    backgroundColor="transparent"
                    color="#7152F3"
                    border="1px solid #7152F3"
                    onClick={() => setShowMyProfile(false)}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyProfilePanel;
