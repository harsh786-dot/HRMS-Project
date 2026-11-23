import { useEffect, useState } from "react";
import "./Attendance.css";
import SearchBox from "../../component/searchBox/SearchBox";
import { useDispatch, useSelector } from "react-redux";
import { fetchAttendance } from "../../features/attendanceSlice/AttendanceSlice";
import { STRINGS } from "../../constants/strings";

const Attendance = ({
  showSearch = true,
  showPagination = true,
  className = "",}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage, setEmployeesPerPage] = useState(10);
  const dispatch = useDispatch();
  const { data = [], loading, error } = useSelector(
    (state) => state.attendance
  );
  useEffect(() => {
    dispatch(fetchAttendance());
    setCurrentPage(1);
  }, [dispatch]);

  const getErrorMessage = (error) => {
    if (!error) return "";

    if (typeof error === "string") {
      return error;
    }

    if (typeof error.detail === "string") {
      return error.detail;
    }

    if (Array.isArray(error.messages)) {
      return error.messages
        .map((item) =>
          typeof item === "string"
            ? item
            : item.message || item.detail || ""
        )
        .filter(Boolean)
        .join(", ");
    }
    return "Unable to load attendance data.";
  };

  if (loading) {
    return <p>Loading Employees...</p>;
  }

  if (error) {
    return (
      <div className={`attendance-container ${className}`}>
        <p className="error-message">
          Error: {getErrorMessage(error)}
        </p>
      </div>
    );
  }

  const attendanceData = Array.isArray(data) ? data : [];
  const totalPages = Math.ceil(
    attendanceData.length / employeesPerPage
  );
  const startIndex = (currentPage - 1) * employeesPerPage;
  const currentEmployees = attendanceData.slice(
    startIndex,
    startIndex + employeesPerPage
  );

  const formatAttendanceTime = (date, time) => {
    if (!date || !time) return "--";
    const cleanTime = time.trim();
    let [hours, minutes, seconds = 0] = cleanTime
      .replace(/\s*(AM|PM)/i, "")
      .split(":")
      .map(Number);
    // Convert AM/PM into 24-hour UTC time
    if (/PM/i.test(cleanTime) && hours !== 12) {
      hours += 12;
    } else if (/AM/i.test(cleanTime) && hours === 12) {
      hours = 0;
    }
    const utcDate = new Date(
      `${date}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}Z`
    );
    if (isNaN(utcDate.getTime())) return "--";
    return utcDate.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className={`attendance-container ${className}`}>
      {showSearch && (
        <div className="attendance-header">
          <SearchBox />
        </div>
      )}
      <div className="attendance-table">
        <div className="attendance-row table-header">
          <div>{STRINGS.EMP_NAME}</div>
          <div>{STRINGS.DESIGNATION}</div>
          <div>{STRINGS.TYPE}</div>
          <div>{STRINGS.CHECK_IN_TIME}</div>
          <div>{STRINGS.STATUS}</div>
        </div>

        {currentEmployees.length > 0 ? (
          currentEmployees.map((employee, index) => (
            <div className="attendance-row" key={employee.id || index}>
              <div className="employee-name">
                <img
                  src={employee.profile_image}
                  alt={employee.employee_name || "Employee"}
                />
                <span>{employee.employee_name}</span>
              </div>
              <div>{employee.designation}</div>
              <div>{employee.employee_type}</div>
              <div>
                {formatAttendanceTime(
                  employee.attendance_date,
                  employee.check_in
                )}
              </div>
              <div>
                <span
                  className={
                    employee.status === "On Time"
                      ? "status on-time"
                      : "status late"
                  }
                >
                  {employee.status}
                </span>
            </div>
            </div>
          ))
        ) : (
          <div className="no-attendance">
            {STRINGS.NO_ATTENDANCE}
          </div>
        )}
        {showPagination && attendanceData.length > 0 && (
          <div className="pagination">
            <div className="showing-select">
              <span>Showing</span>
              <select
                value={employeesPerPage}
                onChange={(e) => {
                  setEmployeesPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </div>
            <div className="pagination-info">
              Showing {startIndex + 1} to{" "}
              {Math.min(
                startIndex + employeesPerPage,
                attendanceData.length
              )}{" "}
              out of {attendanceData.length} records
            </div>
            <div className="pagination-buttons">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
              >
                ‹
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => (
                  <button
                    key={index}
                    className={
                      currentPage === index + 1 ? "active" : ""
                    }
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                )
              )}

              <button
                disabled={
                  totalPages === 0 || currentPage === totalPages
                }
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
