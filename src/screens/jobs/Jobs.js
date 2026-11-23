import React, { useEffect, useState } from "react";
import "./Jobs.css";
import {Search,PlusCircle,BriefcaseBusiness,MapPin,} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {fetchJobs,addJob,} from "../../features/jobsSlice/JobsSlice";
import Button from "../../component/button/Button";
import { STRINGS } from "../../constants/strings";
const initialForm = {
  department: "",
  title: "",
  location: "",
  salary: "",
  employment_type: "Full Time",
  work_mode: "Work from Home",
  status: "Active",
};

const JobCard = ({ job }) => {
  return (
    <div className="job-card">
      <div className="job-card-header">
        <div className="job-info">
          <div className="job-icon">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <h4>{job.title}</h4>
            <p>{job.department}</p>
          </div>
        </div>
      </div>

      <div className="job-tags">
        <span>{job.department}</span>
        <span>{job.employment_type}</span>
        <span>{job.work_mode}</span>
      </div>

      <div className="job-details">
        <div className="job-location">
          <MapPin size={15} />
          <span>{job.location}</span>
        </div>

        <div className="job-salary">
          <strong>${job.salary}</strong>
          <span>/Month</span>
        </div>
      </div>
    </div>
  );
};

const JobColumn = ({
  title,
  jobs,
  status,
  onStatusChange,
  onDelete,
}) => {
  return (
    <div className="job-column">
      <div className="job-heading">
        <span className={`status-dot ${status}`}></span>
        <h4>{title}</h4>
        <span className="job-count">{jobs.length}</span>
      </div>

      <div className="job-list">
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
            />
          ))
        ) : (
          <p className="no-jobs">{STRINGS.NO_JOB}</p>
        )}
      </div>
    </div>
  );
};

const Jobs = () => {
  const dispatch = useDispatch();
  const {
    jobs = [],
    loading,
    error,
    adding,
  } = useSelector((state) => state.jobs);
  const [search, setSearch] = useState("");
  const [department] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    department: "",
    location: "",
    salary: "",
    employment_type: "Full Time",
    work_mode: "On-site",
    status: "Active",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);
  const handleSearch = (e) => {
    const value = e.target.value;

    setSearch(value);
    dispatch(
      fetchJobs({
        ...(department && { department }),
        ...(value && { search: value }),
      })
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await dispatch(addJob(formData)).unwrap();
      setShowModal(false);
      setFormData(initialForm);
      dispatch(
        fetchJobs({
          ...(department && { department }),
          ...(search && { search }),
        })
      );

    } catch (err) {
      setFormError(
        typeof err === "string"
          ? err
          : JSON.stringify(err)
      );
    }
  };
  const activeJobs = jobs.filter(
    (job) => job.status === "Active"
  );

  const inactiveJobs = jobs.filter(
    (job) => job.status === "Inactive"
  );

  const completedJobs = jobs.filter(
    (job) => job.status === "Completed"
  );

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <div className="jobs-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by job title"
              value={search}
              onChange={handleSearch}
            />
          </div>
        </div>

        <Button
          icon=""
          text="Add New Job"
          width="170px"
          height="50px"
          backgroundColor="#7152F3"
          border="1px solid #7152F3"
          color="#ffff"
          borderRadius="10px"
          className="add-job-btn"
          onClick={() => {
            setFormData(initialForm);
            setFormError("");
            setShowModal(true);
          }}
        >
          <PlusCircle size={17} />
        </Button>
      </div>

      {error && (
        <p className="jobs-error">
          {typeof error === "string"
            ? error
            : JSON.stringify(error)}
        </p>
      )}

      {loading ? (
        <p className="jobs-loading">Loading jobs...</p>
      ) : (
        <div className="jobs-main">
          <JobColumn
            title="Active Jobs"
            jobs={activeJobs}
            status="active"
          />

          <JobColumn
            title="Inactive Jobs"
            jobs={inactiveJobs}
            status="inactive"
          />

          <JobColumn
            title="Completed Jobs"
            jobs={completedJobs}
            status="completed"
          />

        </div>
      )}


      {showModal && (
        <div className="job-modal-overlay">
          <div className="job-modal">

            <div className="job-modal-header">
              <h3>{STRINGS.ADD_NEW_JOB}</h3>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="job-form-grid">
                {/* Department */}
                <div className="job-form-group">
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>Select Department</option>
                    <option value="Design">Design</option>
                    <option value="HR">HR</option>
                    <option value="Sales">Sales</option>
                    <option value="Development">Development</option>
                    <option value="Business Analyst">Business Analyst</option>
                  </select>
                </div>

                {/* Job Title */}
                <div className="job-form-group">
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter Job Title"
                    required
                  />
                </div>

                {/* Location */}
                <div className="job-form-group">
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Location</option>
                    <option value="Indore">Indore</option>
                    <option value="Bhopal">Bhopal</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Pune">Pune</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                {/* Salary */}
                <div className="job-form-group">
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder="Enter Amount"
                    min="0"
                    required
                  />
                </div>

              </div>

              {/* Select Type */}
              <div className="job-type-section">

                <h4>Select Type</h4>

                <div className="job-radio-group">

                  <label className="job-radio-option">
                    <input
                      type="radio"
                      name="work_mode"
                      value="On-site"
                      checked={formData.work_mode === "On-site"}
                      onChange={handleChange}
                    />
                    <span>Office</span>
                  </label>

                  <label className="job-radio-option">
                    <input
                      type="radio"
                      name="work_mode"
                      value="Work from Home"
                      checked={formData.work_mode === "Work from Home"}
                      onChange={handleChange}
                    />
                    <span>Work from Home</span>
                  </label>

                </div>
              </div>

              {formError && (
                <p className="jobs-error">{formError}</p>
              )}

              {/* Buttons */}
              <div className="job-form-actions">

                <button
                  type="button"
                  className="cancel-job-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-job-btn"
                  disabled={adding}
                >
                  {adding ? "Adding..." : "Add"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
